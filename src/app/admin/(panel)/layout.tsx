import type { Metadata } from "next";
import Link from "next/link";
import { logoutAction } from "@/app/admin/login/actions";
import { requireAdmin } from "@/lib/admin-guard";

export const metadata: Metadata = {
  title: { default: "Panel — GoWebly Pizza", template: "%s | Panel GoWebly Pizza" },
  robots: { index: false, follow: false },
};

const NAV = [
  { href: "/admin", label: "Zamówienia" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/ustawienia", label: "Ustawienia" },
];

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await requireAdmin();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-linia/70 bg-tekst text-tlo">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-display text-xl font-bold">
              GoWebly Pizza<span className="text-ser">.</span>{" "}
              <span className="text-sm font-semibold text-tlo/60">panel</span>
            </Link>
            <nav aria-label="Nawigacja panelu" className="flex gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3 py-1.5 text-sm font-semibold text-tlo/80 transition-colors hover:bg-tlo/10 hover:text-tlo"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-semibold text-tlo/60 sm:block">
              {session.user.email}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-full border border-tlo/30 px-3 py-1.5 text-sm font-bold text-tlo transition-colors hover:bg-tlo/10"
              >
                Wyloguj
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </>
  );
}
