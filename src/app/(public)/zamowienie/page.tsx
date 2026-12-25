import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { DEMO } from "@/lib/constants";
import { getSettings, ordersOpen } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Zamówienie online",
};

export default async function CheckoutPage() {
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
        Zamówienie
      </h1>
      <p className="mt-3 mb-10 text-tekst-slaby">
        {DEMO
          ? "To strona pokazowa: zamówienie jest próbne i nikt go nie zrealizuje. Twoich danych nie zapisujemy."
          : "Przyjmujemy płatności kartą — zapłacisz przy odbiorze albo dostawie."}
      </p>
      {ordersOpen(settings) ? (
        <CheckoutForm />
      ) : (
        <div className="rounded-3xl border border-linia bg-karta px-6 py-12 text-center">
          <p className="font-display text-2xl font-bold">
            Zamówienia online są w tej chwili niedostępne.
          </p>
          <p className="mt-3 text-tekst-slaby">
            {settings.isClosed
              ? "Pizzeria jest obecnie zamknięta."
              : "Spróbuj ponownie później."}{" "}
            Zapraszamy do zamówień telefonicznych:{" "}
            <span className="font-bold text-tekst">{settings.phone}</span>
          </p>
        </div>
      )}
    </div>
  );
}
