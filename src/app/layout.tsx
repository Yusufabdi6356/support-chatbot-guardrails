import type { Metadata } from "next";
import { DM_Sans, Unbounded } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const unbounded = Unbounded({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-unbounded" });
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: { default: "Northwind Bikes Help", template: "%s | Northwind Bikes Help" },
  description: "Ask the Northwind Bikes help desk about delivery, returns, warranty, sizing and servicing.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${unbounded.variable} ${dmSans.variable}`}>
      <body className="min-h-dvh text-white">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-deep"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className="mt-14">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-1 px-4 pb-7 text-sm text-cream sm:flex-row sm:justify-between sm:px-8">
            <p>Northwind Bikes is a fictional shop made for a portfolio demo.</p>
            <p>412 Harbor Street, Portside &amp; 28 Quarry Lane, Millbrook</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
