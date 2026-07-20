import type { OrderStatus } from "@/generated/prisma/enums";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NOWE: "Nowe",
  W_PRZYGOTOWANIU: "W przygotowaniu",
  W_DOSTAWIE: "W dostawie",
  DO_ODBIORU: "Do odbioru",
  ZREALIZOWANE: "Zrealizowane",
  ANULOWANE: "Anulowane",
};

export const FULFILLMENT_LABELS = {
  ODBIOR: "Odbiór osobisty",
  DOSTAWA: "Dostawa",
} as const;
