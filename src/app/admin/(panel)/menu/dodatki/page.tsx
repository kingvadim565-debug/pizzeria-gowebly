import Link from "next/link";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import { createSauce, deleteSauce, saveExtras, toggleSauce } from "../actions";

const inputClass =
  "w-full rounded-2xl border border-linia bg-karta px-3 py-2 font-semibold focus:border-pomidor";

function priceValue(priceGr: number | undefined): string {
  return priceGr === undefined ? "" : (priceGr / 100).toFixed(2).replace(".", ",");
}

export default async function AdminExtrasPage() {
  await requireAdmin();

  const [extras, sizes, sauces] = await Promise.all([
    prisma.extra.findMany({
      orderBy: { sortOrder: "asc" },
      include: { prices: true },
    }),
    prisma.size.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.sauce.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <>
      <Link
        href="/admin/menu"
        className="text-sm font-semibold text-tekst-slaby hover:text-tekst"
      >
        ← Wróć do menu
      </Link>
      <h1 className="font-display mt-1 mb-6 text-3xl font-bold">
        Dodatki i sosy
      </h1>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-linia bg-karta p-6">
          <h2 className="font-display text-xl font-bold">
            Dodatki płatne (ceny wg rozmiaru)
          </h2>
          <p className="mt-1 mb-4 text-sm text-tekst-slaby">
            Puste pole = dodatek niedostępny w danym rozmiarze.
          </p>
          <form action={saveExtras} className="space-y-4">
            {extras.map((extra) => (
              <fieldset key={extra.id}>
                <legend className="mb-1.5 text-sm font-bold">
                  {extra.label}
                </legend>
                <div className="grid grid-cols-4 gap-2">
                  {sizes.map((size) => {
                    const price = extra.prices.find(
                      (p) => p.sizeId === size.id,
                    );
                    return (
                      <label key={size.id} className="block">
                        <span className="mb-0.5 block text-xs font-semibold text-tekst-slaby">
                          {size.cm} cm
                        </span>
                        <input
                          name={`extra-${extra.id}-${size.id}`}
                          inputMode="decimal"
                          placeholder="—"
                          defaultValue={priceValue(price?.priceGr)}
                          className={inputClass}
                        />
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <button
              type="submit"
              className="rounded-full bg-pomidor px-6 py-2.5 font-bold text-white transition-colors hover:bg-pomidor-hover"
            >
              Zapisz dodatki
            </button>
          </form>
        </section>

        <section className="rounded-3xl border border-linia bg-karta p-6">
          <h2 className="font-display text-xl font-bold">Sosy</h2>
          <ul className="mt-4 divide-y divide-linia/60">
            {sauces.map((sauce) => (
              <li
                key={sauce.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <span
                  className={`font-semibold ${sauce.available ? "" : "text-tekst-slaby line-through"}`}
                >
                  {sauce.name} · {priceValue(sauce.priceGr)} zł
                </span>
                <span className="flex items-center gap-2">
                  <form action={toggleSauce.bind(null, sauce.id)}>
                    <button
                      type="submit"
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        sauce.available
                          ? "bg-bazylia/15 text-bazylia"
                          : "bg-pomidor/15 text-pomidor"
                      }`}
                    >
                      {sauce.available ? "Dostępny" : "Ukryty"}
                    </button>
                  </form>
                  <form action={deleteSauce.bind(null, sauce.id)}>
                    <ConfirmSubmitButton
                      message={`Usunąć sos „${sauce.name}”?`}
                      className="text-xs font-semibold text-tekst-slaby hover:text-pomidor"
                    >
                      Usuń
                    </ConfirmSubmitButton>
                  </form>
                </span>
              </li>
            ))}
          </ul>
          <form
            action={createSauce}
            className="mt-4 grid grid-cols-[1fr_7rem_auto] gap-2 border-t border-linia pt-4"
          >
            <input
              name="name"
              placeholder="nazwa sosu"
              required
              className={inputClass}
            />
            <input
              name="price"
              inputMode="decimal"
              placeholder="cena zł"
              required
              className={inputClass}
            />
            <button
              type="submit"
              className="rounded-full bg-tekst px-4 py-2 text-sm font-bold text-tlo transition-colors hover:bg-tekst/80"
            >
              Dodaj
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
