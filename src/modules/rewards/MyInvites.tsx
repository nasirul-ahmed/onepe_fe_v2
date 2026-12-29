"use client";

import Card from "@mui/material/Card";
import { Copy, Share2, UserPlus, Users } from "lucide-react";
import Button from "@/components/Button";
import ContentLayout from "@/components/ContentLayout";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import SectionHeader from "@/components/SectionHeader";
import SkeletonList from "@/components/SkeletonList";
import { Typography } from "@/components/Typography";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useInvites } from "@/hooks/useRewards";
import { formatDate } from "@/lib/dates";
import { formatPaise } from "@/lib/money";
import { canShare, copyText, shareLink } from "@/lib/share";
import { useAppStore } from "@/store/app-store";
import ClaimInviteForm from "./ClaimInviteForm";
import { friendStatus, rupeesFromPaise } from "./labels";

const COPY_FAILED = "Couldn't copy. Press and hold the code to select it.";

function Total({ label, value }: { label: string; value: string }) {
  return (
    <Card className="flex min-w-0 flex-col gap-1 p-4">
      <span className="text-sm text-on-surface-variant">{label}</span>
      <span className="break-words text-xl font-bold tabular-nums text-on-surface">{value}</span>
    </Card>
  );
}

/** The user's own code and link, and what their invites have brought. */
export default function MyInvites() {
  const { data, isError, isFetching, refetch } = useInvites();
  const { navigate } = useNavigation();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  if (!data) {
    return (
      <ContentLayout>
        {isError ? (
          <ErrorState message="Couldn't load your invites." onRetry={() => refetch()} isRetrying={isFetching} />
        ) : (
          <SkeletonList count={4} />
        )}
      </ContentLayout>
    );
  }

  const { code, link, rewardPaise, minPaymentPaise, payWindowDays, monthlyLimit, friendsJoined, earnedPaise, canClaim, friends } = data;
  const reward = rupeesFromPaise(rewardPaise);

  const copy = async (text: string, done: string) => showSnackbar((await copyText(text)) ? done : COPY_FAILED);
  const share = async () => {
    try {
      await shareLink(`Join me on OnePe for recharges and bill payments. Use my invite code ${code}.`, link);
    } catch {
      await copy(link, "Link copied");
    }
  };

  return (
    <ContentLayout>
      <div className="flex flex-col gap-6">
        <Card variant="tonal" className="flex flex-col items-center gap-3 p-6 text-center">
          <span className="flex h-[56px] w-[56px] items-center justify-center rounded-2xl bg-primary text-on-primary">
            <UserPlus size={28} aria-hidden="true" />
          </span>
          <Typography variant="h3" as="h2">
            {rewardPaise > 0 ? `Get ${reward} for every friend who starts paying` : "Invite your friends to OnePe"}
          </Typography>
          <p className="max-w-sm text-sm">
            {rewardPaise > 0
              ? `Your friend joins with your link and makes a first recharge or bill payment of ${rupeesFromPaise(minPaymentPaise)} or more within ${payWindowDays} days. Then ${reward} goes to your wallet. Up to ${monthlyLimit} friends a month.`
              : "Share your link so they can recharge and pay bills too."}
          </p>
          <Button size="sm" className="text-primary" onClick={() => navigate(ROUTE_PATHS.REWARD_RULES)}>
            See all the rules
          </Button>

          <div className="flex w-full max-w-sm flex-wrap items-center gap-2 rounded-xl border border-dashed border-outline bg-surface p-2 pl-4 text-on-surface">
            <span className="min-w-0 flex-1 text-left">
              <span className="block text-xs text-on-surface-variant">Your code</span>
              <span className="block select-text break-all text-lg font-bold tracking-widest">{code}</span>
            </span>
            <Button size="sm" icon={Copy} className="text-primary" onClick={() => copy(code, "Code copied")}>
              Copy
            </Button>
          </div>

          <div className="flex w-full max-w-sm flex-col gap-2">
            {canShare() && (
              <Button variant="primary" size="lg" icon={Share2} onClick={share}>
                Share invite link
              </Button>
            )}
            <Button variant="outline" size="lg" icon={Copy} onClick={() => copy(link, "Link copied")}>
              Copy link
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Total label="Friends joined" value={String(friendsJoined)} />
          <Total label="You earned" value={formatPaise(earnedPaise)} />
        </div>

        {canClaim && <ClaimInviteForm />}

        <section className="flex flex-col gap-2">
          <SectionHeader title="Your friends" />
          {friends.length === 0 ? (
            <EmptyState icon={Users} message="Friends who join with your link will appear here." />
          ) : (
            <Card>
              <ul className="divide-y divide-outline-variant">
                {friends.map((friend) => (
                  <li
                    key={`${friend.name}-${friend.joinedAt}`}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold tabular-nums text-on-surface">{friend.name}</span>
                      <span className="block text-sm text-on-surface-variant">Joined {formatDate(friend.joinedAt)}</span>
                      <span className="block text-sm text-on-surface-variant">{friendStatus(friend)}</span>
                    </span>
                    {friend.status === "paid" && (
                      <span className="font-bold tabular-nums text-success">+{formatPaise(friend.rewardPaise)}</span>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>
      </div>
    </ContentLayout>
  );
}
