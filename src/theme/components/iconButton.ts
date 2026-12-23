import { MIN_TOUCH_TARGET } from "../shape";
import type { ThemeComponents } from "./types";

/** An icon button has no text, so always give it an `aria-label`. */
export const iconButtonOverrides: ThemeComponents = {
  MuiIconButton: {
    styleOverrides: {
      root: { minWidth: MIN_TOUCH_TARGET, minHeight: MIN_TOUCH_TARGET },
    },
  },
};
