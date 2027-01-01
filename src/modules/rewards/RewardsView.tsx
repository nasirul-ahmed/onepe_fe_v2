"use client";

import ButtonBase from "@mui/material/ButtonBase";
import Card from "@mui/material/Card";
import { Gift, UserPlus } from "lucide-react";
import Button from "@/components/Button";
import ContentLayout from "@/components/ContentLayout";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import SectionHeader from "@/components/SectionHeader";
import SkeletonList from "@/components/SkeletonList";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useInvites, useRewards } from "@/hooks/useRewards";
import { formatPaise } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { RewardCard } from "@/services/rewards.service";
import PrizeFace from "./PrizeFace";
import { prizeName, timeLeft } from "./labels";
import { useOpenCard } from "./useOpenCard";

const TILE = "aspect-square w-full overflow-hidden rounded-3xl border border-outline-variant";

function CardTile({ card, onOpen }: { card: RewardCard; onOpen: () => void }) {
  if (card.status === "expired" || card.status === "refused") {
    return (
      <div className={cn(TILE, "flex flex-col items-center justify-center gap-2 bg-surface-variant p-3 text-center text-on-surface-variant")}>
        <Gift size={28} aria-hidden="true" />
        <span className="line-clamp-2 shrink-0 break-words text-sm font-semibold">{prizeName(card)}</span>
        <span className="text-xs">{card.status === "expired" ? "Expired" : "No longer available"}</span>
      </div>
    );
  }
  const { text, isUrgent } = timeLeft(card.expiresAt);
  return (
    <ButtonBase onClick={onOpen} className={cn(TILE, "bg-surface shadow-elevation-1")}>
      {card.scratchedAt ? (
        <PrizeFace card={card} />
      ) : (
        <span className="flex h-full w-full flex-col items-center justify-center gap-1 bg-primary p-3 text-center text-on-primary">
          <Gift size={32} aria-hidden="true" />
          <span className={cn("line-clamp-2 shrink-0 break-words font-bold", card.kind === "cash" ? "text-lg" : "text-sm leading-tight")}>{prizeName(card)}</span>
          <span className="text-sm font-semibold">Tap to scratch</span>
          <span className={cn("text-xs", isUrgent && "rounded-full bg-on-primary px-2 py-0.5 font-bold text-primary")}>{text}</span>
        </span>
      )}
    </ButtonBase>
  );
}

/** Cards to scratch first, the one that expires soonest on top; then opened ones, then ended ones. */
const ORDER: Record<RewardCard["status"], number> = { ready: 0, opened: 1, expired: 2, refused: 2 };
const byUrgency = (a: RewardCard, b: RewardCard) =>
  ORDER[a.status] - ORDER[b.status] || (a.status === "ready" ? Date.parse(a.expiresAt) - Date.parse(b.expiresAt) : 0);

/** Everything the user has won. */
export default function RewardsView() {
  const { navigate } = useNavigation();
  const { data, isError, isFetching, refetch } = useRewards();
  const { data: invites } = useInvites();
  const openCard = useOpenCard();
  const cards = [...(data?.items ?? [])].sort(byUrgency);

  const renderCards = () => {
    if (!data) {
      return isError ? (
        <ErrorState message="Couldn't load your rewards." onRetry={() => refetch()} isRetrying={isFetching} />
      ) : (
        <SkeletonList count={3} />
      );
    }
    if (cards.length === 0) {
      return (
        <EmptyState
          icon={Gift}
          message="No scratch cards yet. While an offer is running, your first top-up and first recharge can each win you one."
          action={
            <Button variant="outline" onClick={() => navigate(ROUTE_PATHS.SERVICES)}>
              See services
            </Button>
          }
        />
      );
    }
    return (
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
        {cards.map((card) => (
          <li key={card.id}>
            <CardTile card={card} onOpen={() => openCard(card)} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <ContentLayout>
      <div className="flex flex-col gap-6">
        {data && (
          <div className="flex items-center gap-4 rounded-2xl bg-primary p-5 text-on-primary shadow-elevation-1">
            <div className="min-w-0 flex-1">
              {data.wonPaise > 0 ? (
                <>
                  <p className="text-sm font-medium">Won with scratch cards</p>
                  <p className="break-words text-3xl font-bold tabular-nums">{formatPaise(data.wonPaise)}</p>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold">Scratch and win</p>
                  <p className="text-sm font-medium">Wallet money and offers from brands</p>
                </>
              )}
            </div>
            <Gift size={40} aria-hidden="true" className="shrink-0" />
          </div>
        )}

        <section className="flex flex-col gap-3">
          <SectionHeader title="Scratch cards" />
          {renderCards()}
        </section>

        <Card className="flex flex-wrap items-center gap-3 p-4">
          <UserPlus size={24} aria-hidden="true" className="shrink-0 text-primary" />
          <p className="min-w-0 flex-1 basis-40 text-sm font-medium text-on-surface">
            {invites?.rewardPaise ? "Invite friends and earn when they start paying with OnePe." : "Share OnePe with your friends."}
          </p>
          <Button variant="outline" size="sm" onClick={() => navigate(ROUTE_PATHS.INVITE)}>
            Invite
          </Button>
        </Card>

        <Button className="text-primary" onClick={() => navigate(ROUTE_PATHS.REWARD_RULES)}>
          How rewards work
        </Button>
      </div>
    </ContentLayout>
  );
}
