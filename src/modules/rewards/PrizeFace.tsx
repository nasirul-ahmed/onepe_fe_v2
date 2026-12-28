"use client";

import { useState } from "react";
import { Gift } from "lucide-react";
import { formatRupees } from "@/lib/money";
import type { RevealedCard } from "@/services/rewards.service";

/** The front of an opened card: how much, or which brand. */
export default function PrizeFace({ card }: { card: RevealedCard }) {
  const [hasLogoFailed, setHasLogoFailed] = useState(false);
  const isCash = card.kind === "cash";

  return (
    <span className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-primary-container p-3 text-center text-on-primary-container">
      {card.brandLogoUrl && !hasLogoFailed ? (
        // Decorative: the brand's name is below. next/image adds nothing in a static export.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={card.brandLogoUrl}
          alt=""
          onError={() => setHasLogoFailed(true)}
          className="h-[44px] w-[44px] rounded-xl bg-white object-contain p-1"
        />
      ) : (
        <span className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-primary text-on-primary">
          <Gift size={24} aria-hidden="true" />
        </span>
      )}
      {isCash && <span className="text-xs font-medium">You won</span>}
      <span className={isCash ? "text-3xl font-bold tabular-nums" : "break-words font-bold"}>
        {isCash ? formatRupees(card.amountPaise / 100) : card.title}
      </span>
      {card.brandName && <span className="break-words text-xs">{card.brandName}</span>}
    </span>
  );
}
