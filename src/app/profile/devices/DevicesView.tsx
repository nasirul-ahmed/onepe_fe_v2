"use client";

import Card from "@mui/material/Card";
import Button from "@/components/Button";
import ContentLayout from "@/components/ContentLayout";
import ErrorState from "@/components/ErrorState";
import SkeletonList from "@/components/SkeletonList";
import { Typography } from "@/components/Typography";
import { useDeviceSessions, useSignOutAllDevices, useSignOutDevice } from "@/hooks/useDeviceSessions";
import { getDeviceName } from "@/lib/deviceName";
import type { DeviceSession } from "@/services/auth.services";
import { MODAL_TYPES, useAppStore } from "@/store/app-store";
import DeviceRow from "./DeviceRow";

/** Where the account is signed in, with remote sign-out for a lost or shared device. */
export default function DevicesView() {
  const openModal = useAppStore((state) => state.openModal);
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const { data: sessions, isError, isFetching, refetch } = useDeviceSessions();
  const { mutateAsync: signOut } = useSignOutDevice();
  const { mutateAsync: signOutAll } = useSignOutAllDevices();

  const askSignOut = (session: DeviceSession) => {
    const name = getDeviceName(session);
    openModal(MODAL_TYPES.CONFIRM_ACTION, {
      title: "Sign out this device?",
      message: `${name} will need a new OTP to use your account again.`,
      confirmLabel: "Sign out",
      errorMessage: "Couldn't sign that device out. Check your connection and try again.",
      onConfirm: async () => {
        await signOut(session.id);
        showSnackbar(`${name} signed out`);
      },
    });
  };

  const askSignOutAll = () =>
    openModal(MODAL_TYPES.CONFIRM_ACTION, {
      title: "Sign out everywhere?",
      message: "Every device will be signed out, including this one. You'll need a new OTP to come back.",
      confirmLabel: "Sign out everywhere",
      errorMessage: "Couldn't sign out your devices. All of them are still signed in. Try again.",
      onConfirm: () => signOutAll(),
    });

  if (!sessions) {
    return (
      <ContentLayout>
        {isError ? (
          <ErrorState message="Couldn't load your devices." onRetry={() => refetch()} isRetrying={isFetching} />
        ) : (
          <SkeletonList count={3} />
        )}
      </ContentLayout>
    );
  }

  return (
    <ContentLayout>
      <div className="flex flex-col gap-4">
        <Typography variant="muted">
          {"These devices can use your account. If you don't recognise one, sign it out."}
        </Typography>

        {isError && (
          <ErrorState message="Couldn't refresh this list." onRetry={() => refetch()} isRetrying={isFetching} />
        )}

        <Card>
          <ul className="divide-y divide-outline-variant">
            {sessions.map((session) => (
              <DeviceRow key={session.id} session={session} onSignOut={() => askSignOut(session)} />
            ))}
          </ul>
        </Card>

        <Button variant="outline" onClick={askSignOutAll} className="border-error text-error">
          Sign out of all devices
        </Button>
      </div>
    </ContentLayout>
  );
}
