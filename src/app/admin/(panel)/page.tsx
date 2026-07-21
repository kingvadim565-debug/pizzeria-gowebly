import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { requireAdmin } from "@/lib/admin-guard";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatGr } from "@/lib/format";
import { FULFILLMENT_LABELS, ORDER_STATUS_LABELS } from "@/lib/order-status";
import type { OrderStatus } from "@/generated/prisma/enums";

const STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

function parseDate(value: string | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; od?: string; do?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;

  const status = STATUSES.find((s) => s === params.status);
  const from = parseDate(params.od);
  const toDay = parseDate(params.do);
  const to = toDay ? new Date(toDay.getTime() + 24 * 60 * 60 * 1000) : null;

  const orders = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lt: to } : {}),
            },
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { items: true } } },
  });

  return (
    <>
      <AutoRefresh intervalMs={15000} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">Zamówienia</h1>
        <form method="get" className="flex flex-wrap items-end gap-2">
          <label className="text-sm font-semibold">
            <span className="mb-1 block text-xs text-tekst-slaby">Status</span>
            <select
              name="status"
              defaultValue={status ?? ""}
              className="rounded-full border border-linia bg-karta px-3 py-1.5 font-bold"
            >
              <option value="">Wszystkie</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            <span className="mb-1 block text-xs text-tekst-slaby">Od</span>
            <input
              type="date"
              name="od"
              defaultValue={params.od ?? ""}
              className="rounded-full border border-linia bg-karta px-3 py-1.5"
            />
          </label>
          <label className="text-sm font-semibold">
            <span className="mb-1 block text-xs text-tekst-slaby">Do</span>
            <input
              type="date"
              name="do"
              defaultValue={params.do ?? ""}
              className="rounded-full border border-linia bg-karta px-3 py-1.5"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-tekst px-4 py-2 text-sm font-bold text-tlo transition-colors hover:bg-tekst/80"
          >
            Filtruj
          </button>
          <Link
            href="/admin"
            className="px-2 py-2 text-sm font-semibold text-tekst-slaby hover:text-tekst"
          >
            Wyczyść
          </Link>
        </form>
      </div>

      {orders.length === 0 ? (
        <p className="rounded-3xl border border-linia bg-karta px-6 py-12 text-center font-semibold text-tekst-slaby">
          Brak zamówień dla wybranych filtrów.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-linia bg-karta">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead>
              <tr className="border-b border-linia text-xs tracking-wider text-tekst-slaby uppercase">
                <th className="px-4 py-3 font-bold">Numer</th>
                <th className="px-4 py-3 font-bold">Złożone</th>
                <th className="px-4 py-3 font-bold">Klient</th>
                <th className="px-4 py-3 font-bold">Realizacja</th>
                <th className="px-4 py-3 font-bold">Pozycje</th>
                <th className="px-4 py-3 font-bold">Kwota</th>
                <th className="px-4 py-3 font-bold">Płatność</th>
                <th className="px-4 py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-linia/60 last:border-0 hover:bg-tlo/60"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/zamowienia/${order.id}`}
                      className="font-bold text-pomidor underline-offset-2 hover:underline"
                    >
                      {order.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {order.createdAt.toLocaleString("pl-PL", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-semibold">{order.customerName}</span>
                    <span className="block text-tekst-slaby">{order.phone}</span>
                  </td>
                  <td className="px-4 py-3">
                    {FULFILLMENT_LABELS[order.fulfillment]}
                  </td>
                  <td className="px-4 py-3">{order._count.items}</td>
                  <td className="px-4 py-3 font-bold whitespace-nowrap">
                    {formatGr(order.totalGr)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="block">
                      {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                    </span>
                    {order.paymentMethod !== "PRZY_ODBIORZE" && (
                      <span
                        className={`text-xs font-bold ${order.paidOnline ? "text-bazylia" : "text-pomidor"}`}
                      >
                        {order.paidOnline ? "opłacone" : "nieopłacone"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusSelect orderId={order.id} status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
