"use client";

import ButtonBase from "@mui/material/ButtonBase";
import { ChevronRight, Gift } from "lucide-react";
import { useNewCards } from "@/hooks/useRewards";
import { prizeName } from "./labels";
import { useOpenCard } from "./useOpenCard";

/** The card is given just after the payment, so look for it for a short while. */
const CHECK_FOR_MS = 9_000;

/** "You won a scratch card", shown after a payment that earned one. Nothing otherwise. */
export default function RewardPrompt() {
  const { data } = useNewCards(CHECK_FOR_MS);
  const openCard = useOpenCard();
  const card = data?.items.find((item) => item.status === "ready");
  if (!card) return null;

  return (
    <div role="status">
      <ButtonBase
        onClick={() => openCard(card)}
        className="flex w-full items-center gap-3 rounded-2xl bg-primary-container p-4 text-left text-on-primary-container"
      >
        <Gift size={28} aria-hidden="true" className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">You won a scratch card!</span>
          <span className="block text-sm">{`Tap to get ${prizeName(card)}`}</span>
        </span>
        <ChevronRight size={20} aria-hidden="true" className="shrink-0" />
      </ButtonBase>
    </div>
  );
}
