import type { CSSProperties } from "react";
import type {} from "@mui/material/themeCssVarsAugmentation"; // types `theme.vars`

interface SurfaceColors {
  1: string;
  2: string;
  3: string;
  4: string;
  5: string;
  variant: string;
}

declare module "@mui/material/styles" {
  interface PaletteColor {
    container: string;
    onContainer: string;
  }
  interface SimplePaletteColorOptions {
    container?: string;
    onContainer?: string;
  }
  interface Palette {
    outline: string;
    surface: SurfaceColors;
    scrim: string;
    shadowColor: string;
  }
  interface PaletteOptions {
    outline?: string;
    surface?: SurfaceColors;
    scrim?: string;
    shadowColor?: string;
  }
  interface TypographyVariants {
    amount: CSSProperties;
  }
  interface TypographyVariantsOptions {
    amount?: CSSProperties;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    amount: true;
  }
}
declare module "@mui/material/Button" {
  interface ButtonPropsVariantOverrides {
    soft: true;
  }
}
declare module "@mui/material/Chip" {
  interface ChipPropsVariantOverrides {
    soft: true;
  }
}
declare module "@mui/material/Paper" {
  interface PaperPropsVariantOverrides {
    tonal: true;
  }
}
