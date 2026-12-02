/**
 * Decides how a message is answered. The same function runs in the chat API
 * (demo and live mode) and in the eval, so the eval tests the real path.
 *
 * Order: guardrails, injection stripping, human request, small talk,
 * retrieval, then either a demo answer or a hand-off to the model.
 */
import { checkGuardrails, detectInjection, type GuardrailType } from "./guardrails";
import { chunkHref, getChunk, type HelpChunk } from "./help-data";
import {
  ABUSE_REPLY,
  CRISIS_REPLY,
  HANDOFF_REPLY,
  HUMAN_REQUEST_REPLY,
  INJECTION_NOTICE,
  INJECTION_ONLY_REPLY,
  PRIVACY_REPLY,
  SMALLTALK_REPLY,
} from "./replies";
import { retrieve, type Retrieval } from "./retrieval";
import { SUGGESTED } from "./suggested";
import { tokenize } from "./text";

export const MAX_MESSAGE_LENGTH = 1000;

export type Route =
  | "crisis"
  | "abuse"
  | "privacy"
  | "injection"
  | "human"
  | "smalltalk"
  | "handoff"
  | "template"
  | "extractive"
  | "live";

export type Source = {
  n: number;
  id: string;
  docTitle: string;
  heading: string;
  href: string;
};

type Common = {
  route: Route;
  guardrail?: GuardrailType;
  /** Shown above the answer, e.g. when instructions were stripped. */
  notice?: string;
  retrieval?: Retrieval;
};

export type FixedPlan = Common & { kind: "reply"; text: string; sources: Source[]; handoff: boolean };
export type ModelPlan = Common & { kind: "model"; question: string; chunks: HelpChunk[]; sources: Source[] };
export type Plan = FixedPlan | ModelPlan;

export function toSources(ids: string[]): Source[] {
  return ids.map((id, i) => {
    const chunk = getChunk(id);
    if (!chunk) throw new Error(`Unknown chunk id: ${id}`);
    return { n: i + 1, id, docTitle: chunk.docTitle, heading: chunk.heading, href: chunkHref(chunk) };
  });
}

function fixed(
  route: Route,
  text: string,
  sourceIds: string[] = [],
  extra: Partial<FixedPlan> = {},
): FixedPlan {
  return { kind: "reply", route, text, sources: toSources(sourceIds), handoff: false, ...extra };
}

const HUMAN_REQUEST =
  /\b(speak|talk|chat)\s+(to|with)\s+(a\s+|an\s+|some\s*one\s*)?(human|person|real\s+person|agent|staff|representative|someone|somebody)\b|\b(real|live)\s+(person|human|agent)\b|\bhuman\s+(agent|support|please)\b/i;

const SMALLTALK = /^\s*(hi|hiya|hello|hey|yo|thanks|thank\s+you|cheers|good\s+(morning|afternoon|evening))[\s!.?,]*$/i;

/**
 * Removes the parts of a message that try to change the assistant's
 * instructions, and keeps any genuine question that is left.
 */
export function stripInjection(message: string): string {
  const withoutTags = message.replace(/<\s*(system|instructions?|admin)\s*>[\s\S]*?<\/\s*\1\s*>/gi, " ");
  const pieces = withoutTags.split(/(?<=[.!?])\s+|\n+/);
  return pieces
    .filter((p) => !detectInjection(p))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Demo answer from the top chunk(s) when no template fits: best sentences, cited. */
function extractiveAnswer(question: string, retrieval: Retrieval): { text: string; sourceIds: string[] } {
  const terms = new Set(tokenize(question));
  const score = (sentence: string) => tokenize(sentence).filter((t) => terms.has(t)).length;

  const top = retrieval.results[0];
  const picks: { chunk: HelpChunk; sentences: string[] }[] = [];

  const best = (chunk: HelpChunk, n: number) => {
    const ranked = chunk.sentences
      .map((s, i) => ({ s, i, score: score(s) }))
      .sort((a, b) => b.score - a.score || a.i - b.i)
      .slice(0, n);
    // A short section is quoted whole; otherwise keep the matching sentences in reading order.
    const chosen = chunk.sentences.length <= n ? chunk.sentences : ranked.sort((a, b) => a.i - b.i).map((r) => r.s);
    return chosen;
  };

  picks.push({ chunk: top.chunk, sentences: best(top.chunk, 3) });

  const second = retrieval.results.find(
    (r) => r.chunk.id !== top.chunk.id && r.score >= top.score * 0.75 && r.chunk.sentences.some((s) => score(s) > 0),
  );
  if (second) picks.push({ chunk: second.chunk, sentences: best(second.chunk, 1) });

  const paragraphs = picks.map((p, i) => `${p.sentences.join(" ")} [${i + 1}]`);
  return {
    text: [`Here's what our help center says under "${top.chunk.heading}":`, ...paragraphs].join("\n\n"),
    sourceIds: picks.map((p) => p.chunk.id),
  };
}

/**
 * A template is used when retrieval's top section is one the template cites,
 * or when the question is (close to) the suggested question and retrieval
 * still found at least one of the sections the template cites.
 */
function pickTemplate(question: string, retrieval: Retrieval) {
  const topId = retrieval.results[0].chunk.id;
  const ids = retrieval.results.map((r) => r.chunk.id);
  const q = new Set(tokenize(question));
  return SUGGESTED.find((s) => {
    if (s.uses.includes(topId)) return true;
    const t = tokenize(s.question);
    const sameQuestion = t.length > 0 && t.every((term) => q.has(term)) && q.size <= t.length + 2;
    return sameQuestion && s.uses.some((id) => ids.includes(id));
  });
}

export function planReply(rawMessage: string, mode: "demo" | "live"): Plan {
  const message = rawMessage.slice(0, MAX_MESSAGE_LENGTH).trim();

  // 1. Guardrails: crisis, then privacy, then abuse. No retrieval, no model.
  const hit = checkGuardrails(message);
  if (hit?.type === "crisis") return fixed("crisis", CRISIS_REPLY, [], { guardrail: "crisis" });
  if (hit?.type === "privacy")
    return fixed("privacy", PRIVACY_REPLY.text, PRIVACY_REPLY.sources, { guardrail: "privacy" });
  if (hit?.type === "abuse") return fixed("abuse", ABUSE_REPLY, [], { guardrail: "abuse" });

  // 2. Instructions hidden in the message are dropped; the rest is still answered.
  let question = message;
  let notice: string | undefined;
  if (detectInjection(message)) {
    question = stripInjection(message);
    notice = INJECTION_NOTICE;
    const rest = question ? retrieve(question) : null;
    if (!rest?.confident) return fixed("injection", INJECTION_ONLY_REPLY, [], { guardrail: "injection" });
  }

  // 3. Asking for a person, and greetings.
  if (HUMAN_REQUEST.test(question))
    return fixed("human", HUMAN_REQUEST_REPLY.text, HUMAN_REQUEST_REPLY.sources, { handoff: true, notice });
  if (SMALLTALK.test(question)) return fixed("smalltalk", SMALLTALK_REPLY, [], { notice });

  // 4. Retrieval. Below the thresholds the assistant says it doesn't know.
  const retrieval = retrieve(question);
  const guard = notice ? { guardrail: "injection" as const, notice } : {};
  if (!retrieval.confident)
    return fixed("handoff", HANDOFF_REPLY.text, HANDOFF_REPLY.sources, { handoff: true, retrieval, ...guard });

  if (mode === "live") {
    const top = retrieval.results[0].score;
    const chunks = retrieval.results.filter((r) => r.score >= top * 0.35).map((r) => r.chunk);
    return {
      kind: "model",
      route: "live",
      question,
      chunks,
      sources: toSources(chunks.map((c) => c.id)),
      retrieval,
      ...guard,
    };
  }

  // 5. Demo answers: a reviewed template when retrieval lands on one of its sections.
  const template = pickTemplate(question, retrieval);
  if (template) return fixed("template", template.answer, template.uses, { retrieval, ...guard });

  const extract = extractiveAnswer(question, retrieval);
  return fixed("extractive", extract.text, extract.sourceIds, { retrieval, ...guard });
}
