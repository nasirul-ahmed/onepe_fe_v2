"use client";

import Avatar from "@mui/material/Avatar";
import Card from "@mui/material/Card";
import { User } from "lucide-react";
import ErrorState from "@/components/ErrorState";
import SkeletonList from "@/components/SkeletonList";
import { Typography } from "@/components/Typography";
import { useUserProfile } from "@/hooks/useAuth";
import { cleanPhoneNumber, formatMobile } from "@/lib/utils";

/** Who is signed in. Without a name, the phone number takes its place. */
export default function AccountCard() {
  const { data: user, isError, isFetching, refetch } = useUserProfile();

  if (!user) {
    return (
      <Card>
        {isError ? (
          <ErrorState message="Couldn't load your profile." onRetry={() => refetch()} isRetrying={isFetching} />
        ) : (
          <SkeletonList count={1} />
        )}
      </Card>
    );
  }

  const names = [user.firstName, user.lastName].filter((name): name is string => !!name);
  const initials = names.map((name) => name[0].toUpperCase()).join("");
  const phone = user.phone && formatMobile(cleanPhoneNumber(user.phone));

  return (
    <Card className="flex items-center gap-4 p-4">
      <Avatar className="h-[56px] w-[56px] bg-primary-container text-on-primary-container" aria-hidden="true">
        {initials || <User size={24} />}
      </Avatar>
      <div className="min-w-0">
        <Typography variant="h4" as="h2" className="break-words">
          {names.join(" ") || phone || "Your account"}
        </Typography>
        {names.length > 0 && phone && <p className="text-sm tabular-nums text-on-surface-variant">{phone}</p>}
        {user.email && <p className="text-sm text-on-surface-variant [overflow-wrap:anywhere]">{user.email}</p>}
      </div>
    </Card>
  );
}
