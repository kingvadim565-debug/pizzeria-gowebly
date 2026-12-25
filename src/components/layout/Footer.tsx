import Link from "next/link";
import { DEMO, RESTAURANT } from "@/lib/constants";
import type { SiteSettings } from "@/lib/settings";

const MAP_EMBED_SRC =
  "https://www.google.com/maps?q=22%20Stycznia%2C%2088-300%20Mogilno&output=embed";
const MAP_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=22+Stycznia,+88-300+Mogilno";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer
      id="kontakt"
      aria-labelledby="kontakt-naglowek"
      className="border-t border-linia/70 bg-karta"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2
            id="kontakt-naglowek"
            className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Kontakt
          </h2>
          <dl className="mt-6 space-y-4 text-tekst">
            <div>
              <dt className="text-sm font-bold tracking-wider text-tekst-slaby uppercase">
                Adres
              </dt>
              <dd className="mt-1 font-semibold">
                {RESTAURANT.name}
                <br />
                {RESTAURANT.street}, {RESTAURANT.postalCode} {RESTAURANT.city}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-bold tracking-wider text-tekst-slaby uppercase">
                Telefon
              </dt>
              <dd className="mt-1 font-semibold">
                <a
                  href={`tel:${settings.phone.replace(/\s/g, "")}`}
                  className="hover:text-pomidor"
                >
                  {settings.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-bold tracking-wider text-tekst-slaby uppercase">
                Godziny otwarcia
              </dt>
              <dd className="mt-1 font-semibold whitespace-pre-line">
                {settings.hours}
              </dd>
            </div>
          </dl>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-bazylia/10 px-4 py-2 text-sm font-bold text-bazylia">
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
            {RESTAURANT.paymentsInfo}
          </p>
          <p className="mt-8">
            <a
              href={MAP_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-pomidor underline-offset-4 hover:underline"
            >
              Wyznacz trasę w Google Maps →
            </a>
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-linia">
          <iframe
            src={MAP_EMBED_SRC}
            title={`Mapa dojazdu — ${RESTAURANT.name}, ${RESTAURANT.street}, ${RESTAURANT.city}`}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full min-h-80 w-full border-0"
          />
        </div>
      </div>

      <div className="border-t border-linia/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-tekst-slaby sm:px-6">
          <p>
            © {new Date().getFullYear()} {RESTAURANT.name}, {RESTAURANT.city}
          </p>
          {DEMO && (
            <p>
              Strona pokazowa, projekt:{" "}
              <a
                href="https://www.gowebly.pl/"
                className="font-semibold hover:text-tekst"
              >
                GoWebly
              </a>
            </p>
          )}
          <Link
            href="/polityka-prywatnosci"
            className="font-semibold hover:text-tekst"
          >
            Polityka prywatności
          </Link>
        </div>
      </div>
    </footer>
  );
}
