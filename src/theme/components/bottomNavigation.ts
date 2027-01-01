import { MIN_TOUCH_TARGET, RADIUS } from "../shape";
import type { ThemeComponents } from "./types";

export const BOTTOM_NAVIGATION_HEIGHT = 60;

/** Follows the text size setting, up to what fits four tabs side by side. */
const LABEL_SIZE = "min(0.75rem, 4vw)";

/** The bar grows by the phone's gesture bar area, so that area never squeezes the tabs. */
const barHeight = (px: number) => `calc(${px}px + env(safe-area-inset-bottom))`;

/** Phones in landscape: one line per tab leaves the page more height. */
const SHORT_SCREEN = "@media (max-height: 480px)";

export const bottomNavigationOverrides: ThemeComponents = {
  MuiBottomNavigation: {
    defaultProps: { showLabels: true },
    styleOverrides: {
      root: ({ theme }) => ({
        height: "auto",
        minHeight: barHeight(BOTTOM_NAVIGATION_HEIGHT),
        [SHORT_SCREEN]: { minHeight: barHeight(MIN_TOUCH_TARGET + 1) }, // plus the top border
        paddingBottom: "env(safe-area-inset-bottom)",
        backgroundColor: theme.vars.palette.background.paper,
        borderTop: `1px solid ${theme.vars.palette.divider}`,
      }),
    },
  },
  MuiBottomNavigationAction: {
    styleOverrides: {
      root: ({ theme }) => ({
        minWidth: 0,
        maxWidth: "none",
        paddingInline: 4,
        gap: 2,
        "& .MuiBottomNavigationAction-label": { whiteSpace: "nowrap" },
        // The selected tab has a tinted pill behind its icon, so it isn't marked by colour alone.
        "& > svg": {
          boxSizing: "content-box",
          padding: "3px 16px",
          borderRadius: RADIUS.pill,
        },
        "&.Mui-selected > svg": { backgroundColor: theme.vars.palette.primary.container },
        [SHORT_SCREEN]: { flexDirection: "row", gap: 4, paddingBlock: 0, "& > svg": { paddingInline: 8 } },
      }),
      // One size in both states: MUI enlarges the selected label, which makes the bar jump.
      label: { fontSize: LABEL_SIZE, fontWeight: 500, "&.Mui-selected": { fontSize: LABEL_SIZE, fontWeight: 600 } },
    },
  },
};
