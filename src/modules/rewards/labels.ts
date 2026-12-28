import type { RewardTrigger } from "@/services/rewards.service";

/** Why the user got a card. */
export const TRIGGER_LABELS: Record<RewardTrigger, string> = {
  FIRST_RECHARGE: "For your first recharge",
  FIRST_TOPUP: "For your first top-up",
};
