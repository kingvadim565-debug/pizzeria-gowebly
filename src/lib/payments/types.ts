/**
 * Interfejs pod integrację płatności online (Przelewy24 / PayU / Stripe).
 * Metoda „przy odbiorze” nie inicjuje płatności online.
 * BLIK i karta online używają na razie symulowanej bramki
 * (`SimulatedGateway`) — patrz README, sekcja „Płatności”.
 */
export type PaymentInit = {
  /** Dokąd przekierować klienta, aby dokończył płatność (null = brak). */
  redirectUrl: string | null;
};

export interface PaymentProvider {
  readonly id: string;
  readonly label: string;
  createPayment(order: {
    id: string;
    number: string;
    totalGr: number;
  }): Promise<PaymentInit>;
}
