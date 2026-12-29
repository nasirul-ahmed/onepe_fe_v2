import httpClient from "@/lib/clients/httpClient";

export type RewardTrigger = "FIRST_RECHARGE" | "FIRST_TOPUP";

/** What is known about any card. */
export interface CardFace {
  id: string;
  trigger: RewardTrigger;
  status: "ready" | "opened" | "expired" | "refused";
  createdAt: string;
  /** Can be scratched before this moment. */
  expiresAt: string;
  /** cash: money for the wallet. brand: a voucher, offer or coupon. */
  kind: "cash" | "brand";
  /** PAISE. */
  amountPaise: number;
  title: string;
  brandName: string | null;
  brandLogoUrl: string | null;
}

/** Not scratched. The server keeps a coupon's code and terms until it is. */
export interface HiddenCard extends CardFace {
  scratchedAt: null;
}

export interface RevealedCard extends CardFace {
  scratchedAt: string;
  terms: string | null;
  redeemUrl: string | null;
  couponCode: string | null;
  validUntil: string | null;
}

export type RewardCard = HiddenCard | RevealedCard;

export interface Rewards {
  items: RewardCard[];
  toScratch: number;
  /** PAISE won from scratch cards. */
  wonPaise: number;
  rules: { cardDays: number; yearlyLimitPaise: number };
}

export interface InvitedFriend {
  name: string;
  joinedAt: string;
  /** The reward comes after the friend's first payment, see `friendStatus`. */
  status: "waiting" | "earned" | "paid" | "not_paid" | "expired" | "refused";
  /** PAISE promised, or paid. */
  rewardPaise: number;
  minPaymentPaise: number;
  payBefore: string;
  isLimitReached: boolean;
}

export interface Invites {
  code: string;
  link: string;
  /** PAISE for each friend, or 0 while invites pay nothing. */
  rewardPaise: number;
  /** PAISE. The smallest first payment of a friend that counts. */
  minPaymentPaise: number;
  /** How long a friend has to make it after joining. */
  payWindowDays: number;
  /** Paid invites per month. */
  monthlyLimit: number;
  friendsJoined: number;
  earnedPaise: number;
  /** A new account may still say who invited it. */
  canClaim: boolean;
  friends: InvitedFriend[];
}

export const getRewards = async () => (await httpClient.get<Rewards>("/rewards")).data;

/** Opens the card and pays its cash. Safe to repeat: the server pays once and gives the same answer. */
export const scratchCard = async (id: string) => (await httpClient.post<RevealedCard>(`/rewards/${id}/scratch`)).data;

export const getInvites = async () => (await httpClient.get<Invites>("/invites/me")).data;

export const claimInvite = async (code: string) => {
  await httpClient.post("/invites/claim", { code });
};
