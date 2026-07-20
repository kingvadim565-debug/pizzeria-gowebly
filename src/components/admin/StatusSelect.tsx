"use client";

import { useTransition } from "react";
import { updateOrderStatus } from "@/app/admin/(panel)/actions";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

export function StatusSelect({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      aria-label="Status zamówienia"
      value={status}
      disabled={pending}
      onChange={(event) => {
        const next = event.target.value;
        startTransition(() => {
          void updateOrderStatus(orderId, next);
        });
      }}
      className="rounded-full border border-linia bg-karta px-3 py-1.5 text-sm font-bold disabled:opacity-50"
    >
      {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
