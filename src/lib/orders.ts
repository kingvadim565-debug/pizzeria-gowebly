import { prisma } from "@/lib/db";
import { priceOrder } from "@/lib/pricing";
import type { OrderInput } from "@/lib/validation/order";
import { Prisma } from "@/generated/prisma/client";

function todayNumberPrefix(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `B-${y}${m}${d}`;
}

async function nextOrderNumber(now: Date): Promise<string> {
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayCount = await prisma.order.count({
    where: { createdAt: { gte: startOfDay } },
  });
  return `${todayNumberPrefix(now)}-${String(todayCount + 1).padStart(3, "0")}`;
}

/** Tworzy zamówienie z wyceną liczoną na serwerze. Zwraca rekord zamówienia. */
export async function createOrder(input: OrderInput) {
  const pricing = await priceOrder(input.lines);

  // Numer nadawany z licznika dziennego; przy kolizji (równoległe zamówienia)
  // ponawiamy — unikalność gwarantuje constraint w bazie.
  for (let attempt = 0; attempt < 5; attempt++) {
    const number = await nextOrderNumber(new Date());
    try {
      return await prisma.order.create({
        data: {
          number,
          fulfillment: input.fulfillment,
          street: input.address?.street ?? null,
          houseNo: input.address?.houseNo ?? null,
          city: input.address?.city ?? null,
          customerName: input.customer.name,
          phone: input.customer.phone,
          email: input.customer.email ?? null,
          notes: input.notes ?? null,
          paymentMethod: input.paymentMethod,
          itemsGr: pricing.itemsGr,
          depositGr: pricing.depositGr,
          totalGr: pricing.totalGr,
          items: {
            create: pricing.lines.map((line) => ({
              kind: line.kind,
              name: line.name,
              variantLabel: line.variantLabel,
              baseSauce: line.baseSauce,
              cutlery: line.cutlery,
              unitPriceGr: line.unitPriceGr,
              qty: line.qty,
              depositGr: line.depositGr,
              lineTotalGr: line.lineTotalGr,
              extras: {
                create: line.extras.map((extra) => ({
                  label: extra.label,
                  priceGr: extra.priceGr,
                  qty: extra.qty,
                })),
              },
            })),
          },
        },
      });
    } catch (error) {
      const isUniqueViolation =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";
      if (!isUniqueViolation) throw error;
    }
  }

  throw new Error("Nie udało się nadać numeru zamówienia.");
}
