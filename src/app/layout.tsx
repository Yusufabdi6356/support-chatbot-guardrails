import type { Metadata } from "next";
import { Archivo, Atkinson_Hyperlegible } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const atkinson = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-atkinson" });

export const metadata: Metadata = {
  title: { default: "Northwind Bikes Help", template: "%s | Northwind Bikes Help" },
  description: "Ask the Northwind Bikes help desk about delivery, returns, warranty, sizing and servicing.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${atkinson.variable}`}>
      <body className="min-h-dvh bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-signal focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className="mt-16 border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-stone sm:flex-row sm:justify-between sm:px-6">
            <p>Northwind Bikes is a fictional shop made for a portfolio demo.</p>
            <p>412 Harbor Street, Portside &amp; 28 Quarry Lane, Millbrook</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
