import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Logowanie do panelu",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-3xl border border-linia bg-karta p-8 shadow-xl shadow-tekst/5">
        <p className="font-display text-2xl font-bold">
          GoWebly Pizza<span className="text-pomidor">.</span>
        </p>
        <h1 className="mt-1 mb-6 text-sm font-semibold text-tekst-slaby">
          Panel administracyjny — zaloguj się
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
