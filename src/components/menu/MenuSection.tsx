import { ExtrasPanel } from "@/components/menu/ExtrasPanel";
import { MenuBoard, type MenuGroup } from "@/components/menu/MenuBoard";
import type { MenuPayload } from "@/lib/menu";
import {
  toExtraDTO,
  toPizzaDTO,
  toSauceDTO,
  toSimpleItemDTO,
} from "@/lib/menu-dto";
import type { SiteSettings } from "@/lib/settings";

/** Zakładki dla znanych kategorii; nowa z panelu dostanie własną nazwę. */
const TABS: Record<string, { id: string; label: string }> = {
  barney: { id: "grube", label: "Grube ciasto" },
  wloska: { id: "cienkie", label: "Cienkie ciasto" },
  pierogi: { id: "pierogi", label: "Pierogi" },
  przystawki: { id: "przystawki", label: "Przystawki" },
  napoje: { id: "napoje", label: "Napoje" },
};

function toGroups(menu: MenuPayload): MenuGroup[] {
  const groups: MenuGroup[] = [];

  for (const category of menu.categories) {
    const tab = TABS[category.slug] ?? {
      id: category.slug,
      label: category.name,
    };
    const base = { ...tab, note: category.note };

    if (category.type !== "PIZZA") {
      const items = category.items.map((item) =>
        toSimpleItemDTO(item, category),
      );
      if (items.length) groups.push({ ...base, kind: "simple", items });
      continue;
    }

    const items = category.items.map(toPizzaDTO);
    const regular = items.filter((item) => !item.seasonal);
    if (regular.length) groups.push({ ...base, kind: "pizza", items: regular });

    const seasonal = items.filter((item) => item.seasonal);
    if (seasonal.length) {
      const known = groups.find((g) => g.id === "sezonowe");
      if (known?.kind === "pizza") known.items.push(...seasonal);
      else
        groups.push({
          id: "sezonowe",
          label: "Sezonowe",
          kind: "pizza",
          items: seasonal,
        });
    }
  }

  groups.push({
    id: "dodatki",
    label: "Dodatki i sosy",
    kind: "content",
    content: (
      <ExtrasPanel
        extras={menu.extras}
        sauces={menu.sauces}
        sizes={menu.sizes}
      />
    ),
  });
  return groups;
}

export function MenuSection({
  menu,
  settings,
}: {
  menu: MenuPayload;
  settings: SiteSettings;
}) {
  const ordersOff = !settings.onlineOrdersEnabled || settings.isClosed;

  return (
    <section
      id="menu"
      aria-labelledby="menu-naglowek"
      className="mx-auto max-w-7xl px-4 pt-10 pb-20 sm:px-6 lg:pt-16 lg:pb-28"
    >
      <h2
        id="menu-naglowek"
        className="font-display text-5xl leading-none font-bold tracking-[-0.03em] sm:text-7xl"
      >
        Menu
      </h2>
      {ordersOff && (
        <p className="mt-6 max-w-xl rounded-2xl bg-ser/25 px-5 py-4 font-semibold">
          Zamówienia online są w tej chwili wyłączone. Zadzwoń do nas:{" "}
          <a
            href={`tel:${settings.phone.replace(/\s/g, "")}`}
            className="whitespace-nowrap text-pomidor-hover underline underline-offset-4"
          >
            {settings.phone}
          </a>
        </p>
      )}
      <div className="mt-4 lg:mt-6">
        <MenuBoard
          groups={toGroups(menu)}
          extras={menu.extras.map(toExtraDTO)}
          sauces={menu.sauces.map(toSauceDTO)}
        />
      </div>
    </section>
  );
}
