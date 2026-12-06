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
  const { slug } = await params;
  const doc = getDoc(slug);
  return doc ? { title: doc.title, description: doc.summary, alternates: { canonical: `/help/${slug}` }, openGraph: { title: doc.title, description: doc.summary, url: `/help/${slug}` } } : {};
}

export default async function HelpDocPage({ params }: Params) {
  const doc = getDoc((await params).slug);
  if (!doc) notFound();
  const related = DOCS.filter((d) => d.category === doc.category && d.slug !== doc.slug);

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-2 sm:px-8 lg:pt-4">
      <Link
        href="/help"
        className="inline-flex min-h-11 items-center gap-1 rounded-full text-sm font-bold text-white hover:underline"
      >
        <ChevronLeft aria-hidden className="h-4 w-4" /> Help center
      </Link>

      <header className="mt-2 max-w-[48rem]">
        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-peach">{doc.category}</p>
        <h1 className="display mt-2 text-[28px] font-extrabold leading-[1.08] sm:text-[42px]">{doc.title}</h1>
        <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-cream sm:text-lg">{doc.summary}</p>
      </header>

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-8">
        <article className="rounded-[24px] bg-surface p-5 shadow-[0_24px_50px_-30px_rgb(5_30_35/0.8)] sm:p-8">
          <div className="doc" dangerouslySetInnerHTML={{ __html: doc.html }} />
        </article>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <nav aria-label="On this page" className="rounded-[22px] bg-surface p-5 text-ink">
            <h2 className="mb-2 font-bold text-deep">On this page</h2>
            <ul className="text-[0.95rem]">
              {doc.headings.map((h) => (
                <li key={h.anchor}>
                  <a href={`#${h.anchor}`} className="inline-flex min-h-11 items-center text-teal-ink hover:underline">
                    {h.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="rounded-[22px] bg-deep p-5 text-white ring-1 ring-white/20">
            <p className="font-bold">Still stuck?</p>
            <p className="mt-1 text-[0.95rem] text-cream">Ask the help desk, or leave your email for a person.</p>
            <Link
              href="/"
              className="mt-3 inline-flex min-h-11 items-center rounded-full bg-ember-ink px-4 font-bold text-white transition-colors hover:bg-ember-ink-2"
            >
              Ask a question
            </Link>
          </div>
          {related.length > 0 && (
            <div className="rounded-[22px] bg-surface p-5 text-ink">
              <h2 className="mb-2 font-bold text-deep">Also in {doc.category}</h2>
              <ul className="text-[0.95rem]">
                {related.map((d) => (
                  <li key={d.slug}>
                    <Link href={`/help/${d.slug}`} className="inline-flex min-h-11 items-center text-teal-ink hover:underline">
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
