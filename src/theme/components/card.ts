import { RADIUS } from "../shape";
import type { ThemeComponents } from "./types";

/** `outlined` is the default card. Use `tonal` to group content without a border. */
export const cardOverrides: ThemeComponents = {
  MuiCard: {
    defaultProps: { variant: "outlined" },
    styleOverrides: { root: { borderRadius: RADIUS.lg } },
  },
  MuiCardContent: {
    styleOverrides: { root: { padding: 16, "&:last-child": { paddingBottom: 16 } } },
  },
};
