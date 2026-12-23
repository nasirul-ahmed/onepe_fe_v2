import { TONES } from "../palette";
import { MIN_TOUCH_TARGET } from "../shape";
import type { ThemeComponents } from "./types";

/** Use `soft` with a status colour for statuses, and a clickable chip for filters. */
export const chipOverrides: ThemeComponents = {
  MuiChip: {
    styleOverrides: {
      root: ({ theme }) => ({
        fontWeight: 500,
        "&.MuiChip-clickable": { height: MIN_TOUCH_TARGET, borderRadius: MIN_TOUCH_TARGET / 2, paddingInline: 4 },
        variants: TONES.map((tone) => ({
          props: { variant: "soft" as const, color: tone },
          style: {
            color: theme.vars.palette[tone].onContainer,
            backgroundColor: theme.vars.palette[tone].container,
          },
        })),
      }),
    },
  },
};
