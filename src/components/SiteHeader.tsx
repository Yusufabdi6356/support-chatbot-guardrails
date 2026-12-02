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

function Mark() {
  // A chainring: the shop's mark.
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 shrink-0">
      <circle cx="16" cy="16" r="15" fill="var(--color-signal)" />
      <circle cx="16" cy="16" r="10.5" fill="none" stroke="var(--color-spruce)" strokeWidth="2.5" strokeDasharray="3.2 2.3" />
      <circle cx="16" cy="16" r="3.6" fill="var(--color-spruce)" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || (href === "/help" && pathname.startsWith("/help") && !NAV.some((n) => n.href !== "/help" && n.href === pathname)));

  return (
    <header className="sticky top-0 z-40 bg-spruce text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-sm">
          <Mark />
          <span className="display text-lg font-extrabold leading-none">
            Northwind <span className="font-medium text-white/75">Bikes Help</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="rounded-[var(--radius-tool)] px-3 py-2 text-[0.95rem] text-white/85 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-signal aria-[current=page]:font-bold aria-[current=page]:text-spruce"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-tool)] hover:bg-white/10 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden className="h-6 w-6" /> : <Menu aria-hidden className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="rise border-t border-white/15 md:hidden">
          <ul className="px-4 py-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="flex min-h-12 items-center border-b border-white/10 text-lg text-white/90 last:border-0 aria-[current=page]:font-bold aria-[current=page]:text-signal"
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
