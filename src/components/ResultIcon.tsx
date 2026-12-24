import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
  neutral: "bg-surface-variant text-on-surface",
  progress: "bg-primary-container text-on-primary-container",
} as const;

export type ResultTone = keyof typeof TONES;

/** The icon above a payment or recharge result. Decorative: the title next to it says the same. */
export default function ResultIcon({ icon: Icon, tone }: { icon: LucideIcon; tone: ResultTone }) {
  return (
    <span className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-full", TONES[tone])}>
      <Icon size={28} aria-hidden="true" className={cn(tone === "progress" && "animate-spin")} />
    </span>
  );
}
