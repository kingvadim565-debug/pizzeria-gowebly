import { Hero } from "@/components/home/Hero";
import { RestaurantJsonLd } from "@/components/home/RestaurantJsonLd";
import { MenuSection } from "@/components/menu/MenuSection";
import { getMenu } from "@/lib/menu";
import { toExtraDTO, toPizzaDTO, toSauceDTO } from "@/lib/menu-dto";
import { photoSlug } from "@/lib/pizza-photo";
import { getSettings } from "@/lib/settings";

/** Kawałki na zdjęciu osemka.webp, od góry zgodnie z zegarem. */
const SLICES = [
  "margherita",
  "morska",
  "meksykanska",
  "gorgonzola",
  "hawajska",
  "buffalo",
  "wegetarianska",
  "sezonowa-z-frytkami",
];

export default async function HomePage() {
  const [menu, settings] = await Promise.all([getMenu(), getSettings()]);

  const pizzas = menu.categories
    .filter((category) => category.type === "PIZZA")
    .flatMap((category) => category.items);
  const slices = SLICES.map((slug) => {
    const pizza = pizzas.find((item) => photoSlug(item.imagePath) === slug);
    return pizza ? toPizzaDTO(pizza) : null;
  });

  return (
    <>
      <RestaurantJsonLd settings={settings} />
      {settings.homeMessage && (
        <p className="bg-ser/30 px-4 py-3 text-center font-semibold">
          {settings.homeMessage}
        </p>
      )}
      <Hero
        slices={slices}
        total={pizzas.length}
        extras={menu.extras.map(toExtraDTO)}
        sauces={menu.sauces.map(toSauceDTO)}
        settings={settings}
      />
      <MenuSection menu={menu} settings={settings} />
    </>
  );
}
