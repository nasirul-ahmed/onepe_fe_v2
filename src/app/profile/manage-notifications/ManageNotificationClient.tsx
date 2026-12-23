"use client";

import ErrorState from "@/components/ErrorState";
import SkeletonList from "@/components/SkeletonList";
import Switch from "@/components/Switch";
import { useUpdateNotificationPreferences, useUserPrefs } from "@/hooks/useUserPrefs";

type PreferenceGroup = "channels" | "categories";

interface PreferenceOption {
  group: PreferenceGroup;
  /** Matches NotificationChannel / NotificationCategory in the backend. */
  key: string;
  label: string;
}

const SECTIONS: { title: string; options: PreferenceOption[] }[] = [
  {
    title: "What you hear about",
    options: [{ group: "categories", key: "promotional", label: "Offers & cashback updates" }],
  },
  {
    title: "How we reach you",
    options: [
      { group: "channels", key: "push", label: "Push notifications" },
      { group: "channels", key: "email", label: "Email" },
    ],
  },
];

export default function ManageNotificationClient() {
  const { data: prefs, isLoading, isFetching, refetch } = useUserPrefs();
  const { mutate: updatePreferences, isPending, isError } = useUpdateNotificationPreferences();

  if (isLoading) return <SkeletonList count={3} />;

  if (!prefs) {
    return (
      <ErrorState
        message="Couldn't load your notification settings."
        onRetry={() => refetch()}
        isRetrying={isFetching}
      />
    );
  }

  const { notificationPreferences } = prefs;

  return (
    <div className="h-full overflow-y-auto p-4 flex flex-col gap-4">
      {isError && (
        <p role="alert" className="rounded-xl bg-error-container p-3 text-sm text-on-error-container">
          {"Couldn't save that change. Please try again."}
        </p>
      )}

      {SECTIONS.map(({ title, options }) => (
        <section key={title} className="bg-surface border border-outline-variant rounded-2xl px-4 py-3">
          <h2 className="py-1 font-semibold text-on-surface">{title}</h2>
          <ul className="divide-y divide-outline-variant">
            {options.map(({ group, key, label }) => {
              // The backend sends unless a preference is explicitly false.
              const isOn = notificationPreferences[group][key] !== false;
              return (
                <li key={key} className="flex min-h-14 items-center justify-between gap-4">
                  <span className="text-sm text-on-surface">{label}</span>
                  <Switch
                    aria-label={label}
                    checked={isOn}
                    disabled={isPending}
                    onChange={(next) => updatePreferences({ [group]: { [key]: next } })}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
