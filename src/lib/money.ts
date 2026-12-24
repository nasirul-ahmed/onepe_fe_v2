/**
 * Money units from the backend (see docs/m4-money-units.md):
 * - PAISE (integer): wallet balance (`/wallet/balance`), transactions, top-up history, top-up order `amount`.
 * - RUPEES: plan prices, recharge/service-order amounts, and the amount the user types for a top-up.
 * Format paise only through this helper; never divide by 100 inline.
 */

const RUPEE_GROUPING = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/**
 * Integer paise → display text with exactly 2 decimals and Indian grouping:
 * 50000 → "₹500.00", 5000000 → "₹50,000.00", -23900 → "-₹239.00".
 * Integer arithmetic only, so no floating-point rounding surprises.
 */
export function formatPaise(paise: number, options: { symbol?: boolean } = {}): string {
  const { symbol = true } = options;
  if (!Number.isFinite(paise)) return symbol ? "₹—" : "—";

  const whole = Math.round(paise); // amounts are integers; guard against stray floats
  const sign = whole < 0 ? "-" : "";
  const abs = Math.abs(whole);
  const rupees = RUPEE_GROUPING.format(Math.floor(abs / 100));
  const fraction = String(abs % 100).padStart(2, "0");

  return `${sign}${symbol ? "₹" : ""}${rupees}.${fraction}`;
}

/** Rupees → display text, with paise only when there are some: 399 → "₹399", 399.5 → "₹399.50". */
export function formatRupees(rupees: number): string {
  if (!Number.isFinite(rupees)) return "₹—";
  const minimumFractionDigits = Number.isInteger(rupees) ? 0 : 2;
  return `₹${rupees.toLocaleString("en-IN", { minimumFractionDigits, maximumFractionDigits: 2 })}`;
}
