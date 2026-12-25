"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCartCount, useCartStore, useCartTotalGr } from "@/lib/cart/store";
import { formatShort } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";

/** Pasek koszyka pod kciukiem. Tylko na telefonie i tylko z czymś w środku. */
export function CartBar() {
  const mounted = useHydrated();
  const count = useCartCount();
  const totalGr = useCartTotalGr();
  const open = useCartStore((s) => s.open);
  const reduceMotion = useReducedMotion();
  const ordering = usePathname().startsWith("/zamowienie");
  const visible = mounted && count > 0 && !ordering;

  return (
    <>
      {visible && <div aria-hidden="true" className="h-24 bg-karta md:hidden" />}
      <AnimatePresence>
        {visible && (
          <motion.div
            className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 md:hidden"
            initial={reduceMotion ? { opacity: 0 } : { y: "160%" }}
            animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "160%" }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
          >
            <button
              type="button"
              onClick={open}
              className="flex min-h-14 w-full items-center justify-between rounded-full bg-tekst px-6 text-lg font-bold text-tlo shadow-[0_16px_40px_-12px_rgb(43_32_24/0.6)] transition-transform duration-150 active:scale-[0.98]"
            >
              <span>
                Koszyk <span className="text-ser">{count}</span>
              </span>
              <span className="tabular-nums">{formatShort(totalGr)}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
