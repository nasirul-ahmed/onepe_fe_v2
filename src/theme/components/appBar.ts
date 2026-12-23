import type { ThemeComponents } from "./types";

export const appBarOverrides: ThemeComponents = {
  MuiAppBar: {
    defaultProps: { position: "static", elevation: 0 },
    styleOverrides: {
      root: ({ theme }) => ({
        paddingTop: "env(safe-area-inset-top)",
        color: theme.vars.palette.text.primary,
        backgroundColor: theme.vars.palette.background.default,
        borderBottom: `1px solid ${theme.vars.palette.divider}`,
      }),
    },
  },
  MuiToolbar: {
    defaultProps: { variant: "dense" },
    styleOverrides: { dense: { minHeight: 56 } },
  },
};
