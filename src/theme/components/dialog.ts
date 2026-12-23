import { RADIUS } from "../shape";
import type { ThemeComponents } from "./types";

export const dialogOverrides: ThemeComponents = {
  MuiDialog: {
    defaultProps: { fullWidth: true, maxWidth: "xs" },
    styleOverrides: {
      paper: {
        margin: 16,
        width: "calc(100% - 32px)",
        maxHeight: "calc(100% - 32px)",
        borderRadius: RADIUS.xl,
        outline: "none", // it takes focus on opening, but isn't a control
      },
    },
  },
  MuiDialogTitle: {
    styleOverrides: { root: { padding: "20px 20px 8px" } },
  },
  MuiDialogContent: {
    styleOverrides: { root: { padding: "8px 20px" } },
  },
  MuiDialogActions: {
    styleOverrides: { root: { padding: "12px 20px 20px" } },
  },
  MuiBackdrop: {
    styleOverrides: {
      // Menus and selects use an invisible backdrop, which must stay invisible.
      root: ({ theme }) => ({
        "&:not(.MuiBackdrop-invisible)": { backgroundColor: theme.vars.palette.scrim },
      }),
    },
  },
};
