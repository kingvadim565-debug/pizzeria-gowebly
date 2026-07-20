import { SectionHeading } from "@/components/home/SectionHeading";
import { BASE_SAUCES, SAUCE_PROMO_INFO } from "@/lib/constants";
import { formatGr } from "@/lib/format";
import type { MenuPayload } from "@/lib/menu";

export function ExtrasSection({
  extras,
  sauces,
  sizes,
}: {
  extras: MenuPayload["extras"];
  sauces: MenuPayload["sauces"];
  sizes: MenuPayload["sizes"];
}) {
  return (
    <section
      id="dodatki"
      aria-labelledby="dodatki-naglowek"
      className="border-y border-linia/70 bg-karta/60"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <SectionHeading
          id="dodatki-naglowek"
          eyebrow="Skomponuj po swojemu"
          title="Dodatki i sosy"
        />
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="min-w-0 rounded-3xl border border-linia bg-karta p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold">Dodatki do pizzy</h3>
            <p className="mt-1 text-sm text-tekst-slaby">
              Ceny zależą od rozmiaru pizzy.
            </p>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-linia text-tekst-slaby">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Dodatek
                    </th>
                    {sizes.map((size) => (
                      <th
                        key={size.id}
                        scope="col"
                        className="px-2 py-2 text-right font-semibold"
                      >
                        {size.label}
                        <span className="block text-xs font-normal">
                          {size.cm} cm
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {extras.map((extra) => (
                    <tr key={extra.id} className="border-b border-linia/60">
                      <th scope="row" className="py-3 pr-4 font-semibold">
                        {extra.label}
                      </th>
                      {sizes.map((size) => {
                        const price = extra.prices.find(
                          (p) => p.sizeId === size.id,
                        );
                        return (
                          <td key={size.id} className="px-2 py-3 text-right">
                            {price ? (
                              <span className="font-bold">
                                {formatGr(price.priceGr)}
                              </span>
                            ) : (
                              <span
                                aria-label="niedostępne"
                                className="text-tekst-slaby"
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
            </div>
            <p className="mt-4 text-sm text-tekst-slaby">
              Sos na spód w cenie każdej pizzy:{" "}
              {BASE_SAUCES.map((sauce, i) => (
                <span key={sauce} className="font-semibold text-tekst">
                  {sauce}
                  {i === 0 && " (domyślny)"}
                  {i < BASE_SAUCES.length - 1 ? " · " : ""}
                </span>
              ))}
            </p>
          </div>

          <div className="min-w-0 rounded-3xl border border-linia bg-karta p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold">
              Sosy do pizzy{" "}
              <span className="text-pomidor">· {formatGr(500)}</span>
            </h3>
            <ul className="mt-5 flex flex-wrap gap-2">
              {sauces.map((sauce) => (
                <li
                  key={sauce.id}
                  className="rounded-full border border-linia bg-tlo px-4 py-1.5 text-sm font-semibold"
                >
                  {sauce.name}
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-2xl bg-ser/20 px-4 py-3 text-sm font-semibold text-tekst">
              {SAUCE_PROMO_INFO}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
