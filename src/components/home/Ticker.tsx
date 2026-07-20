const TICKER_ITEMS = [
  "Pizza z pieca",
  "Gruby albo cienki spód",
  "Pierogi z pieca",
  "Sezonowe smaki",
  "Płatność kartą",
  "Dostawa i odbiór osobisty",
];

/**
 * Dekoracyjny pasek przewijany między sekcjami. Treść zdublowana dla
 * pętli; ukryty przed czytnikami (informacje są w sekcjach niżej).
 * Przy prefers-reduced-motion pasek stoi w miejscu.
 */
export function Ticker() {
  return (
    <div
      aria-hidden="true"
      className="ticker overflow-hidden border-y border-linia/70 bg-tekst py-3 text-tlo"
    >
      <div className="ticker-track flex items-center">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center">
            {TICKER_ITEMS.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="flex items-center gap-6 pr-6 text-sm font-bold tracking-[0.15em] whitespace-nowrap uppercase"
              >
                {item}
                <span className="text-pomidor">●</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
