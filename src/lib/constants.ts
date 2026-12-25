/**
 * Strona pokazowa: ukryta przed Google, zamówienia są próbne i zapisują się bez
 * danych osoby. Dla prawdziwego lokalu ustaw `false` i jego adres w SITE_URL.
 */
export const DEMO = true;

// Adres skopiowany z .env.example (localhost) nie może trafić na żywą stronę.
const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
export const SITE_URL =
  envUrl && !envUrl.includes("localhost")
    ? envUrl
    : "https://pizzeria.gowebly.pl";

/** Sos na spód pizzy — w cenie, do wyboru w konfiguratorze. */
export const BASE_SAUCES = ["pomidorowy", "czosnkowy", "chilli"] as const;
export type BaseSauce = (typeof BASE_SAUCES)[number];
export const DEFAULT_BASE_SAUCE: BaseSauce = "pomidorowy";

/** Kaucja zwrotna za opakowanie napoju — osobna linia w koszyku. */
export const DRINK_DEPOSIT_GR = 50;

/** Promocja lokalowa — informacyjnie; rabat NIE jest naliczany online. */
export const SAUCE_PROMO_INFO =
  "Kup 3 sosy w cenie 2 — promocja dostępna na miejscu i przy zamówieniach telefonicznych. Nie dotyczy zamówień online.";

export const RESTAURANT = {
  name: "Pizzeria Barney",
  street: "ul. 22 Stycznia",
  postalCode: "88-300",
  city: "Mogilno",
  paymentsInfo: "Przyjmujemy płatności kartą.",
} as const;

/** Metody płatności dostępne w checkoutcie. */
export const PAYMENT_METHODS = [
  {
    id: "PRZY_ODBIORZE",
    label: "Przy odbiorze",
    desc: "Gotówką lub kartą u kierowcy / na miejscu",
    online: false,
  },
  {
    id: "BLIK",
    label: "BLIK",
    desc: "Zapłać kodem BLIK po złożeniu zamówienia",
    online: true,
  },
  {
    id: "KARTA_ONLINE",
    label: "Karta online",
    desc: "Płatność kartą przez bezpieczną bramkę",
    online: true,
  },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];
export const PAYMENT_METHOD_IDS = PAYMENT_METHODS.map((m) => m.id) as [
  PaymentMethodId,
  ...PaymentMethodId[],
];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodId, string> = {
  PRZY_ODBIORZE: "Przy odbiorze",
  BLIK: "BLIK (online)",
  KARTA_ONLINE: "Karta online",
};
