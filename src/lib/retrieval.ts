import { CHUNKS, type HelpChunk } from "./help-data";
import { synonymsOf, tokenize } from "./text";

/**
 * BM25 over help-center chunks (one chunk per H2 section). The index is built
 * once when this module loads: 62 chunks take well under a millisecond.
 */
const K1 = 1.2;
const B = 0.75;
/** A synonym match counts for this fraction of a direct match. */
const SYNONYM_WEIGHT = 0.4;

/** Below either threshold the bot says it doesn't know and offers a handoff. */
export const MIN_SCORE = 3;
export const MIN_COVERAGE = 0.66;

type IndexedChunk = { chunk: HelpChunk; tf: Map<string, number>; length: number };

const indexed: IndexedChunk[] = CHUNKS.map((chunk) => {
  // Title and heading are repeated so a match there outweighs a passing mention.
  const tokens = [
    ...tokenize(chunk.docTitle),
    ...tokenize(chunk.docTitle),
    ...tokenize(chunk.heading),
    ...tokenize(chunk.heading),
    ...tokenize(chunk.text),
  ];
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  return { chunk, tf, length: tokens.length };
});

const N = indexed.length;
const AVG_LENGTH = indexed.reduce((sum, c) => sum + c.length, 0) / N;

const documentFrequency = new Map<string, number>();
for (const c of indexed) {
  for (const term of c.tf.keys()) documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
}

/** Every term that appears anywhere in a doc, keyed by doc slug. */
const docVocabulary = new Map<string, Set<string>>();
for (const c of indexed) {
  const vocab = docVocabulary.get(c.chunk.slug) ?? new Set<string>();
  for (const term of c.tf.keys()) vocab.add(term);
  docVocabulary.set(c.chunk.slug, vocab);
}

function idf(term: string): number {
  const n = documentFrequency.get(term) ?? 0;
  return Math.log(1 + (N - n + 0.5) / (n + 0.5));
}

export type SearchResult = {
  chunk: HelpChunk;
  score: number;
  /** Query terms (or their synonyms) found in this chunk. */
  matched: string[];
};

export type Retrieval = {
  queryTerms: string[];
  results: SearchResult[];
  topScore: number;
  /** Share of query terms found (directly or as a synonym) in the top doc. */
  coverage: number;
  /** True when the top result clears both thresholds. */
  confident: boolean;
};

export function retrieve(query: string, k = 4): Retrieval {
  const queryTerms = [...new Set(tokenize(query))];

  const weights = new Map<string, number>();
  for (const term of queryTerms) weights.set(term, 1);
  for (const term of queryTerms) {
    for (const syn of synonymsOf(term)) if (!weights.has(syn)) weights.set(syn, SYNONYM_WEIGHT);
  }

  const scored: SearchResult[] = [];
  for (const c of indexed) {
    let score = 0;
    const matched: string[] = [];
    for (const [term, weight] of weights) {
      const f = c.tf.get(term);
      if (!f) continue;
      const norm = f + K1 * (1 - B + (B * c.length) / AVG_LENGTH);
      score += weight * idf(term) * ((f * (K1 + 1)) / norm);
      matched.push(term);
    }
    if (score > 0) scored.push({ chunk: c.chunk, score, matched });
  }
  scored.sort((a, b) => b.score - a.score);
  const results = scored.slice(0, k);

  const topScore = results[0]?.score ?? 0;
  let coverage = 0;
  if (results.length && queryTerms.length) {
    const vocab = docVocabulary.get(results[0].chunk.slug)!;
    const covered = queryTerms.filter((t) => vocab.has(t) || synonymsOf(t).some((s) => vocab.has(s)));
    coverage = covered.length / queryTerms.length;
  }

  return {
    queryTerms,
    results,
    topScore,
    coverage,
    confident: queryTerms.length > 0 && topScore >= MIN_SCORE && coverage >= MIN_COVERAGE,
  };
}
