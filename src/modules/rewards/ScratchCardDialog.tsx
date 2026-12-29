"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import { Loader2 } from "lucide-react";
import Button from "@/components/Button";
import { useScratchCard } from "@/hooks/useRewards";
import { API_ERROR_CODES, getApiError, getGeneralErrorMessage } from "@/lib/apiError";
import { formatDateTime } from "@/lib/dates";
import type { RevealedCard, RewardCard } from "@/services/rewards.service";
import { useAppStore } from "@/store/app-store";
import PrizeDetails from "./PrizeDetails";
import PrizeFace from "./PrizeFace";
import ScratchSurface from "./ScratchSurface";
import { prizeName, TRIGGER_LABELS } from "./labels";

/** One card, opened by scratching or with the button. The prize comes from the server on the first touch. */
export default function ScratchCardDialog({ card }: { card: RewardCard }) {
  const closeModal = useAppStore((state) => state.closeModal);
  const { mutate, isPending, error, reset } = useScratchCard();
  const [prize, setPrize] = useState<RevealedCard | null>(card.scratchedAt ? card : null);
  const [isScratched, setIsScratched] = useState(!!card.scratchedAt);
  const isOpen = isScratched && !!prize;
  const apiError = error && getApiError(error);
  // Expired, or refused by staff: trying again won't help.
  const hasExpired = apiError?.code === API_ERROR_CODES.REWARD_EXPIRED;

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
      <div className="text-center text-sm text-on-surface-variant">
        <p>{TRIGGER_LABELS[card.trigger]}</p>
        {!isOpen && !hasExpired && <p className="font-medium">Scratch it before {formatDateTime(card.expiresAt)}</p>}
      </div>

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
          <p className="text-sm text-on-surface-variant">{isPending ? "Opening..." : `Scratch the card to get ${prizeName(card)}`}</p>
        )}
      </div>

      {apiError && (
        <Alert severity="error">
          {getGeneralErrorMessage(apiError) ?? apiError.message ?? "Couldn't open this card."}
          {!hasExpired && " Your prize is safe."}
        </Alert>
      )}

      {isOpen && <PrizeDetails card={prize} />}
      {isOpen || hasExpired ? (
        <Button variant="outline" onClick={closeModal}>
          {isOpen ? "Done" : "Back to rewards"}
        </Button>
      ) : (
        <Button variant="outline" onClick={reveal} disabled={isPending}>
          {error ? "Try again" : "Reveal without scratching"}
        </Button>
      )}
    </div>
  );
}
