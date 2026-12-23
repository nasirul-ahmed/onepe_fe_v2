import { RADIUS } from "../shape";
import type { ThemeComponents } from "./types";

export const listOverrides: ThemeComponents = {
  MuiListItemButton: {
    styleOverrides: { root: { minHeight: 56, borderRadius: RADIUS.md } },
  },
  MuiListItemIcon: {
    styleOverrides: { root: { minWidth: 40 } },
  },
  MuiListItemText: {
    styleOverrides: { primary: { fontWeight: 500 } },
  },
};
