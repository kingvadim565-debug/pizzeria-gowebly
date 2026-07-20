import Link from "next/link";
import type { SiteSettings } from "@/lib/settings";

export function OrderOnlineCTA({ settings }: { settings: SiteSettings }) {
  const ordersOff = !settings.onlineOrdersEnabled || settings.isClosed;

  return (
    <section
      id="zamow-online"
      aria-labelledby="zamow-naglowek"
      className="bg-tekst text-tlo"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 sm:py-24">
        <p className="mb-3 text-sm font-bold tracking-[0.2em] text-ser uppercase">
          Zamów online
        </p>
        <h2
          id="zamow-naglowek"
          className="font-display mx-auto max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl"
        >
          Głodny? Złóż zamówienie w minutę.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-tlo/70">
          Wybierz pizzę z menu, dorzuć pierogi albo małe co nieco i odbierz
          osobiście lub zamów dostawę. Płatność przy odbiorze — gotówką lub
          kartą.
        </p>
        {ordersOff ? (
          <p className="mx-auto mt-8 max-w-md rounded-2xl bg-tlo/10 px-5 py-4 font-semibold">
            Zamówienia online są w tej chwili wyłączone. Zadzwoń do nas:{" "}
            <span className="whitespace-nowrap text-ser">{settings.phone}</span>
          </p>
        ) : (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#menu"
              className="rounded-full bg-pomidor px-7 py-3.5 font-bold text-white shadow-lg shadow-black/20 transition-[background-color,transform] hover:scale-[1.02] hover:bg-pomidor-hover"
            >
              Wybierz z menu
            </Link>
            <span className="text-sm font-semibold text-tlo/60">
              albo zadzwoń: {settings.phone}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
