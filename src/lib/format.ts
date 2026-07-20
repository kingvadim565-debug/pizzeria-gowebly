const zlFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  minimumFractionDigits: 2,
});

/** Formatuje grosze jako polską cenę, np. 2500 → „25,00 zł”. */
export function formatGr(grosze: number): string {
  return zlFormatter.format(grosze / 100);
}
