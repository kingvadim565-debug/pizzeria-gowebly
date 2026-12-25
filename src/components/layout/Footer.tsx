import Link from "next/link";
import { DEMO, RESTAURANT } from "@/lib/constants";
import type { SiteSettings } from "@/lib/settings";

const MAP_EMBED_SRC =
  "https://www.google.com/maps?q=22%20Stycznia%2C%2088-300%20Mogilno&hl=pl&output=embed";
const MAP_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=22+Stycznia,+88-300+Mogilno";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer
      id="kontakt"
      aria-labelledby="kontakt-naglowek"
      className="bg-karta"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-16 lg:py-24">
        <div>
          <h2
            id="kontakt-naglowek"
            className="font-display text-5xl leading-none font-bold tracking-[-0.03em] sm:text-7xl"
          >
            Kontakt
          </h2>
          <address className="mt-8 text-lg leading-relaxed not-italic lg:mt-12 lg:text-xl">
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              className="font-display inline-flex min-h-11 items-center text-3xl font-bold tracking-tight text-pomidor transition-colors duration-200 hover:text-pomidor-hover"
            >
              {settings.phone}
            </a>
            <p className="mt-4">
              {RESTAURANT.street}, {RESTAURANT.postalCode} {RESTAURANT.city}
            </p>
            <p className="whitespace-pre-line">{settings.hours}</p>
            <p className="text-tekst-slaby">{RESTAURANT.paymentsInfo}</p>
          </address>
          <a
            href={MAP_DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center font-bold underline decoration-brzeg decoration-2 underline-offset-8 transition-colors duration-200 hover:text-pomidor hover:decoration-pomidor"
          >
            Wyznacz trasę
          </a>
        </div>

        <div className="overflow-hidden rounded-3xl bg-linia">
          <iframe
            src={MAP_EMBED_SRC}
            title={`Mapa dojazdu — ${RESTAURANT.name}, ${RESTAURANT.street}, ${RESTAURANT.city}`}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-80 w-full border-0 saturate-[0.7] sepia-[0.22] lg:h-full lg:min-h-96"
          />
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 px-4 pb-6 text-sm text-tekst-slaby sm:px-6">
        <p className="py-3">
          © {new Date().getFullYear()} {RESTAURANT.name}, {RESTAURANT.city}
        </p>
        {DEMO && (
          <p>
            Strona pokazowa, projekt:{" "}
            <a
              href="https://www.gowebly.pl/"
              className="inline-flex min-h-11 items-center font-semibold hover:text-tekst"
            >
              GoWebly
            </a>
          </p>
        )}
        <Link
          href="/polityka-prywatnosci"
          className="inline-flex min-h-11 items-center font-semibold hover:text-tekst"
        >
          Polityka prywatności
        </Link>
      </div>
    </footer>
  );
}
