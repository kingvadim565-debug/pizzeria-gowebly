"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

/**
 * Potwierdzenie płatności w SYMULOWANEJ bramce (tryb testowy).
 * W wersji produkcyjnej ten krok zastępuje webhook prawdziwej bramki
 * (Przelewy24 / PayU / Stripe) — patrz README, sekcja „Płatności”.
 */
export async function confirmSimulatedPayment(
  orderNumber: string,
): Promise<void> {
  const order = await prisma.order.findUnique({
    where: { number: orderNumber },
  });

  // Idempotentnie: jeśli już opłacone albo metoda offline — po prostu przejdź dalej
  if (order && !order.paidOnline && order.paymentMethod !== "PRZY_ODBIORZE") {
    await prisma.order.update({
      where: { id: order.id },
      data: { paidOnline: true, paidAt: new Date() },
    });
    revalidatePath("/admin");
    revalidatePath(`/admin/zamowienia/${order.id}`);
  }

  redirect(`/zamowienie/potwierdzenie/${encodeURIComponent(orderNumber)}`);
}
