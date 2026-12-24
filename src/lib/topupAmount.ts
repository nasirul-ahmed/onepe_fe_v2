import { formatRupees } from "./money";

/** Top-up amounts are typed in rupees. The limits mirror the backend, which still enforces them. */
export const MIN_TOPUP_RUPEES = 1;
export const MAX_TOPUP_RUPEES = 50_000;

const RUPEE_AMOUNT = /^\d+(\.\d{1,2})?$/;
/** What may be typed on the way to a valid amount: "10", "10.", "10.5". */
const RUPEE_AMOUNT_IN_PROGRESS = /^\d*(\.\d{0,2})?$/;

export const TOPUP_LIMITS_TEXT = `Between ${formatRupees(MIN_TOPUP_RUPEES)} and ${formatRupees(MAX_TOPUP_RUPEES)}`;

export const canTypeAmount = (text: string) => RUPEE_AMOUNT_IN_PROGRESS.test(text);

/** Why this amount can't be added, or undefined when it can. */
export function getAmountError(amount: string): string | undefined {
  const rupees = Number(amount);
  if (rupees > MAX_TOPUP_RUPEES) return `You can add up to ${formatRupees(MAX_TOPUP_RUPEES)} at a time.`;
  if (!RUPEE_AMOUNT.test(amount) || rupees < MIN_TOPUP_RUPEES) {
    return `Enter an amount of ${formatRupees(MIN_TOPUP_RUPEES)} or more.`;
  }
}
