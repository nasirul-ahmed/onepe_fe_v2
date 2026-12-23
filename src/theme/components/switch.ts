import { RADIUS } from "../shape";
import type { ThemeComponents } from "./types";

/** A 40x24 track with an 18px thumb, inside a 60x44 touch target. */
export const switchOverrides: ThemeComponents = {
  MuiSwitch: {
    styleOverrides: {
      root: { width: 60, height: 44, padding: 10 },
      switchBase: ({ theme }) => ({
        padding: 13,
        color: theme.vars.palette.background.paper,
        "&.Mui-checked": {
          color: theme.vars.palette.primary.contrastText,
          transform: "translateX(16px)",
          "& + .MuiSwitch-track": { opacity: 1, backgroundColor: theme.vars.palette.primary.main },
        },
        "&.Mui-disabled + .MuiSwitch-track": { opacity: 0.4 },
        "&.Mui-focusVisible + .MuiSwitch-track": {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: 2,
        },
      }),
      thumb: { width: 18, height: 18, boxShadow: "none" },
      track: ({ theme }) => ({
        borderRadius: RADIUS.pill,
        opacity: 1,
        backgroundColor: theme.vars.palette.outline,
      }),
    },
  },
};
