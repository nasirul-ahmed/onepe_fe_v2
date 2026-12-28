"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import { Loader2 } from "lucide-react";
import Button from "@/components/Button";
import { useScratchCard } from "@/hooks/useRewards";
import { getApiError, getGeneralErrorMessage } from "@/lib/apiError";
import type { RevealedCard, RewardCard } from "@/services/rewards.service";
import { useAppStore } from "@/store/app-store";
import PrizeDetails from "./PrizeDetails";
import PrizeFace from "./PrizeFace";
import ScratchSurface from "./ScratchSurface";
import { TRIGGER_LABELS } from "./labels";

/** One card, opened by scratching or with the button. The prize comes from the server on the first touch. */
export default function ScratchCardDialog({ card }: { card: RewardCard }) {
  const closeModal = useAppStore((state) => state.closeModal);
  const { mutate, isPending, error, reset } = useScratchCard();
  const [prize, setPrize] = useState<RevealedCard | null>(card.scratchedAt ? card : null);
  const [isScratched, setIsScratched] = useState(!!card.scratchedAt);
  const isOpen = isScratched && !!prize;

  const open = () => {
    if (prize || isPending) return;
    reset();
    mutate(card.id, { onSuccess: setPrize });
  };
  const reveal = () => {
    setIsScratched(true);
    open();
  };

  return (
    <div className="flex flex-col gap-4 pb-3 pt-2">
      <p className="text-center text-sm text-on-surface-variant">{TRIGGER_LABELS[card.trigger]}</p>

      <div className="relative mx-auto aspect-square w-full max-w-[15rem] overflow-hidden rounded-3xl">
        {prize && <PrizeFace card={prize} />}
        {!prize && isScratched && (
          <span className="flex h-full items-center justify-center">
            {isPending && <Loader2 size={28} className="animate-spin text-primary" aria-hidden="true" />}
          </span>
        )}
        {!card.scratchedAt && (
          <ScratchSurface onStart={open} onScratched={reveal} isCleared={isScratched && (isPending || !!prize)} />
        )}
      </div>

      <div role="status" className="text-center">
        {isOpen && (
          <span className="sr-only">
            {prize.kind === "cash" ? prize.title : `${prize.title} from ${prize.brandName}`}
          </span>
        )}
        {!isOpen && !error && (
          <p className="text-sm text-on-surface-variant">{isPending ? "Opening..." : "Scratch the card to see your prize"}</p>
        )}
      </div>

      {error && (
        <Alert severity="error">
          {getGeneralErrorMessage(getApiError(error)) ?? getApiError(error).message ?? "Couldn't open this card."} Your
          prize is safe.
        </Alert>
      )}

      {isOpen ? (
        <>
          <PrizeDetails card={prize} />
          <Button variant="outline" onClick={closeModal}>
            Done
          </Button>
        </>
      ) : (
        <Button variant="outline" onClick={reveal} disabled={isPending}>
          {error ? "Try again" : "Reveal without scratching"}
        </Button>
      )}
    </div>
  );
}
