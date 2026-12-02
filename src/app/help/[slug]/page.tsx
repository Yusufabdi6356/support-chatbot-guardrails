import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { DOCS, getDoc } from "@/lib/help-data";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return DOCS.map((d) => ({ slug: d.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = getDoc((await params).slug);
  return doc ? { title: doc.title, description: doc.summary } : {};
}

export default async function HelpDocPage({ params }: Params) {
  const doc = getDoc((await params).slug);
  if (!doc) notFound();
  const related = DOCS.filter((d) => d.category === doc.category && d.slug !== doc.slug);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:pt-10">
      <Link href="/help" className="inline-flex items-center gap-1 rounded-sm text-sm font-bold text-spruce hover:underline">
        <ChevronLeft aria-hidden className="h-4 w-4" /> Help center
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_17rem] lg:gap-12">
        <article>
          <p className="text-sm font-bold text-stone">{doc.category}</p>
          <h1 className="display mt-1 text-[2rem] font-extrabold leading-[1.05] text-spruce sm:text-[2.5rem]">{doc.title}</h1>
          <p className="mt-3 max-w-[60ch] text-lg text-stone">{doc.summary}</p>
          <div className="doc mt-4" dangerouslySetInnerHTML={{ __html: doc.html }} />
        </article>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="On this page" className="rounded-[var(--radius-panel)] border border-line bg-white p-4">
            <h2 className="mb-2 font-bold">On this page</h2>
            <ul className="space-y-1.5 text-[0.95rem]">
              {doc.headings.map((h) => (
                <li key={h.anchor}>
                  <a href={`#${h.anchor}`} className="text-spruce hover:underline">
                    {h.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="rounded-[var(--radius-panel)] bg-spruce p-4 text-white">
            <p className="font-bold">Still stuck?</p>
            <p className="mt-1 text-[0.95rem] text-white/80">Ask the help desk, or leave your email for a person.</p>
            <Link
              href="/"
              className="mt-3 inline-flex h-10 items-center rounded-[var(--radius-tool)] bg-signal px-3 font-bold text-spruce hover:bg-white"
            >
              Ask a question
            </Link>
          </div>
          {related.length > 0 && (
            <div>
              <h2 className="mb-2 font-bold">Also in {doc.category}</h2>
              <ul className="space-y-1.5 text-[0.95rem]">
                {related.map((d) => (
                  <li key={d.slug}>
                    <Link href={`/help/${d.slug}`} className="text-spruce hover:underline">
                      {d.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
