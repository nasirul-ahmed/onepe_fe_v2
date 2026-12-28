import httpClient from "@/lib/clients/httpClient";

export type RewardTrigger = "FIRST_RECHARGE" | "FIRST_TOPUP";

/** The server doesn't say what is inside until the card is scratched. */
export interface HiddenCard {
  id: string;
  trigger: RewardTrigger;
  createdAt: string;
  scratchedAt: null;
}

export interface RevealedCard {
  id: string;
  trigger: RewardTrigger;
  createdAt: string;
  scratchedAt: string;
  /** cash: already in the wallet. brand: a voucher, offer or coupon. */
  kind: "cash" | "brand";
  /** PAISE. */
  amountPaise: number;
  title: string;
  brandName: string | null;
  brandLogoUrl: string | null;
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
}

export interface Invites {
  code: string;
  link: string;
  /** PAISE for each new user, or 0 while invites pay nothing. */
  rewardPaise: number;
  /** Paid invites per month. */
  monthlyLimit: number;
  friendsJoined: number;
  earnedPaise: number;
  /** A new account may still say who invited it. */
  canClaim: boolean;
  friends: { name: string; joinedAt: string; rewardPaise: number }[];
}

export const getRewards = async () => (await httpClient.get<Rewards>("/rewards")).data;

/** Opens the card and pays its cash. Safe to repeat: the server pays once and gives the same answer. */
export const scratchCard = async (id: string) => (await httpClient.post<RevealedCard>(`/rewards/${id}/scratch`)).data;

export const getInvites = async () => (await httpClient.get<Invites>("/invites/me")).data;

export const claimInvite = async (code: string) => {
  await httpClient.post("/invites/claim", { code });
};
