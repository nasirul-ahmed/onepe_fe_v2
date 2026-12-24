"use client";

import { Phone, Trash2 } from "lucide-react";
import Button from "../Button";
import { useDeleteContact } from "@/hooks/useUserPrefs";
import { formatMobile } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { Contact } from "@/store/recharge-store";

/** Options for one saved number on the recharge screen. */
export default function ContactDetailsOption({ data }: { data: Partial<Contact> }) {
  const closeSheet = useAppStore((state) => state.closeSheet);
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const { mutate: deleteContact, isPending, isError } = useDeleteContact();
  const { name, phone } = data;

  if (!phone) return null;

  // The sheet stays open until the server answers, so a failure has somewhere to show.
  const remove = () =>
    deleteContact(phone, {
      onSuccess: () => {
        closeSheet();
        showSnackbar("Number removed");
      },
    });

  return (
    <div className="flex flex-col gap-6 pt-3">
      <div className="flex items-center gap-3">
        <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
          <Phone size={20} aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="break-words font-semibold text-on-surface">{name || formatMobile(phone)}</span>
          {name && <span className="text-sm tabular-nums text-on-surface-variant">{formatMobile(phone)}</span>}
        </div>
      </div>

      {isError && (
        <p role="alert" className="text-sm text-error">
          {"Couldn't remove this number. Check your connection and try again."}
        </p>
      )}
      <Button variant="outline" size="lg" icon={Trash2} fullWidth onClick={remove} disabled={isPending}>
        {isPending ? "Removing..." : "Remove from recent numbers"}
      </Button>
    </div>
  );
}
