import { createHash, randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { cookies } from "next/headers";
import { cache } from "react";
import { prisma } from "@/lib/db";

const SESSION_COOKIE = "barney_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 godzin

/** W bazie trzymamy wyłącznie hash tokenu — wyciek bazy nie ujawnia sesji. */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.adminSession.create({
    data: { id: hashToken(token), userId, expiresAt },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Rotacja identyfikatora: usuwa bieżącą sesję (jeśli jest) przed nową. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.adminSession
      .delete({ where: { id: hashToken(token) } })
      .catch(() => undefined);
  }
  cookieStore.delete(SESSION_COOKIE);
}

export const getAdminSession = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { id: hashToken(token) },
    include: { user: true },
  });
  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.adminSession
      .delete({ where: { id: session.id } })
      .catch(() => undefined);
    return null;
  }

  return session;
});

// Atrapa hasha liczona raz na proces — weryfikacja dla nieistniejącego
// konta kosztuje tyle samo czasu, co dla istniejącego.
let dummyHashPromise: Promise<string> | null = null;
function getDummyHash(): Promise<string> {
  dummyHashPromise ??= hash("atrapa-hasla-do-wyrownania-czasu", {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
  return dummyHashPromise;
}

/**
 * Weryfikacja hasła. Przy nieistniejącym koncie wykonuje weryfikację
 * na atrapie hasha, by czas odpowiedzi nie zdradzał istnienia konta.
 */
export async function verifyCredentials(
  email: string,
  password: string,
): Promise<string | null> {
  const user = await prisma.adminUser.findUnique({ where: { email } });
  const passwordHash = user?.passwordHash ?? (await getDummyHash());
  const ok = await verify(passwordHash, password).catch(() => false);
  return ok && user ? user.id : null;
}

/** Porządkowanie wygasłych sesji — wywoływane przy logowaniu. */
export async function pruneExpiredSessions(): Promise<void> {
  await prisma.adminSession
    .deleteMany({ where: { expiresAt: { lte: new Date() } } })
    .catch(() => undefined);
}
