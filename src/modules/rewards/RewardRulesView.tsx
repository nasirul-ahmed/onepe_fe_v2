"use client";

import Card from "@mui/material/Card";
import ContentLayout from "@/components/ContentLayout";
import ErrorState from "@/components/ErrorState";
import SkeletonList from "@/components/SkeletonList";
import { Typography } from "@/components/Typography";
import { useInvites, useRewards } from "@/hooks/useRewards";
import { rupeesFromPaise } from "./labels";

/** The rules of scratch cards and invites, with today's amounts and limits from the server. */
export default function RewardRulesView() {
  const rewards = useRewards();
  const invites = useInvites();

  if (!rewards.data || !invites.data) {
    const retry = () => {
      if (!rewards.data) rewards.refetch();
      if (!invites.data) invites.refetch();
    };
    return (
      <ContentLayout>
        {rewards.isError || invites.isError ? (
          <ErrorState
            message="Couldn't load the rules."
            onRetry={retry}
            isRetrying={rewards.isFetching || invites.isFetching}
          />
        ) : (
          <SkeletonList count={3} />
        )}
      </ContentLayout>
    );
  }

  const { cardDays, yearlyLimitPaise } = rewards.data.rules;
  const { minPaymentPaise, payWindowDays, monthlyLimit } = invites.data;
  const sections = [
    {
      title: "Scratch cards",
      rules: [
        "Your first recharge and your first top-up can each give you one card, while this offer is running.",
        "A card shows its prize before you scratch it. Money goes straight to your wallet.",
        `Scratch it within ${cardDays} days. After that it expires and can't be opened.`,
      ],
    },
    {
      title: "Inviting friends",
      rules: [
        "Your friend is new to OnePe and joins with your link or code.",
        `You get your reward after their first recharge or bill payment of ${rupeesFromPaise(minPaymentPaise)} or more, made within ${payWindowDays} days of using your code. Credit card bills don't count.`,
        `You can be paid for up to ${monthlyLimit} friends a month.`,
      ],
    },
    {
      title: "For all rewards",
      rules: [
        `You can receive up to ${rupeesFromPaise(yearlyLimitPaise)} in rewards from 1 April to 31 March.`,
        "One phone earns each kind of reward once, also when several people use it.",
        "We can refuse a reward that isn't paid yet if these rules are broken, for example with fake accounts.",
        "Offers can change or end. What you already earned stays yours.",
      ],
    },
  ];

  return (
    <ContentLayout>
      <div className="flex flex-col gap-4">
        {sections.map(({ title, rules }) => (
          <Card key={title} component="section" className="flex flex-col gap-3 p-5">
            <Typography variant="h3" as="h2">
              {title}
            </Typography>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-on-surface">
              {rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </ContentLayout>
  );
}
