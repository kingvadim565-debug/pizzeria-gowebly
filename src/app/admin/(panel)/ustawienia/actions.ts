"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import { checkbox, settingsSchema } from "@/lib/validation/admin";

export async function saveSettings(formData: FormData): Promise<void> {
  await requireAdmin();

  const parsed = settingsSchema.safeParse({
    phone: formData.get("phone"),
    hours: formData.get("hours"),
    homeMessage: formData.get("homeMessage") ?? "",
    onlineOrdersEnabled: checkbox(formData.get("onlineOrdersEnabled")),
    isClosed: checkbox(formData.get("isClosed")),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Nieprawidłowe dane.");
  }

  await prisma.settings.upsert({
    where: { id: 1 },
    update: parsed.data,
    create: { id: 1, ...parsed.data },
  });

  // odśwież stronę główną, stopkę i checkout
  revalidatePath("/", "layout");
  revalidatePath("/admin/ustawienia");
}
