"use client";

import ButtonBase from "@mui/material/ButtonBase";
import { Gift, type LucideIcon, UserPlus } from "lucide-react";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useInvites, useRewards } from "@/hooks/useRewards";
import { formatPaise, formatRupees } from "@/lib/money";
import { cn } from "@/lib/utils";
import { timeLeft } from "@/modules/rewards/labels";

interface TileProps {
  icon: LucideIcon;
  title: string;
  text: string;
  isHighlighted?: boolean;
  onClick: () => void;
}

function Tile({ icon: Icon, title, text, isHighlighted, onClick }: TileProps) {
  return (
    <ButtonBase
      onClick={onClick}
      className={cn(
        "flex h-full w-full flex-col items-start justify-start gap-2 rounded-2xl p-4 text-left",
        isHighlighted ? "bg-primary text-on-primary" : "bg-primary-container text-on-primary-container",
      )}
    >
      <Icon size={24} aria-hidden="true" />
      <span className="min-w-0">
        <span className="block break-words text-sm font-bold">{title}</span>
        <span className="block break-words text-xs">{text}</span>
      </span>
    </ButtonBase>
  );
}

/** Rewards and invites on Home, for signed-in users. A failed request only makes the texts more general. */
export default function RewardsStrip() {
  const { navigate } = useNavigation();
  const { data: rewards } = useRewards();
  const { data: invites } = useInvites();
  const toScratch = rewards?.toScratch ?? 0;
  const wonPaise = rewards?.wonPaise ?? 0;
  const nextToExpire = rewards?.items
    .filter((card) => card.status === "ready")
    .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt))[0];
  const deadline = nextToExpire && timeLeft(nextToExpire.expiresAt);
  const scratchText = deadline?.isUrgent ? `${deadline.text}: scratch now` : "Tap to open them";

  return (
    <div className="grid grid-cols-2 gap-3">
      <Tile
        icon={Gift}
        title={toScratch > 0 ? `${toScratch} ${toScratch === 1 ? "card" : "cards"} to scratch` : "Rewards"}
        text={toScratch > 0 ? scratchText : wonPaise > 0 ? `${formatPaise(wonPaise)} won so far` : "Scratch cards and offers"}
        isHighlighted={toScratch > 0}
        onClick={() => navigate(ROUTE_PATHS.REWARDS)}
      />
      <Tile
        icon={UserPlus}
        title="Invite friends"
        text={invites?.rewardPaise ? `Get ${formatRupees(invites.rewardPaise / 100)} for each one` : "Share OnePe with them"}
        onClick={() => navigate(ROUTE_PATHS.INVITE)}
      />
    </div>
  );
}
