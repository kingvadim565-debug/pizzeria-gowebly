import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DEMO, PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatGr } from "@/lib/format";
import { FULFILLMENT_LABELS, ORDER_STATUS_LABELS } from "@/lib/order-status";

export const metadata: Metadata = {
  title: "Potwierdzenie zamówienia",
};

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ nr: string }>;
}) {
  const { nr } = await params;
  const number = decodeURIComponent(nr);

  const order = await prisma.order.findUnique({
    where: { number },
    include: { items: true },
  });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 sm:py-24">
      <div
        aria-hidden="true"
        className="mx-auto flex size-16 items-center justify-center rounded-full bg-bazylia/15 text-3xl"
      >
        🍕
      </div>
      <h1 className="font-display mt-6 text-4xl font-bold tracking-tight">
        Dziękujemy za zamówienie!
      </h1>
      <p className="mt-3 text-tekst-slaby">
        Twoje zamówienie ma numer{" "}
        <span className="font-bold whitespace-nowrap text-tekst">
          {order.number}
        </span>
        .{" "}
        {DEMO
          ? "Jest próbne, więc nikt go nie zrealizuje."
          : "Zadzwonimy, jeśli będziemy mieli pytania."}
      </p>

      <div className="mt-10 rounded-3xl border border-linia bg-karta p-6 text-left">
        <dl className="grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-bold tracking-wider text-tekst-slaby uppercase">
              Status
            </dt>
            <dd className="mt-1 font-bold">
              {ORDER_STATUS_LABELS[order.status]}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wider text-tekst-slaby uppercase">
              Realizacja
            </dt>
            <dd className="mt-1 font-bold">
              {FULFILLMENT_LABELS[order.fulfillment]}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold tracking-wider text-tekst-slaby uppercase">
              {order.paidOnline ? "Zapłacono" : "Do zapłaty"}
            </dt>
            <dd className="mt-1 font-bold">
              {formatGr(order.totalGr)}
              {order.paidOnline && (
                <span className="ml-2 rounded-full bg-bazylia/15 px-2 py-0.5 text-xs font-extrabold text-bazylia">
                  OPŁACONE
                </span>
              )}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-sm">
          <span className="font-bold">Płatność:</span>{" "}
          {PAYMENT_METHOD_LABELS[order.paymentMethod]}
        </p>
        <ul className="mt-6 space-y-2 border-t border-linia pt-4 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span className="font-semibold">
                {item.qty} × {item.name}
                {item.variantLabel && (
                  <span className="font-normal text-tekst-slaby">
                    {" "}
                    · {item.variantLabel}
                  </span>
                )}
              </span>
              <span className="font-bold whitespace-nowrap">
                {formatGr(item.lineTotalGr + item.depositGr * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-tekst-slaby">
          {order.paymentMethod === "PRZY_ODBIORZE"
            ? "Płatność przy odbiorze — gotówką lub kartą. "
            : ""}
          Kwota zawiera kaucję zwrotną za opakowania napojów.
        </p>
      </div>

      {!order.paidOnline && order.paymentMethod !== "PRZY_ODBIORZE" && (
        <Link
          href={`/zamowienie/platnosc/${encodeURIComponent(order.number)}`}
          className="mt-8 inline-block rounded-full bg-pomidor px-7 py-3 font-bold text-white transition-colors hover:bg-pomidor-hover"
        >
          Dokończ płatność online
        </Link>
      )}

      <Link
        href="/"
        className="mt-10 block text-sm font-semibold text-tekst-slaby hover:text-tekst"
      >
        Wróć na stronę główną
      </Link>
    </div>
  );
}
