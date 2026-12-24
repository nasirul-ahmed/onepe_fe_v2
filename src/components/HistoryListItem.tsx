"use client";

import React from "react";
import Chip from "@mui/material/Chip";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { capitalize, cn } from "@/lib/utils";
import { formatPaise } from "@/lib/money";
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
  currency?: string;
  createdAt: Date | string;
  icon?: React.ReactElement<{ size?: number }>;
}

interface TransactionListItemProps {
  item: HistoryItemData;
  fallbackIcon: React.ReactElement<{ size?: number }>;
  onClick?: (item: HistoryItemData) => void;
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
  fallbackIcon,
  onClick,
}: TransactionListItemProps) {
  const semanticStatus = getSemanticStatus(item.status);
  const statusStyle = STATUS_STYLES[semanticStatus];
  const showDirection = hasMovedMoney(item);
  const isCredit = item.type === "credit";
  const statusLabel =
    isCredit && semanticStatus === "pending" ? "Awaiting confirmation" : capitalize(item.status);
  const displayTitle = item.title || item.description || "Wallet Transaction";
  const DirectionIcon = isCredit ? ArrowDownLeft : ArrowUpRight;
  const Row = onClick ? "button" : "div";

  return (
    <Row
      {...(onClick ? { type: "button" as const, onClick: () => onClick(item) } : {})}
      className={cn(
        "flex w-full items-center justify-between p-4 text-left bg-surface border border-outline-variant rounded-2xl shadow-[var(--shadow-elevation-1)] transition-all duration-200 group",
        onClick && "cursor-pointer hover:shadow-[var(--shadow-elevation-2)] active:scale-[0.99]",
      )}
    >
      {/* Left Column: Icon and Core Text */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={cn(
            "flex items-center justify-center w-11 h-11 rounded-full transition-colors shrink-0",
            statusStyle.icon,
          )}
          aria-hidden="true"
        >
          {React.cloneElement(item.icon ?? fallbackIcon, { size: 20 })}
        </div>

        <div className="flex flex-col min-w-0 gap-1">
          <h3 className="text-sm font-semibold tracking-wide truncate text-on-surface">
            {displayTitle}
          </h3>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Chip size="small" variant="soft" color={statusStyle.tone} label={statusLabel} />
            <span className="text-xs font-medium text-on-surface-variant whitespace-nowrap">
              {new Date(item.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Right Column: amount, with a direction only when it changes the wallet. */}
      <div className="flex flex-col items-end shrink-0 pl-2">
        <div
          className={cn(
            "flex items-center gap-0.5 text-base font-bold tabular-nums tracking-tight",
            !showDirection && "text-on-surface-variant",
            isVoid(item.status) && "line-through",
            showDirection && (isCredit ? "text-success" : "text-on-surface"),
          )}
        >
          {showDirection && (
            <>
              <DirectionIcon size={16} aria-hidden="true" />
              <span className="sr-only">{isCredit ? "Money in" : "Money out"}</span>
              <span aria-hidden="true">{isCredit ? "+" : "−"}</span>
            </>
          )}
          {formatPaise(Math.abs(item.amount))}
        </div>
        <span className="text-[11px] font-medium text-on-surface-variant tracking-wider">
          {item.currency || "INR"}
        </span>
      </div>
    </Row>
  );
}
