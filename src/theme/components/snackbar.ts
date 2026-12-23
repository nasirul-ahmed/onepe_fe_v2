import { BOTTOM_NAVIGATION_HEIGHT } from "./bottomNavigation";
import type { ThemeComponents } from "./types";

export const snackbarOverrides: ThemeComponents = {
  MuiSnackbar: {
    defaultProps: { anchorOrigin: { vertical: "bottom", horizontal: "center" }, autoHideDuration: 5000 },
    styleOverrides: {
      anchorOriginBottomCenter: {
        bottom: `calc(${BOTTOM_NAVIGATION_HEIGHT + 16}px + env(safe-area-inset-bottom))`,
      },
    },
  },
  MuiSnackbarContent: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: theme.vars.palette.background.default,
        backgroundColor: theme.vars.palette.text.primary,
      }),
    },
  },
};
