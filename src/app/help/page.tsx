import type { Metadata } from "next";
import Link from "next/link";
import { docsByCategory, DOCS } from "@/lib/help-data";

export const metadata: Metadata = { title: "Help center" };

export default function HelpIndex() {
  const groups = docsByCategory();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:pt-12">
      <div className="grid gap-6 lg:grid-cols-[19rem_1fr] lg:gap-10">
        <header>
          <h1 className="display text-[2.1rem] font-extrabold leading-[1.02] text-spruce sm:text-[2.6rem]">Help center</h1>
          <p className="mt-3 max-w-[34ch] text-stone">
            {DOCS.length} pages on ordering, returns, your bike and our stores. The help desk answers from these pages
            and nothing else.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-11 items-center rounded-[var(--radius-tool)] bg-signal px-4 font-bold text-spruce hover:bg-spruce hover:text-signal"
          >
            Ask the help desk
          </Link>
        </header>

        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.category} aria-labelledby={`cat-${g.category}`}>
              <h2 id={`cat-${g.category}`} className="display mb-3 border-b-2 border-spruce pb-1.5 text-lg font-bold text-spruce">
                {g.category}
              </h2>
              <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
                {g.docs.map((d) => (
                  <li key={d.slug}>
                    <Link href={`/help/${d.slug}`} className="group block rounded-[var(--radius-tool)] py-2.5 pr-2">
                      <span className="font-bold text-ink underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-signal">
                        {d.title}
                      </span>
                      <span className="mt-0.5 block text-[0.95rem] text-stone">{d.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
