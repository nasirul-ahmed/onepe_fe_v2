"use client";

import React from "react";
import Chip from "@mui/material/Chip";
import { formatDate, formatTime } from "@/lib/dates";
import { formatPaise } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { TransactionType } from "@/types/transaction";

export interface HistoryItemData {
  id: string;
  title?: string | null;
  description?: string | null;
  status: string;
  /** PAISE, always positive as the API sends it. Direction comes from `type`, never from the sign. */
  amount: number;
  /** credit = money into the wallet, debit = money out of it. */
  type: TransactionType;
  createdAt: Date | string;
}

interface TransactionListItemProps {
  item: HistoryItemData;
  icon: React.ReactNode;
  /** Shows the time instead of the date, for lists grouped by day. */
  showTime?: boolean;
  onClick?: () => void;
}

const getSemanticStatus = (
  status: string,
): "success" | "failed" | "pending" | "unknown" => {
  const s = status.toLowerCase();

  if (s === "success" || s === "completed") return "success";
  if (s === "failed" || s === "cancelled" || s === "expired") return "failed";
  if (s === "pending" || s === "processing") return "pending";
  return "unknown";
};

/** A pending debit already holds the money, but a pending credit hasn't arrived. */
const hasMovedMoney = ({ status, type }: HistoryItemData) => {
  const semanticStatus = getSemanticStatus(status);
  return semanticStatus === "success" || (semanticStatus === "pending" && type === "debit");
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Top-ups say "success" and orders "completed": both read as "Success", like the filter on the History page. */
const getStatusLabel = ({ status, type }: HistoryItemData) => {
  const semanticStatus = getSemanticStatus(status);
  if (semanticStatus === "success") return "Success";
  if (semanticStatus === "pending" && type === "credit") return "Awaiting confirmation";
  return capitalize(status);
};

/** Failed and refunded amounts are crossed out: they aren't in the wallet and won't be. */
const isVoid = (status: string) =>
  getSemanticStatus(status) === "failed" || status.toLowerCase() === "refunded";

const STATUS_STYLES = {
  success: {
    tone: "success",
    icon: "bg-surface-4 text-on-surface",
  },
  failed: {
    tone: "error",
    icon: "bg-error-container text-on-error-container",
  },
  pending: {
    tone: "warning",
    icon: "bg-warning-container text-on-warning-container",
  },
  unknown: {
    tone: "secondary",
    icon: "bg-surface-variant text-on-surface",
  },
} as const;

export default function HistoryListItem({
  item,
  icon,
  showTime = false,
  onClick,
}: TransactionListItemProps) {
  const semanticStatus = getSemanticStatus(item.status);
  const statusStyle = STATUS_STYLES[semanticStatus];
  const showDirection = hasMovedMoney(item);
  const isCredit = item.type === "credit";
  const displayTitle = item.title || item.description || "Wallet Transaction";
  const Row = onClick ? "button" : "div";

  return (
    <Row
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn(
        "flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 p-4 text-left bg-surface border border-outline-variant rounded-2xl shadow-[var(--shadow-elevation-1)] transition-all duration-200 group",
        onClick && "cursor-pointer hover:shadow-[var(--shadow-elevation-2)] active:scale-[0.99]",
      )}
    >
      {/* Left Column: Icon and Core Text */}
      <div className="flex min-w-0 flex-1 basis-32 items-center gap-3">
        <div
          className={cn(
            "flex items-center justify-center w-[44px] h-[44px] rounded-full shrink-0",
            statusStyle.icon,
          )}
          aria-hidden="true"
        >
          {icon}
        </div>

        <div className="flex flex-col min-w-0 gap-1">
          <h3 className="break-words text-sm font-semibold text-on-surface">{displayTitle}</h3>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Chip size="small" variant="soft" color={statusStyle.tone} label={getStatusLabel(item)} />
            <span className="text-xs font-medium text-on-surface-variant whitespace-nowrap">
              {showTime ? formatTime(item.createdAt) : formatDate(item.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Right Column: amount, with a direction only when it changes the wallet. */}
      <div className="ml-auto flex max-w-full flex-col items-end">
        <div
          className={cn(
            "flex items-center gap-0.5 text-base font-bold tabular-nums tracking-tight [overflow-wrap:anywhere]",
            !showDirection && "text-on-surface-variant",
            isVoid(item.status) && "line-through",
            showDirection && (isCredit ? "text-success" : "text-on-surface"),
          )}
        >
          {showDirection && (
            <>
              <span className="sr-only">{isCredit ? "Money in" : "Money out"}</span>
              <span aria-hidden="true">{isCredit ? "+" : "−"}</span>
            </>
          )}
          {formatPaise(Math.abs(item.amount))}
        </div>
      </div>
    </Row>
  );
}
