import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { requireAdmin } from "@/lib/admin-guard";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatGr } from "@/lib/format";
import { FULFILLMENT_LABELS } from "@/lib/order-status";

export default async function AdminOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { extras: true } } },
  });
  if (!order) notFound();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="text-sm font-semibold text-tekst-slaby hover:text-tekst"
          >
            ← Wróć do listy
          </Link>
          <h1 className="font-display mt-1 text-3xl font-bold">
            Zamówienie {order.number}
          </h1>
          <p className="mt-1 text-sm text-tekst-slaby">
            złożone{" "}
            {order.createdAt.toLocaleString("pl-PL", {
              dateStyle: "full",
              timeStyle: "short",
            })}
          </p>
        </div>
        <StatusSelect orderId={order.id} status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="rounded-3xl border border-linia bg-karta p-6">
          <h2 className="font-display text-xl font-bold">Pozycje</h2>
          <ul className="mt-4 divide-y divide-linia/60">
            {order.items.map((item) => (
              <li key={item.id} className="py-3">
                <div className="flex justify-between gap-3">
                  <span className="font-bold">
                    {item.qty} × {item.name}
                    {item.variantLabel && (
                      <span className="font-semibold text-tekst-slaby">
                        {" "}
                        · {item.variantLabel}
                      </span>
                    )}
                  </span>
                  <span className="font-bold whitespace-nowrap">
                    {formatGr(item.lineTotalGr)}
                  </span>
                </div>
                <ul className="mt-1 space-y-0.5 text-sm text-tekst-slaby">
                  {item.baseSauce && <li>sos na spód: {item.baseSauce}</li>}
                  {item.extras.map((extra) => (
                    <li key={extra.id}>
                      {extra.label} ×{extra.qty} (+
                      {formatGr(extra.priceGr * extra.qty)})
                    </li>
                  ))}
                  {item.cutlery && <li>ze sztućcami i naczyniami</li>}
                  {item.depositGr > 0 && (
                    <li>
                      kaucja {item.qty} × {formatGr(item.depositGr)}
                    </li>
                  )}
                </ul>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 border-t border-linia pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-tekst-slaby">Pozycje</dt>
              <dd className="font-semibold">{formatGr(order.itemsGr)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-tekst-slaby">Kaucja</dt>
              <dd className="font-semibold">{formatGr(order.depositGr)}</dd>
            </div>
            <div className="flex justify-between text-base">
              <dt className="font-bold">Razem</dt>
              <dd className="font-bold">{formatGr(order.totalGr)}</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-linia bg-karta p-6">
            <h2 className="font-display text-xl font-bold">Klient</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-xs font-bold tracking-wider text-tekst-slaby uppercase">
                  Imię
                </dt>
                <dd className="font-semibold">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold tracking-wider text-tekst-slaby uppercase">
                  Telefon
                </dt>
                <dd className="font-semibold">
                  <a href={`tel:${order.phone}`} className="hover:text-pomidor">
                    {order.phone}
                  </a>
                </dd>
              </div>
              {order.email && (
                <div>
                  <dt className="text-xs font-bold tracking-wider text-tekst-slaby uppercase">
                    E-mail
                  </dt>
                  <dd className="font-semibold">{order.email}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-3xl border border-linia bg-karta p-6">
            <h2 className="font-display text-xl font-bold">Realizacja</h2>
            <p className="mt-3 font-semibold">
              {FULFILLMENT_LABELS[order.fulfillment]}
            </p>
            {order.fulfillment === "DOSTAWA" && (
              <p className="mt-1 text-sm">
                {order.street} {order.houseNo}
                <br />
                {order.city}
              </p>
            )}
            {order.notes && (
              <>
                <h3 className="mt-4 text-xs font-bold tracking-wider text-tekst-slaby uppercase">
                  Uwagi klienta
                </h3>
                <p className="mt-1 text-sm">{order.notes}</p>
              </>
            )}
          </div>

          <div className="rounded-3xl border border-linia bg-karta p-6">
            <h2 className="font-display text-xl font-bold">Płatność</h2>
            <p className="mt-3 font-semibold">
              {PAYMENT_METHOD_LABELS[order.paymentMethod]}
            </p>
            <p className="mt-2">
              {order.paidOnline ? (
                <span className="rounded-full bg-bazylia/15 px-3 py-1 text-sm font-bold text-bazylia">
                  Opłacone online
                  {order.paidAt &&
                    ` · ${order.paidAt.toLocaleString("pl-PL", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}`}
                </span>
              ) : order.paymentMethod === "PRZY_ODBIORZE" ? (
                <span className="rounded-full bg-linia px-3 py-1 text-sm font-bold text-tekst-slaby">
                  Do zapłaty przy odbiorze
                </span>
              ) : (
                <span className="rounded-full bg-pomidor/15 px-3 py-1 text-sm font-bold text-pomidor">
                  Oczekuje na płatność online
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
