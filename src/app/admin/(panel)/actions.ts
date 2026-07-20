"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";

const statusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum([
    "NOWE",
    "W_PRZYGOTOWANIU",
    "W_DOSTAWIE",
    "DO_ODBIORU",
    "ZREALIZOWANE",
    "ANULOWANE",
  ]),
});

export async function updateOrderStatus(
  orderId: string,
  status: string,
): Promise<{ error?: string }> {
  await requireAdmin();

  const parsed = statusSchema.safeParse({ orderId, status });
  if (!parsed.success) return { error: "Nieprawidłowy status." };

  await prisma.order.update({
    where: { id: parsed.data.orderId },
    data: { status: parsed.data.status },
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/zamowienia/${parsed.data.orderId}`);
  return {};
}
