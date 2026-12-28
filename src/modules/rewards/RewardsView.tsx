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
import { useRewards } from "@/hooks/useRewards";
import { formatPaise } from "@/lib/money";
import type { RewardCard } from "@/services/rewards.service";
import PrizeFace from "./PrizeFace";
import { TRIGGER_LABELS } from "./labels";
import { useOpenCard } from "./useOpenCard";

function CardTile({ card, onOpen }: { card: RewardCard; onOpen: () => void }) {
  return (
    <ButtonBase
      onClick={onOpen}
      className="aspect-square w-full overflow-hidden rounded-3xl border border-outline-variant bg-surface shadow-elevation-1"
    >
      {card.scratchedAt ? (
        <PrizeFace card={card} />
      ) : (
        <span className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary p-3 text-center text-on-primary">
          <Gift size={36} aria-hidden="true" />
          <span className="text-sm font-semibold">Tap to scratch</span>
          <span className="text-xs">{TRIGGER_LABELS[card.trigger]}</span>
        </span>
      )}
    </ButtonBase>
  );
}

/** Everything the user has won, unopened cards first. */
export default function RewardsView() {
  const { navigate } = useNavigation();
  const { data, isError, isFetching, refetch } = useRewards();
  const openCard = useOpenCard();
  const cards = [...(data?.items ?? [])].sort((a, b) => Number(!!a.scratchedAt) - Number(!!b.scratchedAt));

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
          message="No scratch cards yet. Your first top-up and first recharge can each win you one."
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
            Invite friends and earn for each one who joins.
          </p>
          <Button variant="outline" size="sm" onClick={() => navigate(ROUTE_PATHS.INVITE)}>
            Invite
          </Button>
        </Card>
      </div>
    </ContentLayout>
  );
}
