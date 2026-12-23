"use client";

import { useId, useMemo } from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import { useLastOpened } from "@/hooks/useLastOpened";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import OverlayHeader from "./OverlayHeader";
import { SheetContent } from "./sheets/SheetContent";

const SHEET_TITLES: Record<string, string> = {
  [SHEET_TYPES.PLANS_FILTERS]: "Filters",
  [SHEET_TYPES.PLAN_DETAILS]: "Plan Details",
  [SHEET_TYPES.DEMO_CHECKOUT]: "Demo payment",
  [SHEET_TYPES.RECHARGE_OFFERS]: "Available Offers",
  [SHEET_TYPES.CONTACT_OPTIONS]: "Contact options",
};

/** The app's one bottom sheet. Open it with `openSheet` from the app store. */
export function BottomSheet() {
  const titleId = useId();
  const activeSheet = useAppStore((state) => state.activeSheet);
  const sheetData = useAppStore((state) => state.sheetData);
  const closeSheet = useAppStore((state) => state.closeSheet);

  const current = useMemo(
    () => (activeSheet ? { id: activeSheet, data: sheetData ?? {} } : null),
    [activeSheet, sheetData],
  );
  const { content, key } = useLastOpened(current);

  return (
    <Drawer
      open={!!current}
      onClose={closeSheet}
      slotProps={{ paper: { role: "dialog", "aria-modal": true, "aria-labelledby": titleId } }}
    >
      {content && (
        <>
          <OverlayHeader title={SHEET_TITLES[content.id] ?? "Options"} titleId={titleId} onClose={closeSheet} />
          <Box sx={{ minHeight: 0, overflowY: "auto", px: 2, pb: 3 }}>
            <SheetContent key={key} sheetId={content.id} data={content.data} />
          </Box>
        </>
      )}
    </Drawer>
  );
}
