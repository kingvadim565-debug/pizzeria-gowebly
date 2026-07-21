import { SectionHeading } from "@/components/home/SectionHeading";
import { MenuAnchorNav } from "@/components/menu/MenuAnchorNav";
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
    slug: category.slug,
    name: category.name,
    note: category.note,
    items: category.items.map(toPizzaDTO),
  }));

  // Szybka nawigacja: kotwica per kategoria + „Sezonowe” po kategorii,
  // która zawiera pozycje sezonowe
  const SHORT_LABELS: Record<string, string> = {
    barney: "Grube ciasto",
    wloska: "Cienkie ciasto",
  };
  const anchors: { href: string; label: string }[] = [];
  for (const category of dto) {
    anchors.push({
      href: `#menu-${category.slug}`,
      label: SHORT_LABELS[category.slug] ?? category.name,
    });
    if (category.items.some((item) => item.seasonal)) {
      anchors.push({ href: "#menu-sezonowe", label: "Sezonowe" });
    }
  }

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
      <MenuAnchorNav anchors={anchors} />
      <PizzaList
        categories={dto}
        extras={extras.map(toExtraDTO)}
        sauces={sauces.map(toSauceDTO)}
      />
    </section>
  );
}
