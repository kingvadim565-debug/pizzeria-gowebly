"use client";

import Link from "next/link";
import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { QtyStepper } from "@/components/ui/QtyStepper";
import {
  lineDepositGr,
  lineTotalGr,
  useCartStore,
  type CartLine,
} from "@/lib/cart/store";
import { formatGr } from "@/lib/format";
import { useDialog } from "@/lib/use-dialog";

function CartLineRow({ line }: { line: CartLine }) {
  const setQty = useCartStore((s) => s.setQty);
  const removeLine = useCartStore((s) => s.removeLine);

  const detailParts = [
    line.variantLabel,
    line.baseSauce ? `sos: ${line.baseSauce}` : null,
    ...line.extras.map((e) => e.label),
    ...line.sauces.map((s) => `${s.label} ×${s.qty}`),
    line.cutlery ? "ze sztućcami" : null,
  ].filter(Boolean);

  return (
    <li className="border-b border-linia/70 py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold">{line.name}</p>
          {detailParts.length > 0 && (
            <p className="mt-0.5 text-sm text-tekst-slaby">
              {detailParts.join(" · ")}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => removeLine(line.lineId)}
          aria-label={`Usuń z koszyka: ${line.name}`}
          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-tekst-slaby transition-colors duration-200 hover:bg-linia/60 hover:text-pomidor"
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
          </svg>
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <QtyStepper
          value={line.qty}
          onChange={(qty) => setQty(line.lineId, qty)}
          label={`Ilość: ${line.name}`}
        />
        <span className="font-bold">{formatGr(lineTotalGr(line))}</span>
      </div>
      {line.depositGr > 0 && (
        <p className="mt-1.5 text-right text-sm font-semibold text-tekst-slaby">
          + kaucja zwrotna {line.qty} × {formatGr(line.depositGr)} ={" "}
          {formatGr(lineDepositGr(line))}
        </p>
      )}
    </li>
  );
}

export function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.close);
  const lines = useCartStore((s) => s.lines);
  const panelRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useDialog(panelRef, isOpen, close);

  const itemsGr = lines.reduce((sum, line) => sum + lineTotalGr(line), 0);
  const depositGr = lines.reduce((sum, line) => sum + lineDepositGr(line), 0);
  const totalGr = itemsGr + depositGr;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-tekst/50"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Koszyk"
            tabIndex={-1}
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{
              type: "tween",
              duration: 0.32,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-tlo shadow-2xl outline-none"
          >
            <header className="flex items-center justify-between gap-4 border-b border-linia px-5 py-4">
              <h2 className="font-display text-2xl font-bold">Koszyk</h2>
              <button
                type="button"
                onClick={close}
                aria-label="Zamknij koszyk"
                className="-mr-2 grid size-11 place-items-center rounded-full transition-colors duration-200 hover:bg-linia/60"
              >
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="text-lg font-semibold text-tekst-slaby">
                  Twój koszyk jest pusty.
                </p>
                <Link
                  href="/#menu"
                  onClick={close}
                  className="rounded-full bg-pomidor px-6 py-3 font-bold text-white transition-colors hover:bg-pomidor-hover"
                >
                  Zobacz menu
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto px-5">
                  {lines.map((line) => (
                    <CartLineRow key={line.lineId} line={line} />
                  ))}
                </ul>
                <footer className="border-t border-linia bg-karta px-5 py-4">
                  <dl className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-tekst-slaby">Pozycje</dt>
                      <dd className="font-semibold">{formatGr(itemsGr)}</dd>
                    </div>
                    {depositGr > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-tekst-slaby">
                          Kaucja zwrotna za opakowania
                        </dt>
                        <dd className="font-semibold">{formatGr(depositGr)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-linia pt-2 text-base">
                      <dt className="font-bold">Razem</dt>
                      <dd className="font-bold">{formatGr(totalGr)}</dd>
                    </div>
                  </dl>
                  <Link
                    href="/zamowienie"
                    onClick={close}
                    className="mt-4 block rounded-full bg-pomidor px-6 py-3.5 text-center font-bold text-white transition-colors hover:bg-pomidor-hover"
                  >
                    Przejdź do zamówienia
                  </Link>
                </footer>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
