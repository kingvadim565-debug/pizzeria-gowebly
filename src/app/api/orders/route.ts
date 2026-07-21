import { NextResponse } from "next/server";
import { createOrder } from "@/lib/orders";
import { initPayment } from "@/lib/payments";
import { PricingError } from "@/lib/pricing";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSettings, ordersOpen } from "@/lib/settings";
import { orderInputSchema } from "@/lib/validation/order";

/** Weryfikacja same-origin dla mutacji (obok SameSite=Lax na cookies). */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // żądania bez Origin (np. curl) — nie-CSRF
  const host = request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json(
      { error: "Nieprawidłowe źródło żądania." },
      { status: 403 },
    );
  }

  const ip = clientIp(request.headers);
  const limit = rateLimit(`orders:${ip}`, 5, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Zbyt wiele zamówień z tego adresu. Spróbuj za kilka minut." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) },
      },
    );
  }

  const settings = await getSettings();
  if (!ordersOpen(settings)) {
    return NextResponse.json(
      {
        error:
          "Zamówienia online są w tej chwili niedostępne. Zapraszamy telefonicznie.",
      },
      { status: 503 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Nieprawidłowe dane zamówienia." },
      { status: 400 },
    );
  }

  // Honeypot: boty wypełniające ukryte pole dostają pozorny sukces
  if (
    typeof payload === "object" &&
    payload !== null &&
    "website" in payload &&
    typeof payload.website === "string" &&
    payload.website.length > 0
  ) {
    return NextResponse.json({ number: "B-00000000-000" }, { status: 201 });
  }

  const parsed = orderInputSchema.safeParse(payload);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Nieprawidłowe dane zamówienia.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const order = await createOrder(parsed.data);
    const payment = await initPayment(parsed.data.paymentMethod, {
      id: order.id,
      number: order.number,
      totalGr: order.totalGr,
    });
    return NextResponse.json(
      { number: order.number, redirectUrl: payment.redirectUrl },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof PricingError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    // Log techniczny bez danych klienta
    console.error("[orders] błąd zapisu zamówienia:", error);
    return NextResponse.json(
      { error: "Nie udało się złożyć zamówienia. Spróbuj ponownie." },
      { status: 500 },
    );
  }
}
