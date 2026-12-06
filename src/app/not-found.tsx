import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-4 pt-10 pb-16 sm:px-8 lg:min-h-[60dvh] lg:grid-cols-2">
      <div>
        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-peach">Error 404 · flat tyre</p>
        <h1 className="display mt-3 max-w-[18ch] text-[32px] font-extrabold leading-[1.05] sm:text-5xl">
          That page isn&apos;t in the help center
        </h1>
        <p className="mt-4 max-w-[46ch] text-lg text-cream">The link may be old. Browse the help center or ask the help desk instead.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/help" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-bold text-deep hover:bg-peach">
            Browse the help center
          </Link>
          <Link href="/" className="glass inline-flex min-h-11 items-center rounded-full px-5 font-bold text-white hover:bg-white/25">
            Ask the help desk
          </Link>
        </div>
      </div>
      <div className="glass rounded-[28px] p-5 sm:p-6" aria-hidden="true">
        <div className="ml-auto w-fit max-w-[80%] rounded-[20px] rounded-br-[6px] bg-deep px-4 py-3 font-medium">Where did this page go?</div>
        <div className="mt-3 max-w-[85%] rounded-[20px] rounded-bl-[6px] bg-white p-4 text-ink">
          I checked all 16 help pages and none of them live at this address. Try the help center, it has everything I know.
        </div>
      </div>
    </div>
  );
}
