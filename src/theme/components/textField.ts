import { MIN_TOUCH_TARGET } from "../shape";
import type { ThemeComponents } from "./types";

export const textFieldOverrides: ThemeComponents = {
  MuiTextField: {
    defaultProps: { variant: "outlined", fullWidth: true },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: theme.vars.palette.background.paper,
        "&:not(.Mui-focused, .Mui-error, .Mui-disabled) .MuiOutlinedInput-notchedOutline": {
          borderColor: theme.vars.palette.outline,
        },
        variants: [
          {
            props: { size: "small" },
            style: { "& .MuiOutlinedInput-input": { boxSizing: "border-box", height: MIN_TOUCH_TARGET } },
          },
        ],
      }),
      // 16px or more: iOS zooms the page when a smaller input gets focus.
      input: ({ theme }) => ({
        fontSize: "1rem",
        "&::placeholder": { color: theme.vars.palette.text.secondary, opacity: 1 },
      }),
    },
  },
  MuiFormHelperText: {
    styleOverrides: { root: { marginInline: 4 } },
  },
};
