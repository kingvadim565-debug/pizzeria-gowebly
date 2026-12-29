import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatGr } from "@/lib/format";
import { confirmSimulatedPayment } from "./actions";

export const metadata: Metadata = {
  title: "Płatność online",
  robots: { index: false, follow: false },
};

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ nr: string }>;
}) {
  const { nr } = await params;
  const number = decodeURIComponent(nr);

  const order = await prisma.order.findUnique({ where: { number } });
  if (!order) notFound();

  // Zamówienia opłacane przy odbiorze albo już opłacone → potwierdzenie
  if (order.paymentMethod === "PRZY_ODBIORZE" || order.paidOnline) {
    redirect(`/zamowienie/potwierdzenie/${encodeURIComponent(number)}`);
  }

  const isBlik = order.paymentMethod === "BLIK";

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="rounded-3xl border border-linia bg-karta p-6 shadow-xl shadow-tekst/5 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="font-display text-xl font-bold">
            GoWebly Pizza<span className="text-pomidor">.</span> Pay
          </p>
          <span className="rounded-full bg-ser/25 px-3 py-1 text-xs font-extrabold tracking-wider text-tekst">
            TRYB TESTOWY
          </span>
        </div>

        <hr className="my-5 border-linia" />

        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-tekst-slaby">Zamówienie</dt>
            <dd className="font-bold">{order.number}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-tekst-slaby">Metoda</dt>
            <dd className="font-bold">
              {PAYMENT_METHOD_LABELS[order.paymentMethod]}
            </dd>
          </div>
          <div className="flex justify-between text-base">
            <dt className="font-bold">Do zapłaty</dt>
            <dd className="font-bold text-pomidor">{formatGr(order.totalGr)}</dd>
          </div>
        </dl>

        <div className="mt-6 rounded-2xl bg-tlo px-4 py-4 text-center">
          {isBlik ? (
            <>
              <p className="text-sm font-semibold text-tekst-slaby">
                Otwórz aplikację bankową i potwierdź płatność BLIK
              </p>
              <div className="mt-3 flex justify-center gap-1.5">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className="flex size-8 items-center justify-center rounded-lg border border-linia bg-karta font-mono text-lg font-bold text-tekst-slaby"
                  >
                    •
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm font-semibold text-tekst-slaby">
              Zostaniesz przekierowany do bezpiecznej bramki płatności kartą.
            </p>
          )}
        </div>

        <form action={confirmSimulatedPayment.bind(null, number)} className="mt-6">
          <button
            type="submit"
            className="w-full rounded-full bg-pomidor px-6 py-3.5 font-bold text-white transition-colors hover:bg-pomidor-hover"
          >
            {isBlik ? "Potwierdzam w aplikacji" : "Zapłać kartą"} ·{" "}
            {formatGr(order.totalGr)}
          </button>
        </form>

        <Link
          href={`/zamowienie/potwierdzenie/${encodeURIComponent(number)}`}
          className="mt-3 block text-center text-sm font-semibold text-tekst-slaby hover:text-tekst"
        >
          Zapłacę później / anuluj
        </Link>

        <p className="mt-6 text-center text-xs text-tekst-slaby">
          To symulacja bramki płatniczej na potrzeby wersji demonstracyjnej.
          Nie są pobierane żadne prawdziwe środki ani dane karty. Przed
          uruchomieniem podłącz prawdziwą bramkę (Przelewy24 / PayU).
        </p>
      </div>
    </div>
  );
}
