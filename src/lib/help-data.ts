import index from "../generated/help-index.json";

export type HelpDoc = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  order: number;
  headings: { heading: string; anchor: string }[];
  html: string;
};

export type HelpChunk = {
  id: string;
  slug: string;
  docTitle: string;
  category: string;
  heading: string;
  anchor: string;
  text: string;
  sentences: string[];
};

export const DOCS: HelpDoc[] = index.docs as HelpDoc[];
export const CHUNKS: HelpChunk[] = index.chunks as HelpChunk[];

export function getDoc(slug: string): HelpDoc | undefined {
  return DOCS.find((d) => d.slug === slug);
}

export function getChunk(id: string): HelpChunk | undefined {
  return CHUNKS.find((c) => c.id === id);
}

export function docsByCategory(): { category: string; docs: HelpDoc[] }[] {
  const groups: { category: string; docs: HelpDoc[] }[] = [];
  for (const doc of DOCS) {
    let group = groups.find((g) => g.category === doc.category);
    if (!group) {
      group = { category: doc.category, docs: [] };
      groups.push(group);
    }
    group.docs.push(doc);
  }
  return groups;
}

export function chunkHref(chunk: Pick<HelpChunk, "slug" | "anchor">): string {
  return `/help/${chunk.slug}#${chunk.anchor}`;
}
