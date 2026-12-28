import { MODAL_TYPES, useAppStore } from "@/store/app-store";
import type { RewardCard } from "@/services/rewards.service";

/** Opens a scratch card, or an opened card's prize, in the app's dialog. */
export function useOpenCard() {
  const openModal = useAppStore((state) => state.openModal);
  return (card: RewardCard) =>
    openModal(MODAL_TYPES.SCRATCH_CARD, { title: card.scratchedAt ? "Your reward" : "Scratch card", size: "sm", card });
}
