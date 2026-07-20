import { Hero } from "@/components/home/Hero";
import { OrderOnlineCTA } from "@/components/home/OrderOnlineCTA";
import { Ticker } from "@/components/home/Ticker";
import { RestaurantJsonLd } from "@/components/home/RestaurantJsonLd";
import { ExtrasSection } from "@/components/menu/ExtrasSection";
import { NapojeSection } from "@/components/menu/NapojeSection";
import { PierogiSection } from "@/components/menu/PierogiSection";
import { PizzaMenuSection } from "@/components/menu/PizzaMenuSection";
import { PrzystawkiSection } from "@/components/menu/PrzystawkiSection";
import { getMenu } from "@/lib/menu";
import { getSettings } from "@/lib/settings";

export default async function HomePage() {
  const [menu, settings] = await Promise.all([getMenu(), getSettings()]);

  const pizzaCategories = menu.categories.filter((c) => c.type === "PIZZA");
  const pierogi = menu.categories.find((c) => c.type === "PIEROGI");
  const przystawki = menu.categories.find((c) => c.type === "PRZYSTAWKA");
  const napoje = menu.categories.find((c) => c.type === "NAPOJ");

  return (
    <>
      <RestaurantJsonLd settings={settings} />
      {settings.homeMessage && (
        <div className="border-b border-linia/70 bg-ser/25">
          <p className="mx-auto max-w-6xl px-4 py-3 text-center font-semibold sm:px-6">
            {settings.homeMessage}
          </p>
        </div>
      )}
      <Hero />
      <Ticker />
      <PizzaMenuSection
        categories={pizzaCategories}
        extras={menu.extras}
        sauces={menu.sauces}
      />
      <ExtrasSection
        extras={menu.extras}
        sauces={menu.sauces}
        sizes={menu.sizes}
      />
      {pierogi && <PierogiSection category={pierogi} />}
      {przystawki && <PrzystawkiSection category={przystawki} />}
      {napoje && <NapojeSection category={napoje} />}
      <OrderOnlineCTA settings={settings} />
    </>
  );
}
