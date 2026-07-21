import type { PaymentMethodId } from "@/lib/constants";
import type { PaymentInit, PaymentProvider } from "@/lib/payments/types";

/** Płatność gotówką lub kartą przy odbiorze / dostawie — bez bramki online. */
const cashOnDelivery: PaymentProvider = {
  id: "PRZY_ODBIORZE",
  label: "Przy odbiorze",
  async createPayment() {
    return { redirectUrl: null };
  },
};

/**
 * Symulowana bramka dla BLIK i karty online. Przekierowuje do wewnętrznej
 * strony `/zamowienie/platnosc/[nr]`, która udaje ekran bramki.
 *
 * Aby podpiąć prawdziwą bramkę (Przelewy24 / PayU / Stripe): w `createPayment`
 * wywołaj API bramki z `totalGr` i zwróć jej `redirectUrl`, a status płatności
 * potwierdzaj w webhooku (patrz `POST /api/platnosc/webhook`).
 */
function simulatedGateway(method: PaymentMethodId, label: string): PaymentProvider {
  return {
    id: method,
    label,
    async createPayment(order) {
      return {
        redirectUrl: `/zamowienie/platnosc/${encodeURIComponent(order.number)}?metoda=${method}`,
      };
    },
  };
}

const PROVIDERS: Record<PaymentMethodId, PaymentProvider> = {
  PRZY_ODBIORZE: cashOnDelivery,
  BLIK: simulatedGateway("BLIK", "BLIK"),
  KARTA_ONLINE: simulatedGateway("KARTA_ONLINE", "Karta online"),
};

export function getPaymentProvider(method: PaymentMethodId): PaymentProvider {
  return PROVIDERS[method];
}

export async function initPayment(
  method: PaymentMethodId,
  order: { id: string; number: string; totalGr: number },
): Promise<PaymentInit> {
  return getPaymentProvider(method).createPayment(order);
}
