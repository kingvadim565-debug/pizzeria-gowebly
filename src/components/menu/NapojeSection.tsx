import { AddSimpleItemButton } from "@/components/cart/AddSimpleItemButton";
import { SectionHeading } from "@/components/home/SectionHeading";
import { formatGr } from "@/lib/format";
import type { MenuCategoryWithItems } from "@/lib/menu";
import { toSimpleItemDTO } from "@/lib/menu-dto";

export function NapojeSection({
  category,
}: {
  category: MenuCategoryWithItems;
}) {
  return (
    <section
      id="napoje"
      aria-labelledby="napoje-naglowek"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24"
    >
      <SectionHeading
        id="napoje-naglowek"
        eyebrow="Do pizzy"
        title={category.name}
        note={category.note}
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        {category.items.map((item) => {
          const dto = toSimpleItemDTO(item, category);
          const price = dto.variants[0];
          return (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-3xl border border-linia bg-karta px-5 py-3.5 transition-shadow hover:shadow-md"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">{item.name}</span>
                {item.badge && (
                  <span className="rounded-full bg-ser px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-tekst">
                    {item.badge}
                  </span>
                )}
                {price && (
                  <span className="text-sm font-bold text-tekst-slaby">
                    {formatGr(price.priceGr)}
                    <span className="font-normal"> + kaucja {formatGr(dto.depositGr)}</span>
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
