import { z } from "zod";
import { BASE_SAUCES, PAYMENT_METHOD_IDS } from "@/lib/constants";

/** Polski numer telefonu: 9 cyfr, opcjonalny prefiks +48, spacje/myślniki dozwolone. */
export const polishPhone = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(
    z
      .string()
      .regex(/^(\+48)?\d{9}$/, "Podaj poprawny polski numer telefonu (9 cyfr)."),
  );

export const orderLineSchema = z.object({
  variantId: z.string().min(1),
  qty: z.number().int().min(1).max(99),
  baseSauce: z.enum(BASE_SAUCES).optional(),
  extraIds: z.array(z.string().min(1)).max(10).default([]),
  sauces: z
    .array(
      z.object({
        sauceId: z.string().min(1),
        qty: z.number().int().min(1).max(9),
      }),
    )
    .max(9)
    .default([]),
  cutlery: z.boolean().default(false),
});

export const orderInputSchema = z
  .object({
    fulfillment: z.enum(["ODBIOR", "DOSTAWA"]),
    paymentMethod: z.enum(PAYMENT_METHOD_IDS),
    address: z
      .object({
        street: z.string().trim().min(2, "Podaj ulicę.").max(100),
        houseNo: z.string().trim().min(1, "Podaj numer domu.").max(20),
        city: z.string().trim().min(2, "Podaj miejscowość.").max(60),
      })
      .optional(),
    customer: z.object({
      name: z.string().trim().min(2, "Podaj imię.").max(80),
      phone: polishPhone,
      email: z
        .email("Podaj poprawny adres e-mail.")
        .max(120)
        .optional()
        .or(z.literal("").transform(() => undefined)),
    }),
    notes: z.string().trim().max(500).optional(),
    rodo: z.literal(true, "Zgoda RODO jest wymagana."),
    /** honeypot — musi zostać puste */
    website: z.string().max(0, "Nieprawidłowe zgłoszenie.").optional(),
    lines: z.array(orderLineSchema).min(1, "Koszyk jest pusty.").max(40),
  })
  .refine(
    (data) => data.fulfillment !== "DOSTAWA" || data.address !== undefined,
    { message: "Adres dostawy jest wymagany.", path: ["address"] },
  );

export type OrderInput = z.infer<typeof orderInputSchema>;
export type OrderLineInput = z.infer<typeof orderLineSchema>;
