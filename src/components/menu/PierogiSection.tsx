import { AddSimpleItemButton } from "@/components/cart/AddSimpleItemButton";
import { SectionHeading } from "@/components/home/SectionHeading";
import { formatGr } from "@/lib/format";
import type { MenuCategoryWithItems } from "@/lib/menu";
import { toSimpleItemDTO } from "@/lib/menu-dto";

export function PierogiSection({
  category,
}: {
  category: MenuCategoryWithItems;
}) {
  return (
    <section
      id="pierogi"
      aria-labelledby="pierogi-naglowek"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24"
    >
      <SectionHeading
        id="pierogi-naglowek"
        eyebrow="Prosto z pieca"
        title={category.name}
        note={category.note}
        badge={category.badge}
      />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {category.items.map((item) => {
          const dto = toSimpleItemDTO(item, category);
          const price = dto.variants[0];
          return (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-3xl border border-linia bg-karta px-5 py-4 transition-shadow hover:shadow-md"
            >
              <div>
                <span className="font-display text-lg font-bold">
                  {item.name}
                </span>
                {price && (
                  <span className="block text-sm font-semibold text-tekst-slaby">
                    {formatGr(price.priceGr)}
                  </span>
                )}
              </div>
              <AddSimpleItemButton item={dto} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
