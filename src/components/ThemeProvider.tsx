"use client";

import type { ReactNode } from "react";
import { ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import { theme } from "@/theme";
import { COLOR_SCHEME_CONFIG } from "@/theme/colorScheme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <MuiThemeProvider theme={theme} {...COLOR_SCHEME_CONFIG}>
      {children}
    </MuiThemeProvider>
  );
}
