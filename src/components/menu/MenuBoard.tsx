"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AddSimpleItemButton } from "@/components/cart/AddSimpleItemButton";
import { PizzaConfigurator } from "@/components/menu/PizzaConfigurator";
import { PlusIcon } from "@/components/ui/PlusIcon";
import { formatGr, formatShort } from "@/lib/format";
import type {
  ExtraDTO,
  PizzaDTO,
  SauceDTO,
  SimpleItemDTO,
} from "@/lib/menu-dto";
import { useMenuTab } from "@/lib/menu-tab";
import { roundPhoto, shortName } from "@/lib/pizza-photo";
import { useMedia } from "@/lib/use-media";

export type MenuGroup = { id: string; label: string; note?: string | null } & (
  | { kind: "pizza"; items: PizzaDTO[] }
  | { kind: "simple"; items: SimpleItemDTO[] }
  | { kind: "content"; content: ReactNode }
);

type Order = { pizza: PizzaDTO; variantId?: string };

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-ser px-2.5 py-0.5 text-xs font-extrabold tracking-wide text-tekst">
      {children}
    </span>
  );
}

function PizzaRow({
  pizza,
  current,
  onShow,
  onAdd,
}: {
  pizza: PizzaDTO;
  current: boolean;
  onShow: () => void;
  onAdd: () => void;
}) {
  const photo = roundPhoto(pizza.imagePath);
  return (
    <article
      onPointerEnter={onShow}
      className="group relative flex items-center gap-4 border-b border-linia py-3.5"
    >
      <span className="relative size-[4.5rem] shrink-0 overflow-hidden rounded-full bg-linia lg:size-16">
        {photo && (
          <Image
            src={photo}
            alt=""
            width={160}
            height={160}
            sizes="72px"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:rotate-45"
          />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <h3
          className={`font-display flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xl leading-tight font-bold transition-colors duration-200 ${current ? "lg:text-pomidor" : ""}`}
        >
          {shortName(pizza.name)}
          {pizza.badge && (
            <span className="font-sans leading-none">
              <Badge>{pizza.badge}</Badge>
            </span>
          )}
        </h3>
        <p className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-tekst-slaby lg:line-clamp-1">
          {pizza.no && <>Nr {pizza.no} · </>}
          {pizza.ingredients.join(", ")}
        </p>
      </div>
      {pizza.variants[0] && (
        <p className="shrink-0 text-right leading-tight font-bold tabular-nums">
          <span className="block text-sm font-semibold text-tekst-slaby">od</span>
          {formatShort(pizza.variants[0].priceGr)}
        </p>
      )}
      <button
        type="button"
        onClick={onAdd}
        onFocus={onShow}
        aria-label={`Dodaj do koszyka: ${pizza.name}`}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-pomidor text-white transition-[background-color,transform] duration-200 group-hover:bg-pomidor-hover after:absolute after:inset-0 active:scale-95"
      >
        <PlusIcon />
      </button>
    </article>
  );
}

/** Talerz obok listy: pokazuje pizzę, na którą patrzy gość, i jej rozmiary. */
function Plate({
  pizza,
  onAdd,
}: {
  pizza: PizzaDTO;
  onAdd: (variantId: string) => void;
}) {
  const reduceMotion = useReducedMotion();
  const photo = roundPhoto(pizza.imagePath);
  const largest = Math.max(...pizza.variants.map((v) => v.cm ?? 0), 1);

  return (
    <div className="sticky top-40">
      <div className="relative mx-auto aspect-square w-[min(100%,24rem,calc(100svh-26rem))] min-w-60">
        <div className="absolute inset-0 rounded-full bg-karta shadow-[0_40px_70px_-36px_rgb(43_32_24/0.45),0_2px_8px_rgb(43_32_24/0.06)]" />
        <AnimatePresence initial={false}>
          <motion.div
            key={pizza.id}
            className="absolute inset-[6.5%] overflow-hidden rounded-full"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, rotate: -80 }
            }
            animate={{ opacity: 1, rotate: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, rotate: 50 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            {photo && (
              <>
                {/* miniatura z listy jest już wczytana, więc talerz nie bywa pusty */}
                <Image
                  src={photo}
                  alt=""
                  width={160}
                  height={160}
                  sizes="72px"
                  className="absolute inset-0 size-full object-cover"
                />
                <Image
                  src={photo}
                  alt={pizza.imageAlt ?? `Pizza ${pizza.name}`}
                  width={720}
                  height={720}
                  sizes="340px"
                  className="relative size-full object-cover"
                />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="font-display mt-6 text-center text-3xl font-bold tracking-tight">
        {shortName(pizza.name)}
      </p>
      <p className="mt-1 text-center text-tekst-slaby">
        {pizza.note ?? "Kliknij rozmiar, żeby dodać do koszyka"}
      </p>
      <ul className="mx-auto mt-4 flex max-w-sm items-end justify-center">
        {pizza.variants.map((variant) => (
          <li key={variant.id} className="flex-1">
            <button
              type="button"
              onClick={() => onAdd(variant.id)}
              aria-label={`Dodaj do koszyka: ${pizza.name}, ${variant.label}, ${formatGr(variant.priceGr)}`}
              className="group/size flex w-full flex-col items-center rounded-2xl px-1 py-2 transition-colors duration-200 hover:bg-karta"
            >
              <span
                aria-hidden="true"
                className="overflow-hidden rounded-full bg-linia transition-transform duration-300 ease-out group-hover/size:scale-110"
                style={{
                  width: `${(4.2 * (variant.cm ?? largest)) / largest}rem`,
                  aspectRatio: 1,
                }}
              >
                {photo && (
                  <Image
                    src={photo}
                    alt=""
                    width={160}
                    height={160}
                    sizes="72px"
                    className="size-full object-cover"
                  />
                )}
              </span>
              <span className="mt-2 text-sm text-tekst-slaby">
                {variant.cm ? `${variant.cm} cm` : variant.label}
              </span>
              <span className="font-bold tabular-nums">
                {formatShort(variant.priceGr)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PizzaPanel({
  items,
  onAdd,
}: {
  items: PizzaDTO[];
  onAdd: (order: Order) => void;
}) {
  const [shown, setShown] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const pointerInside = useRef(false);
  const isWide = useMedia("(min-width: 1024px)");

  // Bez myszy nad listą talerz idzie za przewijaniem: pokazuje pizzę, która
  // jest na środku ekranu i została tam choć na chwilę.
  useEffect(() => {
    const list = listRef.current;
    if (!list || !isWide) return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new IntersectionObserver(
      (entries) => {
        const row = entries.find((entry) => entry.isIntersecting)?.target;
        if (!row || pointerInside.current) return;
        clearTimeout(timer);
        timer = setTimeout(
          () => setShown([...list.children].indexOf(row)),
          90,
        );
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const row of list.children) observer.observe(row);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [isWide, items]);

  const pizza = items[shown] ?? items[0];
  if (!pizza) return null;

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
      <div
        ref={listRef}
        onPointerEnter={() => {
          pointerInside.current = true;
        }}
        onPointerLeave={() => {
          pointerInside.current = false;
        }}
      >
        {items.map((item, index) => (
          <PizzaRow
            key={item.id}
            pizza={item}
            current={item.id === pizza.id}
            onShow={() => setShown(index)}
            onAdd={() => onAdd({ pizza: item })}
          />
        ))}
      </div>
      <div className="hidden lg:block">
        <Plate
          pizza={pizza}
          onAdd={(variantId) => onAdd({ pizza, variantId })}
        />
      </div>
    </div>
  );
}

function SimplePanel({ items }: { items: SimpleItemDTO[] }) {
  return (
    <ul className="lg:grid lg:grid-cols-2 lg:gap-x-16 xl:gap-x-24">
      {items.map((item) => {
        const many = item.variants.length > 1;
        return (
          <li
            key={item.id}
            className="flex min-h-[5.25rem] items-center gap-4 border-b border-linia py-3.5"
          >
            <div className="min-w-0 flex-1">
              <h3 className="font-display flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xl leading-tight font-bold">
                {item.name}
                {item.badge && (
                  <span className="font-sans leading-none">
                    <Badge>{item.badge}</Badge>
                  </span>
                )}
              </h3>
              {(item.ingredients.length > 0 || many) && (
                <p className="mt-1 text-[0.95rem] leading-snug text-tekst-slaby">
                  {many
                    ? item.variants
                        .map((v) => `${v.label} ${formatShort(v.priceGr)}`)
                        .join(" · ")
                    : item.ingredients.join(", ")}
                </p>
              )}
            </div>
            {item.variants[0] && (
              <p className="shrink-0 text-right leading-tight font-bold tabular-nums">
                {many && (
                  <span className="block text-sm font-semibold text-tekst-slaby">
                    od
                  </span>
                )}
                {formatShort(item.variants[0].priceGr)}
              </p>
            )}
            <AddSimpleItemButton item={item} />
          </li>
        );
      })}
    </ul>
  );
}

/** Całe menu w zakładkach: jedna lista na ekranie zamiast sześciu sekcji. */
export function MenuBoard({
  groups,
  extras,
  sauces,
}: {
  groups: MenuGroup[];
  extras: ExtraDTO[];
  sauces: SauceDTO[];
}) {
  const reduceMotion = useReducedMotion();
  const stored = useMenuTab((s) => s.tab);
  const setTab = useMenuTab((s) => s.setTab);
  const active = groups.some((g) => g.id === stored) ? stored : groups[0]?.id;

  const [order, setOrder] = useState<Order | null>(null);
  const closeOrder = useCallback(() => setOrder(null), []);
  const topRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Wejście z adresu, np. /#pierogi, otwiera od razu właściwą zakładkę
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (groups.some((g) => g.id === id)) setTab(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [groups, setTab]);

  // Pasek zakładek przewija się w bok, więc otwarta ma być zawsze widoczna
  useEffect(() => {
    const list = listRef.current;
    const button = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !button) return;
    list.scrollTo({
      left: button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [active, reduceMotion]);

  const choose = (id: string) => {
    setTab(id);
    window.history.replaceState(null, "", `#${id}`);
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0) {
      top.scrollIntoView({ behavior: "auto", block: "start" });
    }
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const next = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: groups.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const group = groups[(next + groups.length) % groups.length];
    choose(group.id);
    document.getElementById(`zakladka-${group.id}`)?.focus();
  };

  return (
    <div ref={topRef} className="scroll-mt-16">
      {/* cele odnośników /#pierogi, /#napoje… */}
      {groups.map((group) => (
        <span key={group.id} id={group.id} className="block" />
      ))}

      <div className="sticky top-16 z-30 -mx-4 bg-tlo after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:from-tlo after:to-transparent sm:-mx-6">
        <div
          ref={listRef}
          role="tablist"
          aria-label="Części menu"
          className="no-scrollbar relative flex gap-1 overflow-x-auto px-4 py-3 sm:px-6"
        >
          {groups.map((group, index) => {
            const selected = group.id === active;
            return (
              <button
                key={group.id}
                id={`zakladka-${group.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`panel-${group.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(group.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`relative min-h-11 shrink-0 rounded-full px-4.5 font-bold transition-colors duration-200 ${
                  selected ? "text-tlo" : "text-tekst-slaby hover:text-tekst"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="zakladka"
                    className="absolute inset-0 rounded-full bg-tekst"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 36 }
                    }
                  />
                )}
                <span className="relative">{group.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {groups.map((group) => (
        <div
          key={group.id}
          id={`panel-${group.id}`}
          role="tabpanel"
          aria-labelledby={`zakladka-${group.id}`}
          hidden={group.id !== active}
          className="anim-panel pt-3"
        >
          {group.note && (
            <p className="max-w-2xl pt-1 pb-3 text-tekst-slaby">{group.note}</p>
          )}
          {group.kind === "pizza" && (
            <PizzaPanel items={group.items} onAdd={setOrder} />
          )}
          {group.kind === "simple" && <SimplePanel items={group.items} />}
          {group.kind === "content" && group.content}
        </div>
      ))}

      {order && (
        <PizzaConfigurator
          key={order.pizza.id}
          pizza={order.pizza}
          initialVariantId={order.variantId}
          extras={extras}
          sauces={sauces}
          onClose={closeOrder}
        />
      )}
    </div>
  );
}
