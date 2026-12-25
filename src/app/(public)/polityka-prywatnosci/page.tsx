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
            1. Kto prowadzi tę stronę
          </h2>
          <p>
            To strona pokazowa przygotowana przez GoWebly. {RESTAURANT.name} nie
            sprzedaje przez nią jedzenia, a zamówienia są próbne. Administratorem
            danych jest GoWebly, pełne dane i kontakt znajdziesz w{" "}
            <a
              href="https://www.gowebly.pl/polityka-prywatnosci"
              className="font-bold text-pomidor-hover underline underline-offset-4"
            >
              polityce prywatności GoWebly
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            2. Dane z formularza zamówienia
          </h2>
          <p>
            Formularz prosi o imię, telefon i adres, żeby pokazać, jak działa
            prawdziwa strona. Tych danych nie zapisujemy: w zamówieniu próbnym
            zostaje tylko lista produktów.
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            3. Dane techniczne
          </h2>
          <p>
            Adres IP trzymamy przez chwilę w pamięci serwera, żeby zablokować
            masowe wysyłanie zamówień. Widzi go też dostawca hostingu, na którym
            działa strona. W stopce jest mapa Google, a jej użycie podlega
            polityce prywatności Google.
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            4. Twoje prawa
          </h2>
          <p>
            Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia,
            ograniczenia przetwarzania oraz wniesienia skargi do Prezesa Urzędu
            Ochrony Danych Osobowych. Napisz na{" "}
            <a
              href="mailto:kontakt@gowebly.pl"
              className="font-bold text-pomidor-hover underline underline-offset-4"
            >
              kontakt@gowebly.pl
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display mb-2 text-2xl font-bold">
            5. Pliki cookie i localStorage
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
