import { saveItem } from "@/app/admin/(panel)/menu/actions";
import { formatGr } from "@/lib/format";
import { parseIngredients } from "@/lib/menu";
import type { Prisma, Size } from "@/generated/prisma/client";

type ItemWithVariants = Prisma.MenuItemGetPayload<{
  include: { variants: true };
}>;

const inputClass =
  "w-full rounded-2xl border border-linia bg-karta px-4 py-2.5 font-semibold focus:border-pomidor";
const labelClass = "mb-1 block text-sm font-bold";

/** Cena w formacie do inputa: 2500 → „25,00”. */
function priceValue(priceGr: number | undefined): string {
  return priceGr === undefined ? "" : (priceGr / 100).toFixed(2).replace(".", ",");
}

export function ItemForm({
  item,
  categoryId,
  categoryType,
  sizes,
}: {
  item?: ItemWithVariants;
  categoryId: string;
  categoryType: string;
  sizes: Size[];
}) {
  const isPizza = categoryType === "PIZZA";
  const nonSizeVariants = item?.variants.filter((v) => !v.sizeId) ?? [];

  return (
    <form action={saveItem} className="max-w-2xl space-y-5">
      <input type="hidden" name="itemId" value={item?.id ?? ""} />
      <input type="hidden" name="categoryId" value={categoryId} />

      <div className="grid gap-4 sm:grid-cols-[6rem_1fr]">
        <div>
          <label htmlFor="no" className={labelClass}>
            Nr
          </label>
          <input
            id="no"
            name="no"
            defaultValue={item?.no ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="name" className={labelClass}>
            Nazwa
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={item?.name ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="ingredients" className={labelClass}>
          Składniki{" "}
          <span className="font-normal text-tekst-slaby">
            (rozdzielone przecinkami)
          </span>
        </label>
        <textarea
          id="ingredients"
          name="ingredients"
          rows={2}
          defaultValue={item ? parseIngredients(item.ingredients).join(", ") : ""}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="badge" className={labelClass}>
            Badge{" "}
            <span className="font-normal text-tekst-slaby">
              (np. NOWOŚĆ, POLECANA)
            </span>
          </label>
          <input
            id="badge"
            name="badge"
            defaultValue={item?.badge ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="note" className={labelClass}>
            Adnotacja
          </label>
          <input
            id="note"
            name="note"
            defaultValue={item?.note ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>
          {isPizza ? "Ceny wg rozmiaru (puste = rozmiar niedostępny)" : "Warianty i ceny"}
        </legend>
        {isPizza ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {sizes.map((size) => {
              const variant = item?.variants.find((v) => v.sizeId === size.id);
              return (
                <label key={size.id} className="block">
                  <span className="mb-1 block text-xs font-semibold text-tekst-slaby">
                    {size.label} · {size.cm} cm
                  </span>
                  <input
                    name={`price-${size.id}`}
                    inputMode="decimal"
                    placeholder="—"
                    defaultValue={priceValue(variant?.priceGr)}
                    className={inputClass}
                  />
                </label>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => {
              const variant = nonSizeVariants[i];
              return (
                <div key={i} className="grid grid-cols-[1fr_9rem] gap-3">
                  <input
                    name={`variant-label-${i}`}
                    placeholder={i === 0 ? "etykieta (np. 3 szt.) — opcjonalna" : ""}
                    defaultValue={variant?.label ?? ""}
                    className={inputClass}
                  />
                  <input
                    name={`variant-price-${i}`}
                    inputMode="decimal"
                    placeholder="cena zł"
                    defaultValue={priceValue(variant?.priceGr)}
                    className={inputClass}
                  />
                </div>
              );
            })}
            <p className="text-xs text-tekst-slaby">
              Wiersz z pustą ceną jest pomijany. Ceny np. {formatGr(1500)} wpisuj
              jako „15”.
            </p>
          </div>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center gap-6">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            name="available"
            defaultChecked={item?.available ?? true}
            className="size-4 accent-pomidor"
          />
          Dostępna w menu
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            name="seasonal"
            defaultChecked={item?.seasonal ?? false}
            className="size-4 accent-pomidor"
          />
          Pozycja sezonowa
        </label>
        <label className="flex items-center gap-2 text-sm font-bold">
          Kolejność
          <input
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={item?.sortOrder ?? 999}
            className="w-24 rounded-2xl border border-linia bg-karta px-3 py-2 font-semibold"
          />
        </label>
      </div>

      <button
        type="submit"
        className="rounded-full bg-pomidor px-7 py-3 font-bold text-white transition-colors hover:bg-pomidor-hover"
      >
        Zapisz pozycję
      </button>
    </form>
  );
}
