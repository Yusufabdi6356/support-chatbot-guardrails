import type { Source } from "@/lib/engine";

/** Citation chips alternate amber and teal so neighbouring sources are easy to tell apart. */
export function citeTone(n: number): "amber" | "teal" {
  return n % 2 === 1 ? "amber" : "teal";
}

/**
 * Renders the small markdown subset the replies use (paragraphs, "- " lists,
 * **bold**) and turns [n] markers into links to the cited help page. Builds
 * React elements, never HTML strings, so model output can't inject markup.
 */
function inline(text: string, sources: Source[], key: string) {
  return text.split(/(\*\*[^*]+\*\*|\[\d+\])/g).map((part, i) => {
    const k = `${key}-${i}`;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={k}>{part.slice(2, -2)}</strong>;
    const cite = part.match(/^\[(\d+)\]$/);
    if (cite) {
      const source = sources.find((s) => s.n === Number(cite[1]));
      if (!source) return null;
      const amber = citeTone(source.n) === "amber";
      return (
        <a
          key={k}
          href={source.href}
          aria-label={`Source ${source.n}: ${source.docTitle}, ${source.heading}`}
          className={`mx-0.5 inline-flex h-[1.25rem] min-w-[1.25rem] -translate-y-px items-center justify-center rounded-[6px] px-1.5 align-middle text-[0.72rem] font-bold leading-none no-underline transition-colors ${
            amber
              ? "bg-amber-soft text-amber-ink hover:bg-amber-ink hover:text-amber-soft"
              : "bg-teal-soft text-teal-ink hover:bg-teal-ink hover:text-teal-soft"
          }`}
        >
          {source.n}
        </a>
      );
    }
    return part;
  });
}

export function RichText({ text, sources }: { text: string; sources: Source[] }) {
  const blocks: { type: "p" | "ul"; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      blocks.push({ type: "p", lines: [] });
      continue;
    }
    const isItem = line.startsWith("- ");
    const last = blocks[blocks.length - 1];
    if (isItem) {
      if (last?.type === "ul") last.lines.push(line.slice(2));
      else blocks.push({ type: "ul", lines: [line.slice(2)] });
    } else if (last?.type === "p" && last.lines.length) last.lines.push(line);
    else blocks.push({ type: "p", lines: [line] });
  }

  return (
    <div className="space-y-2.5 leading-[1.6]">
      {blocks
        .filter((b) => b.lines.length)
        .map((b, i) =>
          b.type === "ul" ? (
            <ul key={i} className="space-y-1.5 pl-1">
              {b.lines.map((l, j) => (
                <li key={j} className="relative pl-4 before:absolute before:left-0 before:top-[0.62em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-ember">
                  {inline(l, sources, `${i}-${j}`)}
                </li>
              ))}
            </ul>
          ) : (
            <p key={i}>{inline(b.lines.join(" "), sources, `${i}`)}</p>
          ),
        )}
    </div>
  );
}
