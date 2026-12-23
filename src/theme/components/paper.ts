import type { ThemeComponents } from "./types";

export const paperOverrides: ThemeComponents = {
  MuiPaper: {
    styleOverrides: {
      root: ({ theme }) => ({
        // MUI lightens raised surfaces in dark mode with a gradient; our palette already does that.
        backgroundImage: "none",
        variants: [{ props: { variant: "tonal" }, style: { backgroundColor: theme.vars.palette.surface[1] } }],
      }),
    },
  },
};
