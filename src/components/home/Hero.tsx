import Link from "next/link";
import { HeroPizza } from "@/components/home/HeroPizza";

const HERO_CHIPS = [
  "Gruby albo cienki spód",
  "Pierogi z pieca",
  "Przyjmujemy płatności kartą",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden lg:min-h-[40rem] xl:min-h-[44rem]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-ser/15 blur-3xl"
      />
      {/* Rotator pizzy wjeżdżający zza prawej krawędzi — balans na szerokich ekranach.
          Sekcja jest wyższa od koła, więc overflow-hidden (chroni przed poziomym
          scrollem) nie ucina go w prostą linię. */}
      <div
        aria-hidden="true"
        className="anim-fade-up pointer-events-none absolute top-1/2 -right-52 hidden -translate-y-1/2 lg:block xl:-right-36"
        style={{ animationDelay: "350ms" }}
      >
        <HeroPizza />
      </div>
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-14 text-center sm:px-6 sm:pt-16 sm:pb-16 lg:pr-[21rem] lg:text-left xl:pr-[24rem]">
        <p
          className="anim-fade-up mb-4 text-sm font-bold tracking-[0.2em] text-bazylia uppercase"
          style={{ animationDelay: "0ms" }}
        >
          Pizzeria w Mogilnie
        </p>
        <h1
          className="font-display anim-fade-up mx-auto max-w-3xl text-5xl leading-[1.05] font-bold tracking-tight sm:text-7xl lg:mx-0"
          style={{ animationDelay: "90ms" }}
        >
          Pizza prosto z&nbsp;pieca,{" "}
          <span className="text-pomidor">jak ma być.</span>
        </h1>
        <p
          className="anim-fade-up mx-auto mt-6 max-w-xl text-lg text-tekst-slaby lg:mx-0"
          style={{ animationDelay: "180ms" }}
        >
          Dwadzieścia sześć pizz na grubym i cienkim cieście, pierogi
          z&nbsp;pieca i małe co nieco na początek. Zamów online — odbierzesz
          osobiście albo dowieziemy pod drzwi.
        </p>
        <div
          className="anim-fade-up mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
          style={{ animationDelay: "270ms" }}
        >
          <Link
            href="/#menu"
            className="rounded-full bg-pomidor px-7 py-3.5 font-bold text-white shadow-lg shadow-pomidor/25 transition-[background-color,transform] hover:scale-[1.02] hover:bg-pomidor-hover"
          >
            Zamów online
          </Link>
          <Link
            href="/#kontakt"
            className="rounded-full border border-linia bg-karta px-7 py-3.5 font-bold text-tekst transition-[background-color,transform] hover:scale-[1.02] hover:bg-linia/50"
          >
            Godziny i kontakt
          </Link>
        </div>
        <ul
          className="anim-fade-up mt-12 flex flex-wrap justify-center gap-2 lg:justify-start"
          style={{ animationDelay: "360ms" }}
        >
          {HERO_CHIPS.map((chip) => (
            <li
              key={chip}
              className="rounded-full border border-linia bg-karta px-4 py-1.5 text-sm font-semibold text-tekst-slaby"
            >
              {chip}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
