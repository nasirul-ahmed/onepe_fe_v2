"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { Typography } from "./Typography";
import Button from "./Button";
import { useAppStore, SHEET_TYPES } from "@/store/app-store";
import { SheetContent } from "./sheets/SheetContent";

// let sheetRoot: HTMLDivElement | null = null;

const getSheetRoot = () => {
  let root = document.getElementById("bottom-sheet-root");

  if (!root) {
    root = document.createElement("div");
    root.id = "bottom-sheet-root";

    document.body.appendChild(root);
  }

  return root;
};

interface BottomSheetProps {
  className?: string;
}

export function BottomSheet({ className }: BottomSheetProps) {
  const [mounted, setMounted] = React.useState(false);
  const { activeSheet, closeSheet, sheetData } = useAppStore();
  const isOpen = !!activeSheet;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const getSheetTitle = () => {
    switch (activeSheet) {
      case SHEET_TYPES.PLANS_FILTERS:
        return "Filters";
      case SHEET_TYPES.PLAN_DETAILS:
        return "Plan Details";
      case SHEET_TYPES.DEMO_CHECKOUT:
        return "Demo payment";
      case SHEET_TYPES.RECHARGE_OFFERS:
        return "Available Offers";
      default:
        return "";
    }
  };

  const title = getSheetTitle();

  // Prevent body scroll when sheet is open
  React.useEffect(() => {
    if (isOpen && mounted) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, mounted]);

  // Handle escape key
  React.useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeSheet();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, closeSheet]);

  // Don't render during SSR
  if (!mounted || !isOpen) return null;

  const sheetContent = createPortal(
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60  animate-fade-in"
        // className="fixed inset-0 bg-scrim/50 backdrop-blur-[1px] animate-fade-in"
        onClick={closeSheet}
        // style={{ animation: "fade-in 200ms ease forwards" }}
      />

      {/* Bottom Sheet */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-center">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title || "Options"}
          className={cn(
            "relative flex flex-col w-full max-w-[var(--app-max-width)] max-h-[85dvh] bg-surface rounded-t-3xl shadow-elevation-3",
            "animate-slide-up duration-300 ease-standard",
            className,
          )}
        >
          {/* Drag Handle */}
          {/* <div className="flex justify-center pt-2 cursor-grab active:cursor-grabbing">
                <div className="w-10 h-1 bg-outline-variant rounded-full" />
              </div> */}

          {/* Header with Title and Close Button */}
          <div className="flex items-center justify-between px-4 pt-4">
            {title && (
              <Typography
                variant="h3"
                className="text-lg font-semibold text-on-surface"
              >
                {title}
              </Typography>
            )}
            <Button
              onClick={closeSheet}
              aria-label="Close"
              className={cn(
                "h-11 w-11 p-0 rounded-full bg-surface-variant text-on-surface-variant",
                "hover:bg-surface-variant/80 active:scale-95 transition-all",
                !title && "ml-auto",
              )}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="divider w-full"></div>

          {/* Content - Dynamically loaded based on activeSheet */}
          <div
            className="flex-1 min-h-0 overflow-y-auto px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
          >
            <SheetContent sheetId={activeSheet} />
          </div>
        </div>
      </div>
    </div>,
    getSheetRoot(),
  );

  return sheetContent;
}
