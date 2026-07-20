import { requireAdmin } from "@/lib/admin-guard";
import { getSettings } from "@/lib/settings";
import { saveSettings } from "./actions";

const inputClass =
  "w-full rounded-2xl border border-linia bg-karta px-4 py-2.5 font-semibold focus:border-pomidor";
const labelClass = "mb-1 block text-sm font-bold";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getSettings();

  return (
    <>
      <h1 className="font-display mb-6 text-3xl font-bold">Ustawienia</h1>
      <form action={saveSettings} className="max-w-xl space-y-5">
        <div>
          <label htmlFor="phone" className={labelClass}>
            Telefon pizzerii
          </label>
          <input
            id="phone"
            name="phone"
            required
            defaultValue={settings.phone}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="hours" className={labelClass}>
            Godziny otwarcia{" "}
            <span className="font-normal text-tekst-slaby">
              (każdy wiersz osobno, np. „pon–czw: 12:00–21:00”)
            </span>
          </label>
          <textarea
            id="hours"
            name="hours"
            rows={4}
            required
            defaultValue={settings.hours}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="homeMessage" className={labelClass}>
            Komunikat na stronie głównej{" "}
            <span className="font-normal text-tekst-slaby">
              (puste = brak banera)
            </span>
          </label>
          <input
            id="homeMessage"
            name="homeMessage"
            defaultValue={settings.homeMessage ?? ""}
            className={inputClass}
          />
        </div>
        <div className="space-y-3 rounded-2xl border border-linia bg-karta p-4">
          <label className="flex cursor-pointer items-center gap-3 font-bold">
            <input
              type="checkbox"
              name="onlineOrdersEnabled"
              defaultChecked={settings.onlineOrdersEnabled}
              className="size-4 accent-pomidor"
            />
            Zamówienia online włączone
          </label>
          <label className="flex cursor-pointer items-center gap-3 font-bold">
            <input
              type="checkbox"
              name="isClosed"
              defaultChecked={settings.isClosed}
              className="size-4 accent-pomidor"
            />
            Pizzeria zamknięta{" "}
            <span className="text-sm font-normal text-tekst-slaby">
              (blokuje zamówienia niezależnie od powyższego)
            </span>
          </label>
        </div>
        <button
          type="submit"
          className="rounded-full bg-pomidor px-7 py-3 font-bold text-white transition-colors hover:bg-pomidor-hover"
        >
          Zapisz ustawienia
        </button>
      </form>
    </>
  );
}
