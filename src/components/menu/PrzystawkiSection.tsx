import { AddSimpleItemButton } from "@/components/cart/AddSimpleItemButton";
import { SectionHeading } from "@/components/home/SectionHeading";
import { formatGr } from "@/lib/format";
import type { MenuCategoryWithItems } from "@/lib/menu";
import { toSimpleItemDTO } from "@/lib/menu-dto";

export function PrzystawkiSection({
  category,
}: {
  category: MenuCategoryWithItems;
}) {
  return (
    <section
      id="przystawki"
      aria-labelledby="przystawki-naglowek"
      className="border-y border-linia/70 bg-karta/60"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <SectionHeading
          id="przystawki-naglowek"
          eyebrow="Na dobry początek"
          title={category.name}
          note={category.note}
          badge={category.badge}
        />
        <ul className="grid gap-3 sm:grid-cols-2">
          {category.items.map((item) => {
            const dto = toSimpleItemDTO(item, category);
            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 rounded-3xl border border-linia bg-karta px-5 py-4 transition-shadow hover:shadow-md"
              >
                <div>
                  <span className="font-display text-lg font-bold">
                    {item.name}
                  </span>
                  {dto.ingredients.length > 0 && (
                    <span className="block text-sm text-tekst-slaby">
                      {dto.ingredients.join(" · ")}
                    </span>
                  )}
                  <span className="mt-1 block text-sm font-semibold text-tekst-slaby">
                    {dto.variants
                      .map((v) =>
                        v.label
                          ? `${v.label} — ${formatGr(v.priceGr)}`
                          : formatGr(v.priceGr),
                      )
                      .join(" · ")}
                  </span>
                </div>
                <AddSimpleItemButton item={dto} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
