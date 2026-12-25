import { BASE_SAUCES, SAUCE_PROMO_INFO } from "@/lib/constants";
import { formatShort } from "@/lib/format";
import type { MenuPayload } from "@/lib/menu";

export function ExtrasPanel({
  extras,
  sauces,
  sizes,
}: {
  extras: MenuPayload["extras"];
  sauces: MenuPayload["sauces"];
  sizes: MenuPayload["sizes"];
}) {
  return (
    <div className="grid gap-14 pt-2 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
      <table className="w-full self-start text-left">
        <caption className="sr-only">
          Ceny dodatków według rozmiaru pizzy
        </caption>
        <thead>
          <tr className="border-b border-linia text-sm text-tekst-slaby">
            <th scope="col" className="py-3 pr-2 font-semibold">
              Dodatek
            </th>
            {sizes.map((size) => (
              <th
                key={size.id}
                scope="col"
                className="py-3 pl-2 text-right font-semibold whitespace-nowrap"
              >
                {size.cm} cm
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {extras.map((extra) => (
            <tr key={extra.id} className="border-b border-linia">
              <th
                scope="row"
                className="font-display py-5 pr-2 text-lg leading-tight font-bold sm:text-xl"
              >
                {extra.label}
              </th>
              {sizes.map((size) => {
                const price = extra.prices.find((p) => p.sizeId === size.id);
                return (
                  <td
                    key={size.id}
                    className="py-5 pl-2 text-right font-bold whitespace-nowrap tabular-nums"
                  >
                    {price ? (
                      formatShort(price.priceGr)
                    ) : (
                      <span
                        aria-label="niedostępne"
                        className="font-normal text-tekst-slaby"
                      >
                        —
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <h3 className="font-display text-2xl font-bold tracking-tight">
          Sosy{sauces[0] && <> po {formatShort(sauces[0].priceGr)}</>}
        </h3>
        <p className="mt-3 text-lg leading-relaxed">
          {sauces.map((sauce) => sauce.name).join(", ")}
        </p>
        <p className="mt-5 text-tekst-slaby">
          Sos na spód jest w cenie pizzy: {BASE_SAUCES.join(", ")}.
        </p>
        <p className="mt-2 text-tekst-slaby">{SAUCE_PROMO_INFO}</p>
      </div>
    </div>
  );
}
