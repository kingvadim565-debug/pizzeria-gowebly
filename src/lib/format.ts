const zlFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  minimumFractionDigits: 2,
});

/** Formatuje grosze jako polską cenę, np. 2500 → „25,00 zł”. */
export function formatGr(grosze: number): string {
  return zlFormatter.format(grosze / 100);
}

/** Krótka cena do list: pełne złote bez groszy, np. 2500 → „25 zł”. */
export function formatShort(grosze: number): string {
  return grosze % 100 === 0 ? `${grosze / 100} zł` : formatGr(grosze);
}

/** „1 pizza”, „3 pizze”, „30 pizz”. */
export function pizzaCount(n: number): string {
  if (n === 1) return "1 pizza";
  const few = n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14);
  return `${n} ${few ? "pizze" : "pizz"}`;
}
