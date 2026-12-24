"use client";

import IconButton from "@mui/material/IconButton";
import { EllipsisVertical, Loader2, Phone } from "lucide-react";
import { formatMobile } from "@/lib/utils";

interface ContactCardProps {
  name?: string;
  phone: string;
  /** This number is being looked up. */
  isBusy?: boolean;
  onClick: () => void;
  onOptions?: () => void;
}

/** A saved number. Tapping it starts a recharge. */
const ContactCard = ({ name, phone, isBusy = false, onClick, onOptions }: ContactCardProps) => {
  const number = formatMobile(phone);
  const Icon = isBusy ? Loader2 : Phone;

  return (
    <div className="flex items-center rounded-2xl border border-outline-variant bg-surface shadow-elevation-1">
      <button
        type="button"
        onClick={onClick}
        aria-busy={isBusy}
        className="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-2xl p-3 text-left active:bg-surface-variant"
      >
        <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
          <Icon size={20} aria-hidden="true" className={isBusy ? "animate-spin" : undefined} />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="break-words text-sm font-semibold text-on-surface">{name || number}</span>
          {name && <span className="text-sm tabular-nums text-on-surface-variant">{number}</span>}
        </span>
      </button>
      {onOptions && (
        <IconButton onClick={onOptions} aria-label={`Options for ${name || number}`}>
          <EllipsisVertical size={20} />
        </IconButton>
      )}
    </div>
  );
};

export default ContactCard;
