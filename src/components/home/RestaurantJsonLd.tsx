import { DEMO, RESTAURANT, SITE_URL } from "@/lib/constants";
import type { SiteSettings } from "@/lib/settings";

/**
 * Dane strukturalne schema.org/Restaurant.
 * Jedyne dopuszczone użycie dangerouslySetInnerHTML w projekcie:
 * treść to JSON.stringify naszych danych z eskejpowaniem „<” (<),
 * co uniemożliwia wstrzyknięcie znacznika — wzorzec zalecany w
 * dokumentacji Next.js dla JSON-LD.
 */
export function RestaurantJsonLd({ settings }: { settings: SiteSettings }) {
  // Lokal pokazowy nie istnieje, więc nie zgłaszamy go wyszukiwarkom.
  if (DEMO) return null;

  const data = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: RESTAURANT.name,
    servesCuisine: "Pizza",
    paymentAccepted: "Cash, Credit Card",
    telephone: settings.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: RESTAURANT.street,
      postalCode: RESTAURANT.postalCode,
      addressLocality: RESTAURANT.city,
      addressCountry: "PL",
    },
    openingHours: settings.hours,
    url: SITE_URL,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
