import { createTheme } from "@mui/material/styles";
import { COLOR_SCHEME_ATTRIBUTE } from "./colorScheme";
import { components } from "./components";
import { darkPalette, lightPalette } from "./palette";
import { shadows } from "./shadows";
import { RADIUS } from "./shape";
import { typography } from "./typography";

/**
 * One theme for both modes. Colours are CSS variables, so switching mode only changes a class on
 * <html>. In overrides and `sx`, read colours from `theme.vars.palette`: `theme.palette` always
 * holds the light values.
 */
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE },
  colorSchemes: {
    light: { palette: lightPalette },
    dark: { palette: darkPalette },
  },
  shape: { borderRadius: RADIUS.md },
  typography,
  shadows,
  components,
});
