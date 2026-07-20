import type { PaymentProvider } from "@/lib/payments/types";

/** Płatność gotówką lub kartą przy odbiorze / dostawie — bez bramki online. */
export const cashOnDelivery: PaymentProvider = {
  id: "przy-odbiorze",
  label: "Gotówka lub karta przy odbiorze",
  async createPayment() {
    return { redirectUrl: null };
  },
};

export const activePaymentProvider = cashOnDelivery;
