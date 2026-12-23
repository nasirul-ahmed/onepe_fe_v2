import type { Shadows } from "@mui/material/styles";

// The colour is a variable, so the same shadows work in light and dark.
const COLOR = "var(--mui-palette-shadowColor)";

const card = `0 1px 2px ${COLOR}`;
const raised = `0 2px 8px ${COLOR}`;
const floating = `0 8px 24px ${COLOR}`;

/** MUI expects 25 elevations. The app uses three: card (1), raised (2-7) and floating (8 and up). */
export const shadows = Array.from({ length: 25 }, (_, elevation) => {
  if (elevation === 0) return "none";
  if (elevation === 1) return card;
  return elevation < 8 ? raised : floating;
}) as Shadows;
