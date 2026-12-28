"use client";

import { Copy, ExternalLink, Wallet } from "lucide-react";
import Button from "@/components/Button";
import { copyText } from "@/lib/share";
import { formatDate } from "@/lib/dates";
import { useAppStore } from "@/store/app-store";
import type { RevealedCard } from "@/services/rewards.service";

/** How to use a prize: a coupon with its code, link and terms, or money that is already in the wallet. */
export default function PrizeDetails({ card }: { card: RevealedCard }) {
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  if (card.kind === "cash") {
    return (
      <p className="flex items-center justify-center gap-2 text-sm text-on-surface-variant">
        <Wallet size={18} aria-hidden="true" className="shrink-0" />
        Added to your wallet
      </p>
    );
  }

  const copyCode = async () => {
    const isCopied = await copyText(card.couponCode ?? "");
    showSnackbar(isCopied ? "Code copied" : "Couldn't copy. Press and hold the code to select it.");
  };

  return (
    <div className="flex flex-col gap-3">
      {card.couponCode && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-outline p-2 pl-4">
          <span className="min-w-0 flex-1 select-text break-all text-lg font-bold tracking-wider text-on-surface">
            {card.couponCode}
          </span>
          <Button size="sm" icon={Copy} className="text-primary" onClick={copyCode}>
            Copy
          </Button>
        </div>
      )}
      {card.redeemUrl && (
        <Button
          variant="primary"
          icon={ExternalLink}
          onClick={() => window.open(card.redeemUrl!, "_blank", "noopener,noreferrer")}
        >
          {`Use at ${card.brandName}`}
        </Button>
      )}
      {card.validUntil && (
        <p className="text-sm font-medium text-on-surface">{`Valid until ${formatDate(card.validUntil)}`}</p>
      )}
      {card.terms && <p className="whitespace-pre-line text-sm text-on-surface-variant">{card.terms}</p>}
    </div>
  );
}
