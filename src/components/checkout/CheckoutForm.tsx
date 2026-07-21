"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  lineDepositGr,
  lineTotalGr,
  useCartStore,
} from "@/lib/cart/store";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/lib/constants";
import { formatGr } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { orderInputSchema, type OrderInput } from "@/lib/validation/order";

const inputClass =
  "w-full rounded-2xl border border-linia bg-karta px-4 py-3 font-semibold placeholder:font-normal placeholder:text-tekst-slaby/70 focus:border-pomidor";
const labelClass = "mb-1.5 block text-sm font-bold";

export function CheckoutForm() {
  const router = useRouter();
  const lines = useCartStore((s) => s.lines);
  const clear = useCartStore((s) => s.clear);

  const [fulfillment, setFulfillment] = useState<"ODBIOR" | "DOSTAWA">("ODBIOR");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodId>("PRZY_ODBIORZE");
  const [street, setStreet] = useState("");
  const [houseNo, setHouseNo] = useState("");
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [rodo, setRodo] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Koszyk z localStorage — renderuj dopiero po hydracji
  const mounted = useHydrated();

  if (!mounted) return null;

  if (lines.length === 0) {
    return (
      <div className="rounded-3xl border border-linia bg-karta px-6 py-12 text-center">
        <p className="text-lg font-semibold text-tekst-slaby">
          Twój koszyk jest pusty — wybierz coś z menu.
        </p>
        <Link
          href="/#menu"
          className="mt-6 inline-block rounded-full bg-pomidor px-7 py-3 font-bold text-white transition-colors hover:bg-pomidor-hover"
        >
          Przejdź do menu
        </Link>
      </div>
    );
  }

  const itemsGr = lines.reduce((sum, line) => sum + lineTotalGr(line), 0);
  const depositGr = lines.reduce((sum, line) => sum + lineDepositGr(line), 0);
  const totalGr = itemsGr + depositGr;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const payload = {
      fulfillment,
      paymentMethod,
      address:
        fulfillment === "DOSTAWA" ? { street, houseNo, city } : undefined,
      customer: { name, phone, email },
      notes: notes || undefined,
      rodo: rodo as true,
      website,
      lines: lines.map((line) => ({
        variantId: line.variantId,
        qty: line.qty,
        baseSauce:
          line.kind === "pizza"
            ? (line.baseSauce as OrderInput["lines"][number]["baseSauce"])
            : undefined,
        extraIds: line.extras.map((e) => e.id),
        sauces: line.sauces.map((s) => ({ sauceId: s.id, qty: s.qty })),
        cutlery: line.cutlery,
      })),
    };

    const parsed = orderInputSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Sprawdź dane formularza.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json()) as {
        number?: string;
        redirectUrl?: string | null;
        error?: string;
      };
      if (!response.ok || !data.number) {
        setError(data.error ?? "Nie udało się złożyć zamówienia.");
        return;
      }
      clear();
      // Płatność online → bramka; przy odbiorze → od razu potwierdzenie
      router.push(
        data.redirectUrl ??
          `/zamowienie/potwierdzenie/${encodeURIComponent(data.number)}`,
      );
    } catch {
      setError("Błąd połączenia. Sprawdź internet i spróbuj ponownie.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]"
      noValidate
    >
      <div className="space-y-8">
        <fieldset>
          <legend className="font-display mb-4 text-xl font-bold">
            Sposób realizacji
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                ["ODBIOR", "Odbiór osobisty", "ul. 22 Stycznia, Mogilno"],
                ["DOSTAWA", "Dostawa", "dowóz pod wskazany adres"],
              ] as const
            ).map(([value, title, desc]) => (
              <label
                key={value}
                className={`cursor-pointer rounded-2xl border px-4 py-3 transition-colors ${
                  fulfillment === value
                    ? "border-pomidor bg-pomidor/5"
                    : "border-linia bg-karta hover:border-brzeg"
                }`}
              >
                <input
                  type="radio"
                  name="realizacja"
                  checked={fulfillment === value}
                  onChange={() => setFulfillment(value)}
                  className="sr-only"
                />
                <span className="block font-bold">{title}</span>
                <span className="block text-sm text-tekst-slaby">{desc}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display mb-4 text-xl font-bold">
            Metoda płatności
          </legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {PAYMENT_METHODS.map((method) => (
              <label
                key={method.id}
                className={`cursor-pointer rounded-2xl border px-4 py-3 transition-colors ${
                  paymentMethod === method.id
                    ? "border-pomidor bg-pomidor/5"
                    : "border-linia bg-karta hover:border-brzeg"
                }`}
              >
                <input
                  type="radio"
                  name="platnosc"
                  checked={paymentMethod === method.id}
                  onChange={() => setPaymentMethod(method.id)}
                  className="sr-only"
                />
                <span className="block font-bold">{method.label}</span>
                <span className="mt-0.5 block text-xs text-tekst-slaby">
                  {method.desc}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {fulfillment === "DOSTAWA" && (
          <fieldset>
            <legend className="font-display mb-4 text-xl font-bold">
              Adres dostawy
            </legend>
            <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
              <div>
                <label htmlFor="ulica" className={labelClass}>
                  Ulica
                </label>
                <input
                  id="ulica"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  autoComplete="street-address"
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="nr-domu" className={labelClass}>
                  Nr domu
                </label>
                <input
                  id="nr-domu"
                  value={houseNo}
                  onChange={(e) => setHouseNo(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="miejscowosc" className={labelClass}>
                Miejscowość
              </label>
              <input
                id="miejscowosc"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                autoComplete="address-level2"
                required
                className={inputClass}
              />
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="font-display mb-4 text-xl font-bold">
            Dane kontaktowe
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="imie" className={labelClass}>
                Imię
              </label>
              <input
                id="imie"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="given-name"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="telefon" className={labelClass}>
                Telefon
              </label>
              <input
                id="telefon"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                placeholder="np. 600 700 800"
                required
                className={inputClass}
              />
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="email" className={labelClass}>
              E-mail <span className="font-normal text-tekst-slaby">(opcjonalnie)</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className={inputClass}
            />
          </div>
          <div className="mt-4">
            <label htmlFor="uwagi" className={labelClass}>
              Uwagi do zamówienia{" "}
              <span className="font-normal text-tekst-slaby">(opcjonalnie)</span>
            </label>
            <textarea
              id="uwagi"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={500}
              className={inputClass}
            />
          </div>
          {/* Honeypot — pole niewidoczne dla ludzi */}
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <label htmlFor="website">Strona WWW</label>
            <input
              id="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-linia bg-karta px-4 py-3">
          <input
            type="checkbox"
            checked={rodo}
            onChange={(e) => setRodo(e.target.checked)}
            required
            className="mt-1 size-4 accent-pomidor"
          />
          <span className="text-sm">
            Wyrażam zgodę na przetwarzanie moich danych osobowych w celu
            realizacji zamówienia, zgodnie z{" "}
            <Link
              href="/polityka-prywatnosci"
              target="_blank"
              className="font-bold text-pomidor underline-offset-2 hover:underline"
            >
              polityką prywatności
            </Link>
            . <span aria-hidden="true">*</span>
          </span>
        </label>
      </div>

      <aside className="rounded-3xl border border-linia bg-karta p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-xl font-bold">Twoje zamówienie</h2>
        <ul className="mt-4 space-y-3 border-b border-linia pb-4">
          {lines.map((line) => (
            <li key={line.lineId} className="flex justify-between gap-3 text-sm">
              <span>
                <span className="font-semibold">
                  {line.qty} × {line.name}
                </span>
                {line.variantLabel && (
                  <span className="block text-tekst-slaby">
                    {line.variantLabel}
                  </span>
                )}
              </span>
              <span className="font-bold whitespace-nowrap">
                {formatGr(lineTotalGr(line))}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-tekst-slaby">Pozycje</dt>
            <dd className="font-semibold">{formatGr(itemsGr)}</dd>
          </div>
          {depositGr > 0 && (
            <div className="flex justify-between">
              <dt className="text-tekst-slaby">Kaucja zwrotna za opakowania</dt>
              <dd className="font-semibold">{formatGr(depositGr)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-linia pt-2 text-base">
            <dt className="font-bold">Razem</dt>
            <dd className="font-bold">{formatGr(totalGr)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-tekst-slaby">
          {paymentMethod === "PRZY_ODBIORZE"
            ? "Płatność przy odbiorze lub dostawie — gotówką albo kartą."
            : "Po złożeniu zamówienia przejdziesz do płatności online."}
        </p>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-pomidor/10 px-4 py-3 text-sm font-semibold text-pomidor"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="mt-4 w-full rounded-full bg-pomidor px-6 py-3.5 font-bold text-white transition-colors hover:bg-pomidor-hover disabled:opacity-50"
        >
          {submitting
            ? "Wysyłanie…"
            : paymentMethod === "PRZY_ODBIORZE"
              ? "Zamawiam i płacę przy odbiorze"
              : `Zamawiam i płacę online · ${formatGr(totalGr)}`}
        </button>
      </aside>
    </form>
  );
}
