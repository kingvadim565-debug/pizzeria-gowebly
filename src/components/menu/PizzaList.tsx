"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { PizzaConfigurator } from "@/components/menu/PizzaConfigurator";
import { formatGr } from "@/lib/format";
import type { ExtraDTO, PizzaDTO, SauceDTO } from "@/lib/menu-dto";

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeDesktop(callback: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

/** SSR zwraca false — na mobile animacja i tak jest pionowym fade/slide-up. */
function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function PizzaBadges({ pizza }: { pizza: PizzaDTO }) {
  if (!pizza.badge && !pizza.seasonal) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {pizza.badge && (
        <span className="rounded-full bg-ser px-3 py-1 text-xs font-extrabold tracking-wider text-tekst">
          {pizza.badge}
        </span>
      )}
      {pizza.seasonal && (
        <span className="rounded-full border border-bazylia px-3 py-1 text-xs font-extrabold tracking-wider text-bazylia">
          SEZONOWA
        </span>
      )}
    </div>
  );
}

function PizzaRow({
  pizza,
  index,
  onAdd,
  anchorId,
}: {
  pizza: PizzaDTO;
  index: number;
  onAdd: (pizza: PizzaDTO) => void;
  anchorId?: string;
}) {
  const reduceMotion = useReducedMotion();
  const isDesktop = useIsDesktop();

  // Zygzak: pozycja 1 — zdjęcie z prawej, opis z lewej; potem naprzemiennie
  const imageOnRight = index % 2 === 0;

  const imageFrom = reduceMotion
    ? { opacity: 0 }
    : isDesktop
      ? { opacity: 0, x: imageOnRight ? 72 : -72 }
      : { opacity: 0, y: 28 };

  const infoChildFrom = reduceMotion
    ? { opacity: 0 }
    : isDesktop
      ? { opacity: 0, x: imageOnRight ? -40 : 40 }
      : { opacity: 0, y: 18 };

  const infoContainer: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
  };
  const infoChild: Variants = {
    hidden: infoChildFrom,
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration: 0.5, ease: EASE_OUT },
    },
  };

  const cheapest = pizza.variants[0];

  return (
    <article
      id={anchorId}
      className="grid scroll-mt-36 items-center gap-6 md:grid-cols-2 md:gap-14"
    >
      <motion.div
        className={imageOnRight ? "md:order-2" : undefined}
        initial={imageFrom}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.7, ease: EASE_OUT }}
      >
        {pizza.imagePath ? (
          <Image
            src={pizza.imagePath}
            alt={pizza.imageAlt ?? `Pizza ${pizza.name}`}
            width={1200}
            height={900}
            sizes="(min-width: 768px) 46vw, 92vw"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl shadow-tekst/10 transition-transform duration-300 ease-out hover:scale-[1.02] hover:-rotate-1"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex aspect-[4/3] w-full items-center justify-center rounded-3xl bg-linia/60"
          >
            <span className="font-display text-5xl text-brzeg">{pizza.no}</span>
          </div>
        )}
      </motion.div>

      <motion.div
        variants={infoContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: false, amount: 0.2 }}
        className="text-center md:text-left"
      >
        <motion.div
          variants={infoChild}
          className="mb-3 flex items-center justify-center gap-3 md:justify-start"
        >
          {pizza.no && (
            <span className="font-display text-lg font-bold text-brzeg">
              NR {pizza.no}
            </span>
          )}
          <PizzaBadges pizza={pizza} />
        </motion.div>

        <motion.h3
          variants={infoChild}
          className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
        >
          {pizza.name}
        </motion.h3>

        <motion.p variants={infoChild} className="mt-3 text-tekst-slaby">
          {pizza.ingredients.join(" · ")}
        </motion.p>

        {pizza.note && (
          <motion.p
            variants={infoChild}
            className="mt-2 text-sm font-semibold text-bazylia"
          >
            {pizza.note}
          </motion.p>
        )}

        <motion.ul
          variants={infoChild}
          className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {pizza.variants.map((variant) => (
            <li
              key={variant.id}
              className="rounded-2xl border border-linia bg-karta px-3 py-2"
            >
              <span className="block text-xs font-semibold text-tekst-slaby">
                {variant.label}
              </span>
              <span className="block font-bold">{formatGr(variant.priceGr)}</span>
            </li>
          ))}
        </motion.ul>

        <motion.div variants={infoChild} className="mt-6">
          <button
            type="button"
            onClick={() => onAdd(pizza)}
            className="rounded-full bg-pomidor px-6 py-3 font-bold text-white shadow-lg shadow-pomidor/25 transition-[background-color,transform] duration-200 hover:scale-[1.02] hover:bg-pomidor-hover"
          >
            Dodaj do koszyka
            {cheapest && (
              <span className="font-semibold text-white/80">
                {" "}
                · od {formatGr(cheapest.priceGr)}
              </span>
            )}
          </button>
        </motion.div>
      </motion.div>
    </article>
  );
}

export function PizzaList({
  categories,
  extras,
  sauces,
}: {
  categories: {
    id: string;
    slug: string;
    name: string;
    note: string | null;
    items: PizzaDTO[];
  }[];
  extras: ExtraDTO[];
  sauces: SauceDTO[];
}) {
  const [selected, setSelected] = useState<PizzaDTO | null>(null);

  // Globalny indeks utrzymuje rytm zygzaka między kategoriami
  let rowIndex = 0;
  // kotwica „Sezonowe” — pierwsza pizza sezonowa na liście
  const firstSeasonalId = categories
    .flatMap((category) => category.items)
    .find((pizza) => pizza.seasonal)?.id;

  return (
    <div className="space-y-20 sm:space-y-24">
      {categories.map((category) => (
        <div
          key={category.id}
          id={`menu-${category.slug}`}
          className="scroll-mt-36"
        >
          <h3 className="font-display mb-2 text-center text-2xl font-bold tracking-tight sm:text-3xl">
            {category.name}
          </h3>
          {category.note && (
            <p className="mb-8 text-center text-tekst-slaby">{category.note}</p>
          )}
          <div className="mt-8 space-y-16 sm:space-y-24">
            {category.items.map((pizza) => (
              <PizzaRow
                key={pizza.id}
                pizza={pizza}
                index={rowIndex++}
                onAdd={setSelected}
                anchorId={
                  pizza.id === firstSeasonalId ? "menu-sezonowe" : undefined
                }
              />
            ))}
          </div>
        </div>
      ))}
      {selected && (
        <PizzaConfigurator
          pizza={selected}
          extras={extras}
          sauces={sauces}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
