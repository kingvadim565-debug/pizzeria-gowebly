import Link from "next/link";
import { HeroPizza } from "@/components/home/HeroPizza";
import { RESTAURANT } from "@/lib/constants";
import { pizzaCount } from "@/lib/format";
import type { ExtraDTO, PizzaDTO, SauceDTO } from "@/lib/menu-dto";
import type { SiteSettings } from "@/lib/settings";

export function Hero({
  slices,
  total,
  extras,
  sauces,
  settings,
}: {
  /** osiem pizz w kolejności kawałków ze zdjęcia osemka.webp */
  slices: (PizzaDTO | null)[];
  total: number;
  extras: ExtraDTO[];
  sauces: SauceDTO[];
  settings: SiteSettings;
}) {
  return (
    <section
      aria-labelledby="hero-naglowek"
      className="relative overflow-hidden"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-x-10 gap-y-7 px-4 pt-9 pb-14 sm:px-6 lg:min-h-[min(calc(100svh-4rem),54rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:pt-6 lg:pb-10">
        <div className="text-center lg:text-left">
          <h1
            id="hero-naglowek"
            className="anim-fade-up font-display text-[clamp(3.4rem,15.5vw,6rem)] leading-[0.9] font-bold tracking-[-0.035em] lg:text-[clamp(5rem,7.9vw,7.5rem)]"
          >
            Którą dziś <span className="text-pomidor">kroimy?</span>
          </h1>
          <p
            className="anim-fade-up mx-auto mt-5 max-w-md text-lg leading-relaxed text-tekst-slaby lg:mx-0 lg:mt-8 lg:text-xl"
            style={{ animationDelay: "90ms" }}
          >
            {`${pizzaCount(total)} na grubym i\u00a0cienkim cieście, pierogi z\u00a0pieca i\u00a0dowóz pod drzwi.`}
          </p>
          <div
            className="anim-fade-up mt-9 hidden items-center gap-7 lg:flex"
            style={{ animationDelay: "180ms" }}
          >
            <Link
              href="/#menu"
              className="inline-flex min-h-14 items-center rounded-full bg-pomidor px-8 text-lg font-bold text-white transition-[background-color,transform] duration-200 hover:bg-pomidor-hover active:scale-[0.98]"
            >
              Zamów online
            </Link>
            <Link
              href="/#kontakt"
              className="inline-flex min-h-11 items-center font-bold underline decoration-brzeg decoration-2 underline-offset-8 transition-colors hover:text-pomidor hover:decoration-pomidor"
            >
              Godziny i dojazd
            </Link>
          </div>
          <p
            className="anim-fade-up mt-12 hidden text-sm font-semibold text-tekst-slaby lg:block"
            style={{ animationDelay: "270ms" }}
          >
            <span className="whitespace-pre-line">{settings.hours}</span>
            <span aria-hidden="true" className="mx-3 text-brzeg">
              ·
            </span>
            {RESTAURANT.street}, {RESTAURANT.city}
          </p>
        </div>

        <HeroPizza slices={slices} extras={extras} sauces={sauces} />
      </div>
    </section>
  );
}
