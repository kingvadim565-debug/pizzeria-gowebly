import type { Metadata } from "next";
import { RESTAURANT } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Polityka prywatności",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="prose-custom mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <h1 className="font-display text-4xl font-bold tracking-tight">
        Polityka prywatności
      </h1>

      <div className="mt-8 space-y-8 leading-relaxed text-tekst">
        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            1. Administrator danych
          </h2>
          <p>
            Administratorem danych osobowych jest{" "}
            <strong>[UZUPEŁNIJ_DANE_ADMINISTRATORA — nazwa firmy, NIP]</strong>,
            prowadzący {RESTAURANT.name}, {RESTAURANT.street},{" "}
            {RESTAURANT.postalCode} {RESTAURANT.city}. Kontakt:{" "}
            <strong>[UZUPEŁNIJ_TELEFON]</strong> lub{" "}
            <strong>[UZUPEŁNIJ_EMAIL]</strong>.
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            2. Jakie dane przetwarzamy i po co
          </h2>
          <p>
            Przy zamówieniu online przetwarzamy: imię, numer telefonu,
            opcjonalnie adres e-mail, adres dostawy (przy wyborze dostawy) oraz
            treść uwag do zamówienia. Dane są przetwarzane wyłącznie w celu
            przyjęcia i realizacji zamówienia (art. 6 ust. 1 lit. b RODO —
            wykonanie umowy).
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            3. Jak długo przechowujemy dane
          </h2>
          <p>
            Dane zamówień przechowujemy przez okres niezbędny do realizacji
            zamówienia oraz rozpatrzenia ewentualnych reklamacji, a następnie
            przez okres wymagany przepisami prawa (np. podatkowymi). Dane nie
            są wykorzystywane do celów marketingowych.
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            4. Komu przekazujemy dane
          </h2>
          <p>
            Dane nie są sprzedawane ani udostępniane podmiotom trzecim, poza
            dostawcą hostingu, na którym działa strona (powierzenie
            przetwarzania). Strona osadza mapę Google — otwarcie mapy podlega
            polityce prywatności Google.
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            5. Twoje prawa
          </h2>
          <p>
            Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia,
            ograniczenia przetwarzania oraz wniesienia skargi do Prezesa Urzędu
            Ochrony Danych Osobowych. W sprawach dotyczących danych skontaktuj
            się z nami telefonicznie lub e-mailowo (dane w pkt 1).
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            6. Pliki cookie i localStorage
          </h2>
          <p>
            Strona nie używa cookies śledzących ani analitycznych. Używamy
            wyłącznie technicznego zapisu koszyka w pamięci przeglądarki
            (localStorage) oraz — w panelu administracyjnym — niezbędnego
            cookie sesji administratora.
          </p>
        </section>
      </div>
    </article>
  );
}
