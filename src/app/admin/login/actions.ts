"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createSession,
  destroySession,
  pruneExpiredSessions,
  verifyCredentials,
} from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type LoginState = { error?: string };

const credentialsSchema = z.object({
  email: z.email("Podaj poprawny adres e-mail."),
  password: z.string().min(1, "Podaj hasło."),
});

// Narastające opóźnienie po nieudanych próbach (per IP, in-memory)
const failedAttempts = new Map<string, number>();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = credentialsSchema.safeParse({
    email: String(formData.get("email") ?? "")
      .trim()
      .toLowerCase(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message };
  }

  const ip = clientIp(await headers());
  const limit = rateLimit(`login:${ip}`, 10, 15 * 60_000);
  if (!limit.ok) {
    return { error: "Zbyt wiele prób logowania. Spróbuj za kilkanaście minut." };
  }

  const fails = failedAttempts.get(ip) ?? 0;
  if (fails > 0) {
    await sleep(Math.min(250 * 2 ** (fails - 1), 8000));
  }

  const userId = await verifyCredentials(parsed.data.email, parsed.data.password);
  if (!userId) {
    failedAttempts.set(ip, fails + 1);
    return { error: "Nieprawidłowy e-mail lub hasło." };
  }

  failedAttempts.delete(ip);
  await pruneExpiredSessions();
  await destroySession(); // rotacja identyfikatora sesji
  await createSession(userId);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
