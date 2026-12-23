import { MIN_TOUCH_TARGET } from "../shape";
import type { ThemeComponents } from "./types";

export const tabsOverrides: ThemeComponents = {
  MuiTabs: {
    styleOverrides: {
      root: { minHeight: MIN_TOUCH_TARGET },
      indicator: { height: 3, borderRadius: "3px 3px 0 0" },
    },
  },
  MuiTab: {
    styleOverrides: {
      root: { minHeight: MIN_TOUCH_TARGET, minWidth: 64, paddingInline: 16, fontSize: "0.875rem" },
    },
  },
};
