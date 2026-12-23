import { TONES } from "../palette";
import { MIN_TOUCH_TARGET } from "../shape";
import type { ThemeComponents } from "./types";

export const buttonOverrides: ThemeComponents = {
  // Everything pressable is built on ButtonBase, so this is the one place for keyboard focus.
  MuiButtonBase: {
    styleOverrides: {
      root: ({ theme }) => ({
        "&.Mui-focusVisible": {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: -2,
        },
      }),
    },
  },
  MuiButton: {
    defaultProps: { variant: "contained", disableElevation: true },
    styleOverrides: {
      root: ({ theme }) => ({
        minHeight: 48,
        paddingInline: 20,
        "&.Mui-focusVisible": { outlineOffset: 2 },
        variants: [
          { props: { size: "small" }, style: { minHeight: MIN_TOUCH_TARGET, paddingInline: 12, fontSize: "0.875rem" } },
          { props: { size: "large" }, style: { minHeight: 52, paddingInline: 24 } },
          { props: { variant: "text" }, style: { paddingInline: 12 } },
          ...TONES.map((tone) => ({
            props: { variant: "soft" as const, color: tone },
            style: {
              color: theme.vars.palette[tone].onContainer,
              backgroundColor: theme.vars.palette[tone].container,
              "&.Mui-disabled": { backgroundColor: theme.vars.palette.action.disabledBackground },
            },
          })),
        ],
      }),
    },
  },
};
