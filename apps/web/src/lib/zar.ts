// South African Rand formatting. All monetary values in Qagela are stored as
// integer cents to avoid floating-point rounding errors.

const ZAR_FORMATTER = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format an amount given in cents, e.g. 12345 -> "R 123.45". */
export function formatZAR(cents: number): string {
  return ZAR_FORMATTER.format(cents / 100);
}

/** Convert a decimal rand amount into integer cents. */
export function toCents(rand: number): number {
  return Math.round(rand * 100);
}