import { RADIUS } from "../shape";
import type { ThemeComponents } from "./types";

/** The app only uses drawers as bottom sheets. */
export const drawerOverrides: ThemeComponents = {
  MuiDrawer: {
    defaultProps: { anchor: "bottom" },
    styleOverrides: {
      paperAnchorBottom: {
        // Stay within the centred app column on tablets.
        maxWidth: "var(--app-max-width)",
        marginInline: "auto",
        maxHeight: "90dvh",
        outline: "none",
        paddingBottom: "env(safe-area-inset-bottom)",
        borderRadius: `${RADIUS.xl}px ${RADIUS.xl}px 0 0`,
      },
    },
  },
};
