# GoWebly Pizza (strona pokazowa)

Produkcyjna strona pizzerii: minimalistyczny landing z animowanym menu
(naprzemienny „zygzak”), koszykiem i zamówieniami online oraz bezpiecznym
panelem administracyjnym.

## Stack

- **Next.js 16** (App Router, Turbopack) + **TypeScript** (strict)
- **Tailwind CSS 4** — tokeny designu jako zmienne CSS (`src/app/globals.css`)
- **Motion** (`motion/react`) — animacje sekcji menu
- **Prisma 7** + **SQLite** w dev (adapter `better-sqlite3`); produkcja:
  **PostgreSQL** (adapter `pg` — wybierany automatycznie po `DATABASE_URL`)
- **Zod 4** — walidacja wejść (wspólne schematy klient + serwer)
- **Zustand** + `localStorage` — stan koszyka
- **@node-rs/argon2** — hasła administratora (argon2id) + własne sesje
  (cookie HTTP-only, w bazie tylko SHA-256 tokenu)
- **Playwright** — testy e2e

## Uruchomienie (dev)

```bash
npm install
cp .env.example .env        # uzupełnij ADMIN_EMAIL i ADMIN_PASSWORD (min. 12 znaków)
npx prisma migrate dev      # tworzy bazę SQLite
npm run db:seed             # pełne menu + ustawienia + konto administratora
npm run dev                 # http://localhost:3000
```

Panel administracyjny: `http://localhost:3000/admin` (dane z `.env`;
e-mail wpisuj małymi literami).

## Skrypty

| Skrypt                | Opis                                                |
| --------------------- | --------------------------------------------------- |
| `npm run dev`         | serwer deweloperski                                 |
| `npm run build`       | build produkcyjny                                   |
| `npm run start`       | serwer produkcyjny                                  |
| `npm run db:migrate`  | migracje Prisma                                     |
| `npm run db:seed`     | seed menu/ustawień/admina (idempotentny)            |
| `npm run db:studio`   | Prisma Studio                                       |
| `npm run test:e2e`    | testy Playwright (podnosi dev server, jeśli trzeba) |
| `npm run lint`        | ESLint                                              |
| `node scripts/build-images.mjs <katalog>` | konwersja zdjęć JPG → WebP 1200×900 |

## Struktura

- `/` — hero → animowane menu pizz → dodatki i sosy → pierogi → przystawki
  → napoje → „Zamów online” → kontakt + mapa Google (stopka)
- `/zamowienie` — checkout (odbiór/dostawa, walidacja polskiego telefonu,
  zgoda RODO, honeypot)
- `/zamowienie/potwierdzenie/[nr]` — potwierdzenie (bez danych osobowych)
- `/polityka-prywatnosci` — RODO
- `/admin` — panel: zamówienia (polling 15 s, filtry, statusy), CRUD menu,
  dodatki/sosy, ustawienia (telefon, godziny, baner, włączanie zamówień)
- `POST /api/orders` — przyjmowanie zamówień

## Bezpieczeństwo (zrealizowana checklista)

- walidacja Zod wszystkich wejść (formularze, API, akcje panelu),
- **ceny i sumy liczone wyłącznie na serwerze** (`src/lib/pricing.ts`)
  na podstawie danych z bazy — ceny z klienta są ignorowane,
- Prisma z parametryzacją, zero surowego SQL,
- brak `dangerouslySetInnerHTML` poza jednym udokumentowanym wyjątkiem:
  JSON-LD (`RestaurantJsonLd`) z eskejpowaniem `<` — wzorzec z dokumentacji
  Next.js; treści z panelu renderowane wyłącznie jako tekst,
- mutacje: Server Actions (wbudowana ochrona origin Next.js) + weryfikacja
  same-origin w `POST /api/orders`; sesje `SameSite=Lax`,
- nagłówki: CSP (frame-src tylko dla mapy Google, `frame-ancestors 'none'`),
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
  HSTS na produkcji (`next.config.ts`),
- sekrety tylko w `.env` (w `.gitignore`); dołączono `.env.example`,
- rate limiting: logowanie (10/15 min + narastające opóźnienie po nieudanych
  próbach) i zamówienia (5/10 min per IP) + honeypot z pozornym sukcesem,
- ochrona `/admin/**` i `/api/admin/**` w `src/proxy.ts` **oraz**
  `requireAdmin()` w każdej stronie i akcji (defense in depth),
- rotacja identyfikatora sesji przy logowaniu, wygasanie po 8 h, atrapa
  hasha argon2 wyrównuje czas odpowiedzi przy nieistniejącym koncie,
- minimalizacja danych: potwierdzenie zamówienia nie ujawnia danych
  osobowych, logi bez danych klientów,
- `npm audit`: **0 podatności krytycznych/wysokich**; 5 umiarkowanych
  wyłącznie w narzędziach deweloperskich (CLI Prismy — `@hono/node-server`,
  oraz `postcss` wewnątrz builda Next) — bez wpływu na działającą aplikację;
  do wyzerowania po aktualizacjach upstream.

## Deployment

### Vercel

1. Utwórz bazę PostgreSQL (np. Neon/Vercel Postgres).
2. W `prisma/schema.prisma` zmień `provider = "sqlite"` na `"postgresql"`,
   wygeneruj migracje od nowa na czystej bazie
   (`npx prisma migrate dev --name init`) i zacommituj.
3. Zmienne środowiskowe: `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
   `NEXT_PUBLIC_SITE_URL` (publiczny adres strony).
4. Po pierwszym deployu uruchom
   `npx prisma migrate deploy && npx prisma db seed`.

### VPS (Node)

```bash
npm ci && npx prisma migrate deploy && npm run db:seed && npm run build
npm run start   # za reverse proxy (Caddy/Nginx) z TLS
```

Uwaga: wbudowany rate limiting jest in-memory — działa poprawnie dla
pojedynczej instancji. Przy skalowaniu poziomym podmień implementację w
`src/lib/rate-limit.ts` na Redis/Upstash (interfejs pozostaje ten sam).

## Założenia przyjęte samodzielnie

- **Własne sesje zamiast Auth.js** — mniej zależności, pełna kontrola nad
  rotacją i wygasaniem; jeden administrator, brak rejestracji.
- **Ceny w groszach** (`Int`) — zero błędów zmiennoprzecinkowych;
  formatowanie `Intl.NumberFormat("pl-PL")` → `25,00 zł`.
- **Kaucja 0,50 zł** doliczana do każdego napoju jako osobna, widoczna linia
  (koszyk, checkout, panel).
- **Promocja „3 sosy w cenie 2”** jest wyłącznie informacją przy sosach —
  rabat nie jest naliczany online (zgodnie ze specyfikacją).
- **Metody płatności**: przy odbiorze (gotówka/karta), BLIK, karta online.
  BLIK i karta online działają na **symulowanej bramce** (`SimulatedGateway`
  w `src/lib/payments/`) — po złożeniu zamówienia klient trafia na ekran
  `/zamowienie/platnosc/[nr]` oznaczony „TRYB TESTOWY”; potwierdzenie oznacza
  zamówienie jako opłacone. **Nie są pobierane żadne prawdziwe środki ani
  dane karty.** Aby uruchomić realne płatności: w `getPaymentProvider`
  (`src/lib/payments/index.ts`) wywołaj API bramki (Przelewy24 / PayU /
  Stripe) i zwróć jej `redirectUrl`, a status potwierdzaj webhookiem
  zamiast akcji `confirmSimulatedPayment`.
- Pozycje usunięte lub ukryte w menu nie psują historii — zamówienia
  przechowują **snapshoty** nazw i cen.
- Brak wysyłki e-mail/SMS w MVP — pizzeria widzi zamówienia w panelu
  (odświeżanie co 15 s).
- Edycja pozycji menu wymienia warianty cen, więc pozycje trzymane w
  koszykach klientów sprzed edycji zostaną odrzucone przy składaniu
  zamówienia z czytelnym komunikatem.
- W cenniku źródłowym „Duża” przy dodatkach raz występowała jako 34 cm —
  potraktowano to jako literówkę; wszędzie obowiązuje 35 cm.

## Zdjęcia

Zdjęcia pizz pochodzą z [Pexels](https://www.pexels.com/license/) (licencja
bez wymaganej atrybucji), dobrane tematycznie do składników i skonwertowane
do WebP 1200×900 (`scripts/build-images.mjs`). **Docelowo podmień je na
fotografie własnych wypieków**: wrzuć pliki JPG nazwane slugiem pizzy
(np. `margherita.jpg`) do dowolnego katalogu i uruchom
`node scripts/build-images.mjs <katalog>` — wynik trafi do
`public/images/pizze/`. Mapowanie slugów: `scripts/pizza-images.json`.

## Do uzupełnienia przez właściciela

- `DEMO = false` w `src/lib/constants.ts` — wyłącza tryb pokazowy (ukrycie przed
  Google, zamówienia próbne bez danych osób) — i `SITE_URL` z adresem lokalu
- telefon i godziny otwarcia: panel → Ustawienia
- polityka prywatności z danymi firmy (`src/app/(public)/polityka-prywatnosci/page.tsx`;
  wersja dla działającego lokalu jest w historii gita)
- opcjonalnie numer budynku przy ul. 22 Stycznia (`src/lib/constants.ts`)
- `NEXT_PUBLIC_SITE_URL` w `.env` przy wdrożeniu (metadane, sitemap)
- zdjęcia własnych wypieków (sekcja „Zdjęcia” powyżej)
