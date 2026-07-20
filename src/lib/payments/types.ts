/**
 * Interfejs pod przyszłą integrację płatności online (Przelewy24 / PayU).
 * MVP używa wyłącznie płatności przy odbiorze (CashOnDelivery).
 */
export interface PaymentProvider {
  readonly id: string;
  readonly label: string;
  /**
   * Inicjuje płatność dla zamówienia.
   * Zwraca adres przekierowania do bramki albo null, gdy płatność
   * odbywa się poza systemem (np. przy odbiorze).
   */
  createPayment(order: {
    id: string;
    number: string;
    totalGr: number;
  }): Promise<{ redirectUrl: string | null }>;
}
