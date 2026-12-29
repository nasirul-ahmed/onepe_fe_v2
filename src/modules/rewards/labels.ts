import { formatDate } from "@/lib/dates";
import { formatRupees } from "@/lib/money";
import type { CardFace, InvitedFriend, RewardTrigger } from "@/services/rewards.service";

const DAY_MS = 24 * 60 * 60 * 1000;
/** From here on a card is shown as urgent. */
const LAST_DAYS = 7;

/** Why the user got a card. */
export const TRIGGER_LABELS: Record<RewardTrigger, string> = {
  FIRST_RECHARGE: "For your first recharge",
  FIRST_TOPUP: "For your first top-up",
};

/** "₹5", for the round amounts of rewards. */
export const rupeesFromPaise = (paise: number) => formatRupees(paise / 100);

export const prizeName = (card: CardFace) =>
  card.kind === "cash" ? rupeesFromPaise(card.amountPaise) : [card.title, card.brandName].filter(Boolean).join(", ");

/** How long a card can still be scratched: "Last day", "3 days left" or "Until 11 Feb 2027". */
export function timeLeft(expiresAt: string, now = Date.now()): { text: string; isUrgent: boolean } {
  const days = Math.floor((Date.parse(expiresAt) - now) / DAY_MS);
  if (days > LAST_DAYS) return { text: `Until ${formatDate(expiresAt)}`, isUrgent: false };
  if (days < 1) return { text: "Less than a day left", isUrgent: true };
  return { text: `${days} ${days === 1 ? "day" : "days"} left`, isUrgent: true };
}

/** What is happening with an invited friend, in the inviter's words. */
export function friendStatus(friend: InvitedFriend): string {
  switch (friend.status) {
    case "waiting":
      return `Waiting for a first payment of ${rupeesFromPaise(friend.minPaymentPaise)} by ${formatDate(friend.payBefore)}`;
    case "earned":
      return "Earned. The money is on its way";
    case "paid":
      return "Paid to your wallet";
    case "expired":
      return "No payment in time";
    case "refused":
      return "Not eligible for a reward";
    case "not_paid":
      return friend.isLimitReached ? "Your reward limit was reached" : "Not eligible for a reward";
  }
}
