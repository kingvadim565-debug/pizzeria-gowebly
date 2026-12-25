import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { DEMO, SITE_URL } from "@/lib/constants";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  // rozmiar optyczny: duże nagłówki dostają cieńsze, szlachetniejsze kreski
  axes: ["opsz"],
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  robots: DEMO ? { index: false, follow: false } : undefined,
  title: {
    default: "Pizzeria Barney — Mogilno",
    template: "%s | Pizzeria Barney",
  },
  description:
    "Pizzeria Barney w Mogilnie — pizza na grubym i cienkim cieście, pierogi z pieca, przystawki i napoje. Zamów online z dostawą lub odbiorem osobistym.",
  openGraph: {
    type: "website",
    locale: "pl_PL",
    siteName: "Pizzeria Barney",
    title: "Pizzeria Barney — Mogilno",
    description:
      "Pizza na grubym i cienkim cieście, pierogi z pieca i małe co nieco. Zamów online — odbiór osobisty lub dostawa.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Pizza z pieca" }],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pl"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#tresc"
          className="sr-only z-50 rounded-md bg-karta px-4 py-2 font-semibold text-pomidor focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Przejdź do treści
        </a>
        {children}
      </body>
    </html>
  );
}
