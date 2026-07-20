import { SectionHeading } from "@/components/home/SectionHeading";
import { PizzaList } from "@/components/menu/PizzaList";
import type { MenuCategoryWithItems, MenuPayload } from "@/lib/menu";
import { toExtraDTO, toPizzaDTO, toSauceDTO } from "@/lib/menu-dto";

export function PizzaMenuSection({
  categories,
  extras,
  sauces,
}: {
  categories: MenuCategoryWithItems[];
  extras: MenuPayload["extras"];
  sauces: MenuPayload["sauces"];
}) {
  const dto = categories.map((category) => ({
    id: category.id,
    name: category.name,
    note: category.note,
    items: category.items.map(toPizzaDTO),
  }));

  return (
    <section
      id="menu"
      aria-labelledby="menu-naglowek"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28"
    >
      <SectionHeading
        id="menu-naglowek"
        eyebrow="Menu"
        title="Nasze pizze"
        note="Rozmiary: Mała 24 cm · Średnia 30 cm · Duża 35 cm · Gigant 44 cm. Sos na spód w cenie: pomidorowy, czosnkowy albo chilli."
      />
      <PizzaList
        categories={dto}
        extras={extras.map(toExtraDTO)}
        sauces={sauces.map(toSauceDTO)}
      />
    </section>
  );
}
