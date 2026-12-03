import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-8 sm:px-8">
      <h1 className="display max-w-[24ch] text-[28px] font-extrabold leading-[1.1] sm:text-4xl">
        That page isn&apos;t in the help center
      </h1>
      <p className="mt-3 text-cream">The link may be old. Browse the help center or ask the help desk instead.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/help" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-bold text-deep hover:bg-peach">
          Browse the help center
        </Link>
        <Link href="/" className="glass inline-flex min-h-11 items-center rounded-full px-5 font-bold text-white hover:bg-white/25">
          Ask the help desk
        </Link>
      </div>
    </div>
  );
}
