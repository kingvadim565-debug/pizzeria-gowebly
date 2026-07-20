"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useCartCount, useCartStore } from "@/lib/cart/store";
import { useHydrated } from "@/lib/use-hydrated";

const NAV_LINKS = [
  { href: "/#menu", label: "Menu" },
  { href: "/#pierogi", label: "Pierogi" },
  { href: "/#przystawki", label: "Przystawki" },
  { href: "/#napoje", label: "Napoje" },
  { href: "/#kontakt", label: "Kontakt" },
];

function CartButton() {
  const count = useCartCount();
  const openCart = useCartStore((s) => s.open);
  const reduceMotion = useReducedMotion();
  // Licznik pojawia się po hydracji — localStorage nie istnieje na serwerze
  const mounted = useHydrated();

  return (
    <button
      type="button"
      onClick={openCart}
      className="relative rounded-full p-2 text-tekst transition-colors hover:bg-linia/60"
      aria-label={`Koszyk, ${mounted ? count : 0} pozycji`}
    >
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 8h12l1.5 12.5a1 1 0 0 1-1 1.1H5.5a1 1 0 0 1-1-1.1L6 8Z" />
        <path d="M9 10V6a3 3 0 0 1 6 0v4" />
      </svg>
      {mounted && count > 0 && (
        <motion.span
          key={count}
          initial={reduceMotion ? false : { scale: 0.4 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-pomidor px-1 text-xs font-bold text-white"
        >
          {count}
        </motion.span>
      )}
    </button>
  );
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-linia/70 bg-tlo/85 backdrop-blur">
      <nav
        aria-label="Nawigacja główna"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link
          href="/"
          className="font-display text-2xl font-bold tracking-tight"
          onClick={() => setMenuOpen(false)}
        >
          Barney<span className="text-pomidor">.</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-full px-3 py-2 text-sm font-semibold text-tekst-slaby transition-colors hover:bg-linia/60 hover:text-tekst"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href="/#menu"
            className="hidden rounded-full bg-pomidor px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-pomidor-hover sm:inline-flex"
          >
            Zamów online
          </Link>
          <CartButton />
          <button
            type="button"
            className="rounded-full p-2 transition-colors hover:bg-linia/60 md:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-mobilne"
            aria-label={menuOpen ? "Zamknij menu" : "Otwórz menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <ul
          id="menu-mobilne"
          className="border-t border-linia/70 bg-tlo px-4 py-3 md:hidden"
        >
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="block rounded-lg px-3 py-2.5 font-semibold text-tekst"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="mt-2">
            <Link
              href="/#menu"
              className="block rounded-full bg-pomidor px-4 py-2.5 text-center font-bold text-white"
              onClick={() => setMenuOpen(false)}
            >
              Zamów online
            </Link>
          </li>
        </ul>
      )}
    </header>
  );
}
