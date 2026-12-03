"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV = [
  { href: "/", label: "Ask a question" },
  { href: "/help", label: "Help center" },
  { href: "/help/store-hours", label: "Stores and hours" },
  { href: "/help/contact-support", label: "Contact a person" },
];

function Mark({ className }: { className?: string }) {
  // A bicycle: the shop's mark.
  return (
    <svg viewBox="0 0 34 34" aria-hidden="true" className={className}>
      <circle cx="9" cy="22" r="6" fill="none" stroke="#fff" strokeWidth="2.4" />
      <circle cx="25" cy="22" r="6" fill="none" stroke="#fff" strokeWidth="2.4" />
      <path
        d="M9 22l5-10h8l3 10M14 12l-2-4h-3"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || (href === "/help" && pathname.startsWith("/help") && !NAV.some((n) => n.href !== "/help" && n.href === pathname)));

  return (
    <header className="relative z-40">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3.5 sm:px-8 sm:py-5">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-xl">
          <Mark className="h-[30px] w-[30px] shrink-0 sm:h-[34px] sm:w-[34px]" />
          <span className="display text-[15px] font-extrabold leading-none sm:text-[17px]">
            Northwind <span className="font-semibold text-white/90">Help</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex flex-wrap items-center gap-1.5 text-sm font-bold">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="inline-flex min-h-11 items-center rounded-full bg-white/[0.14] px-4 text-white transition-colors hover:bg-white/25 aria-[current=page]:bg-white aria-[current=page]:text-deep"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="glass flex h-11 w-11 items-center justify-center rounded-[14px] hover:bg-white/25 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="rise px-3 pb-2 md:hidden">
          <ul className="rounded-[22px] bg-deep/95 p-2 shadow-[0_20px_40px_-20px_rgb(5_30_35/0.8)] ring-1 ring-white/25">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="flex min-h-12 items-center rounded-full px-4 text-[1.05rem] font-bold text-white aria-[current=page]:bg-white aria-[current=page]:text-deep"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
