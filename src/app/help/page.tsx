import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { docsByCategory, DOCS } from "@/lib/help-data";

export const metadata: Metadata = { title: "Help center", alternates: { canonical: "/help" } };

export default function HelpIndex() {
  const groups = docsByCategory();
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-4 sm:px-8 lg:pt-8">
      <header className="max-w-[44rem]">
        <h1 className="display text-[30px] font-extrabold leading-[1.06] sm:text-[44px]">Help center</h1>
        <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed text-cream">
          {DOCS.length} pages on ordering, returns, your bike and our stores. The help desk answers from these pages
          and nothing else.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 font-bold text-deep transition-colors hover:bg-peach"
        >
          Ask the help desk <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </header>

      <div className="mt-8 grid gap-4 sm:gap-5 lg:grid-cols-2">
        {groups.map((g) => (
          <section
            key={g.category}
            aria-labelledby={`cat-${g.category}`}
            className="rounded-[24px] bg-surface p-5 text-ink shadow-[0_24px_50px_-30px_rgb(5_30_35/0.8)] sm:p-6"
          >
            <h2 id={`cat-${g.category}`} className="display mb-2 text-base font-bold text-deep">
              {g.category}
            </h2>
            <ul className="divide-y divide-line">
              {g.docs.map((d) => (
                <li key={d.slug}>
                  <Link href={`/help/${d.slug}`} className="group block rounded-xl py-3 pr-2">
                    <span className="font-bold text-ink underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-ember">
                      {d.title}
                    </span>
                    <span className="mt-0.5 block text-[0.95rem] text-muted">{d.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
