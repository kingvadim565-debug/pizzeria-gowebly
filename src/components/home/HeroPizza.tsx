"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { PizzaConfigurator } from "@/components/menu/PizzaConfigurator";
import { formatShort } from "@/lib/format";
import type { ExtraDTO, PizzaDTO, SauceDTO } from "@/lib/menu-dto";
import { shortName } from "@/lib/pizza-photo";

const COUNT = 8;
const STEP = 360 / COUNT;
const TURN_EVERY_MS = 3600;

const mod = (n: number) => ((n % COUNT) + COUNT) % COUNT;

/** Kierunek środka kawałka; 0° to góra, dalej zgodnie z zegarem. */
function direction(index: number) {
  const angle = (index * STEP * Math.PI) / 180;
  return { x: Math.sin(angle), y: -Math.cos(angle) };
}

/** Obrys kawałka: czubek w środku pizzy, reszta poza jej brzegiem. */
function wedge(index: number): string {
  const points = [-0.5, -0.25, 0, 0.25, 0.5].map((shift) => {
    const angle = ((index + shift) * STEP * Math.PI) / 180;
    return `${(50 + 72 * Math.sin(angle)).toFixed(2)}% ${(50 - 72 * Math.cos(angle)).toFixed(2)}%`;
  });
  return `polygon(50% 50%, ${points.join(", ")})`;
}

const SLICES = Array.from({ length: COUNT }, (_, index) => ({
  clip: wedge(index),
  dir: direction(index),
}));

function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={flip ? "-scale-x-100" : undefined}
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

/**
 * Pizza złożona z ośmiu kawałków, każdy z innej pizzy z menu. Obraca się tak,
 * że wybrany kawałek wysuwa się w stronę karty, z której można go zamówić.
 * Sama robi jeden obrót i czeka; pierwszy ruch gościa zatrzymuje ją od razu.
 */
export function HeroPizza({
  slices,
  extras,
  sauces,
}: {
  slices: (PizzaDTO | null)[];
  extras: ExtraDTO[];
  sauces: SauceDTO[];
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(stageRef, { amount: 0.5 });

  // `turn` liczy kroki bez zawijania, żeby obrót szedł zawsze krótszą drogą
  const [{ active, turn }, setPosition] = useState({ active: 0, turn: 0 });
  const [hovered, setHovered] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const [ordering, setOrdering] = useState<PizzaDTO | null>(null);
  const closeOrder = useCallback(() => setOrdering(null), []);

  const move = (steps: number) =>
    setPosition((p) => ({ active: mod(p.active + steps), turn: p.turn + steps }));

  const pick = (index: number) => {
    setTouched(true);
    const ahead = mod(index - active);
    move(ahead > COUNT / 2 ? ahead - COUNT : ahead);
  };

  const running =
    inView && !touched && !reduceMotion && hovered === null && turn < COUNT;

  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => move(1), TURN_EVERY_MS);
    return () => clearTimeout(id);
  }, [running, turn]);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end start"],
  });
  const scrollTurn = useTransform(
    scrollYProgress,
    [0, 1],
    [0, reduceMotion ? 0 : 75],
  );

  const pizza = slices[active];

  return (
    <div className="relative mx-auto w-full max-w-[25rem] sm:max-w-[30rem] lg:max-w-[41rem]">
      <div ref={stageRef} className="relative mt-4 aspect-square lg:mt-0">
        {/* talerz i cień pod pizzą */}
        <div className="absolute inset-0 rounded-full bg-karta shadow-[0_50px_90px_-40px_rgb(43_32_24/0.45),0_2px_10px_rgb(43_32_24/0.06)]" />
        <div className="absolute inset-[4%] rounded-full border border-linia/70" />
        <div className="absolute inset-[5%] rounded-full bg-[radial-gradient(closest-side,transparent_78%,rgb(43_32_24/0.42)_93%,transparent)]" />

        {/* wybrany kawałek wysuwa się do nagłówka: na telefonie w górę, dalej w lewo */}
        <div className="absolute inset-[7%] lg:-rotate-90">
          <motion.div
            className="absolute inset-0"
            style={{ rotate: scrollTurn }}
          >
            <motion.div
              className="absolute inset-0"
              initial={false}
              animate={{ rotate: -turn * STEP }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 55, damping: 15 }
              }
            >
              {SLICES.map(({ clip, dir }, index) => {
                const item = slices[index];
                const out =
                  index === active ? 13 : index === hovered ? 3 : 0;
                return (
                  <div
                    key={clip}
                    className={`anim-slice pointer-events-none absolute inset-0 ${index === active ? "drop-shadow-[0_6px_10px_rgb(43_32_24/0.4)]" : ""}`}
                    style={
                      {
                        "--dx": `${dir.x * 55}%`,
                        "--dy": `${dir.y * 55}%`,
                        animationDelay: `${120 + index * 55}ms`,
                        zIndex: index === active ? 1 : 0,
                      } as React.CSSProperties
                    }
                  >
                    <motion.button
                      type="button"
                      disabled={!item}
                      aria-label={
                        item ? `Pokaż: ${shortName(item.name)}` : undefined
                      }
                      aria-pressed={index === active}
                      onClick={() => pick(index)}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") setHovered(index);
                      }}
                      onPointerLeave={() => setHovered(null)}
                      onFocus={() => setTouched(true)}
                      initial={false}
                      animate={{
                        x: `${dir.x * out}%`,
                        y: `${dir.y * out}%`,
                      }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 260, damping: 22 }
                      }
                      style={{ clipPath: clip }}
                      className="pointer-events-auto absolute inset-0 cursor-pointer focus-visible:brightness-110 focus-visible:outline-none"
                    >
                      <Image
                        src="/images/hero/osemka.webp"
                        alt=""
                        width={1200}
                        height={1200}
                        sizes="(min-width: 1280px) 570px, (min-width: 1024px) 46vw, 86vw"
                        preload={index === 0}
                        loading={index === 0 ? undefined : "eager"}
                        draggable={false}
                        className="size-full select-none"
                      />
                    </motion.button>
                  </div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div
        className="anim-fade-up relative z-10 mx-auto -mt-7 w-[min(100%,21rem)] rounded-3xl bg-karta p-5 shadow-[0_24px_50px_-24px_rgb(43_32_24/0.45),0_1px_4px_rgb(43_32_24/0.08)] lg:absolute lg:bottom-1 lg:-left-6 lg:mt-0 lg:w-[19.5rem] xl:-left-12"
        style={{ animationDelay: "650ms" }}
      >
        <div aria-live={touched ? "polite" : "off"} className="min-h-[5.6rem]">
          <AnimatePresence mode="wait" initial={false}>
            {pizza && (
              <motion.div
                key={pizza.id}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <p className="font-display text-[1.7rem] leading-tight font-bold tracking-tight">
                  {shortName(pizza.name)}
                </p>
                <p className="mt-1 line-clamp-2 text-[0.95rem] leading-snug text-tekst-slaby">
                  {pizza.ingredients.join(", ")}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            disabled={!pizza}
            onClick={() => {
              setTouched(true);
              setOrdering(pizza);
            }}
            aria-label={pizza ? `Dodaj do koszyka: ${pizza.name}` : undefined}
            className="min-h-11 flex-1 rounded-full bg-pomidor px-5 font-bold text-white transition-[background-color,transform] duration-200 hover:bg-pomidor-hover active:scale-[0.98] disabled:opacity-40"
          >
            Dodaj
            {pizza?.variants[0] && (
              <span className="font-semibold">
                {" "}
                · od {formatShort(pizza.variants[0].priceGr)}
              </span>
            )}
          </button>
          {[-1, 1].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => {
                setTouched(true);
                move(step);
              }}
              aria-label={step < 0 ? "Poprzedni kawałek" : "Następny kawałek"}
              className="grid size-11 shrink-0 place-items-center rounded-full text-tekst transition-colors duration-200 hover:bg-linia/70"
            >
              <Arrow flip={step < 0} />
            </button>
          ))}
        </div>
      </div>

      {ordering && (
        <PizzaConfigurator
          pizza={ordering}
          extras={extras}
          sauces={sauces}
          onClose={closeOrder}
        />
      )}
    </div>
  );
}
