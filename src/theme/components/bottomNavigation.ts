import type { ThemeComponents } from "./types";

export const bottomNavigationOverrides: ThemeComponents = {
  MuiBottomNavigation: {
    defaultProps: { showLabels: true },
    styleOverrides: {
      root: ({ theme }) => ({
        height: "auto",
        minHeight: 60,
        paddingBottom: "env(safe-area-inset-bottom)",
        backgroundColor: theme.vars.palette.background.paper,
        borderTop: `1px solid ${theme.vars.palette.divider}`,
      }),
    },
  },
  MuiBottomNavigationAction: {
    styleOverrides: {
      root: { minWidth: 0, paddingInline: 4, gap: 4 },
      // One size in both states: MUI enlarges the selected label, which makes the bar jump.
      label: { fontSize: "0.75rem", fontWeight: 500, "&.Mui-selected": { fontSize: "0.75rem", fontWeight: 600 } },
    },
  },
};
