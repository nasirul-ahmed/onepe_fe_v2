import type { ThemeComponents } from "./types";

const SEVERITIES = ["success", "info", "warning", "error"] as const;

export const alertOverrides: ThemeComponents = {
  MuiAlert: {
    styleOverrides: {
      root: ({ theme }) => ({
        alignItems: "center",
        variants: SEVERITIES.flatMap((severity) => {
          const tone = theme.vars.palette[severity];
          return [
            {
              props: { variant: "standard" as const, severity },
              style: {
                color: tone.onContainer,
                backgroundColor: tone.container,
                "& .MuiAlert-icon": { color: tone.onContainer },
              },
            },
            {
              props: { variant: "filled" as const, severity },
              style: { color: tone.contrastText, backgroundColor: tone.main },
            },
          ];
        }),
      }),
      action: { alignItems: "center", paddingTop: 0 },
    },
  },
};
