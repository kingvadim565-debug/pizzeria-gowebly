"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useCartCount, useCartStore } from "@/lib/cart/store";
import { useMenuTab } from "@/lib/menu-tab";
import { useHydrated } from "@/lib/use-hydrated";

const NAV_LINKS = [
  { href: "/#menu", label: "Pizza", tab: "grube" },
  { href: "/#pierogi", label: "Pierogi", tab: "pierogi" },
  { href: "/#przystawki", label: "Przystawki", tab: "przystawki" },
  { href: "/#napoje", label: "Napoje", tab: "napoje" },
  { href: "/#kontakt", label: "Kontakt", tab: null },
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
      className="relative grid size-11 place-items-center rounded-full text-tekst transition-colors duration-200 hover:bg-linia/60"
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
  const setTab = useMenuTab((s) => s.setTab);

  /** Next zmienia adres bez zdarzenia hashchange, więc zakładkę otwieramy sami. */
  const follow = (tab: string | null) => {
    setMenuOpen(false);
    if (tab) setTab(tab);
  };

  return (
    <header className="sticky top-0 z-40 bg-tlo">
      <nav
        aria-label="Nawigacja główna"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]"
      >
        <Link
          href="/"
          className="font-display inline-flex min-h-11 items-center justify-self-start text-[1.45rem] whitespace-nowrap leading-none sm:text-[1.9rem] font-bold tracking-[-0.03em]"
          onClick={() => setMenuOpen(false)}
        >
          GoWebly Pizza<span className="text-pomidor">.</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => follow(link.tab)}
                className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-tekst-slaby transition-colors duration-200 hover:text-tekst"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-end gap-2">
          <CartButton />
          <button
            type="button"
            className="-mr-2 grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-linia/60 lg:hidden"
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
          className="anim-panel absolute inset-x-0 top-full border-t border-linia/70 bg-tlo px-4 pb-6 shadow-[0_30px_40px_-30px_rgb(43_32_24/0.5)] lg:hidden"
        >
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="font-display flex min-h-14 items-center border-b border-linia text-2xl font-bold"
                onClick={() => follow(link.tab)}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="mt-6">
            <Link
              href="/#menu"
              className="flex min-h-13 items-center justify-center rounded-full bg-pomidor text-lg font-bold text-white"
              onClick={() => follow("grube")}
            >
              Zamów online
            </Link>
          </li>
        </ul>
      )}
    </header>
  );
}
