import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
      <h1 className="display text-3xl font-extrabold text-spruce">That page isn&apos;t in the help center</h1>
      <p className="mt-3 text-stone">The link may be old. Browse the help center or ask the help desk instead.</p>
      <div className="mt-5 flex gap-3">
        <Link href="/help" className="inline-flex h-11 items-center rounded-[var(--radius-tool)] bg-spruce px-4 font-bold text-white">Browse the help center</Link>
        <Link href="/" className="inline-flex h-11 items-center rounded-[var(--radius-tool)] border border-line bg-white px-4 font-bold text-spruce">Ask the help desk</Link>
      </div>
    </div>
  );
}
