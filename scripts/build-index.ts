/**
 * Reads the help-center markdown in content/help, splits each doc into one
 * chunk per H2 section, renders the page HTML, and writes everything to
 * src/generated/help-index.json. The app and the eval both import that file,
 * so retrieval runs on exactly the same chunks everywhere.
 */
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { slugify } from "../src/lib/slug";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "content", "help");
const OUT = path.join(ROOT, "src", "generated", "help-index.json");

type Frontmatter = { title: string; category: string; summary: string; order: number };

function parseFrontmatter(raw: string): { meta: Frontmatter; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error("Missing frontmatter");
  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ["title", "category", "summary", "order"]) {
    if (!meta[key]) throw new Error(`Frontmatter is missing "${key}"`);
  }
  return {
    meta: { title: meta.title, category: meta.category, summary: meta.summary, order: Number(meta.order) },
    body: match[2].trim(),
  };
}

/** Markdown section body to plain sentences: tables become one line per row. */
function toPlainText(md: string): string {
  const lines = md.split(/\r?\n/);
  const out: string[] = [];
  let header: string[] | null = null;
  for (const line of lines) {
    const t = line.trim();
    if (t.startsWith("|")) {
      const cells = t.split("|").slice(1, -1).map((c) => c.trim());
      if (cells.every((c) => /^-+$/.test(c))) continue;
      if (!header) {
        header = cells;
        continue;
      }
      const [first, ...rest] = cells;
      const parts = rest.map((c, i) => `${header![i + 1].toLowerCase()} ${c}`);
      out.push(`${header[0]} ${first}: ${parts.join(", ")}.`);
      continue;
    }
    header = null;
    if (!t) {
      out.push("");
      continue;
    }
    out.push(t.replace(/^[-*]\s+/, "").replace(/\*\*/g, "").replace(/`/g, ""));
  }
  return out
    .join("\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

/** Split plain text into sentences; list items and table rows stay whole. */
function toSentences(plain: string): string[] {
  const result: string[] = [];
  for (const line of plain.split("\n")) {
    // Split after . ! ? followed by whitespace, so "4.5 hours" stays intact.
    const parts = line.split(/(?<=[.!?])\s+(?=["A-Z0-9])/);
    for (const p of parts) {
      const s = p.trim();
      if (s.length > 2) result.push(s);
    }
  }
  return result;
}

const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".md"));
const docs = [];
const chunks = [];

for (const file of files) {
  const slug = file.replace(/\.md$/, "");
  const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(SRC, file), "utf8"));

  const sections = body.split(/^## /m).filter((s) => s.trim());
  const headings: { heading: string; anchor: string }[] = [];
  for (const section of sections) {
    const nl = section.indexOf("\n");
    const heading = section.slice(0, nl).trim();
    const sectionBody = section.slice(nl + 1).trim();
    const anchor = slugify(heading);
    const text = toPlainText(sectionBody);
    headings.push({ heading, anchor });
    chunks.push({
      id: `${slug}#${anchor}`,
      slug,
      docTitle: meta.title,
      category: meta.category,
      heading,
      anchor,
      text,
      sentences: toSentences(text),
    });
  }

  let html = marked.parse(body, { async: false }) as string;
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    const plain = inner.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&amp;/g, "&");
    return `<h2 id="${slugify(plain)}">${inner}</h2>`;
  });
  html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, "</table></div>");

  docs.push({ slug, ...meta, headings, html });
}

docs.sort((a, b) => a.order - b.order);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ docs, chunks }, null, 2) + "\n");
console.log(`Indexed ${docs.length} docs into ${chunks.length} chunks -> src/generated/help-index.json`);
