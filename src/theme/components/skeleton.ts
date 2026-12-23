import type { ThemeComponents } from "./types";

export const skeletonOverrides: ThemeComponents = {
  MuiSkeleton: {
    defaultProps: { variant: "rounded", animation: "wave" },
  },
};
