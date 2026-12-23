import type { TypographyVariantsOptions } from "@mui/material/styles";

const FONT_FAMILY = 'var(--font-work-sans), system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/** Body text is at least 14px and captions at least 12px. */
export const typography: TypographyVariantsOptions = {
  fontFamily: FONT_FAMILY,
  h1: { fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.25, letterSpacing: "-0.02em" },
  h2: { fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.3, letterSpacing: "-0.015em" },
  h3: { fontSize: "1.25rem", fontWeight: 600, lineHeight: 1.35, letterSpacing: "-0.01em" },
  h4: { fontSize: "1.125rem", fontWeight: 600, lineHeight: 1.4, letterSpacing: 0 },
  h5: { fontSize: "1rem", fontWeight: 600, lineHeight: 1.4, letterSpacing: 0 },
  h6: { fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.45, letterSpacing: 0 },
  subtitle1: { fontSize: "1rem", fontWeight: 500, lineHeight: 1.5, letterSpacing: 0 },
  subtitle2: { fontSize: "0.875rem", fontWeight: 500, lineHeight: 1.5, letterSpacing: 0 },
  body1: { fontSize: "1rem", lineHeight: 1.5, letterSpacing: 0 },
  body2: { fontSize: "0.875rem", lineHeight: 1.5, letterSpacing: 0 },
  caption: { fontSize: "0.75rem", lineHeight: 1.45, letterSpacing: 0 },
  overline: {
    fontSize: "0.75rem",
    fontWeight: 600,
    lineHeight: 1.45,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  },
  button: { fontSize: "1rem", fontWeight: 600, lineHeight: 1.25, letterSpacing: 0, textTransform: "none" },
  /** Money. Tabular digits keep amounts aligned and stop them shifting as they change. */
  amount: {
    fontFamily: FONT_FAMILY,
    fontSize: "2rem",
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: "-0.02em",
    fontVariantNumeric: "tabular-nums",
  },
};
