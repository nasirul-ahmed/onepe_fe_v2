"use client";

import { type ElementType, type HTMLAttributes, forwardRef } from "react";
import MuiTypography, { type TypographyProps as MuiTypographyProps } from "@mui/material/Typography";

type HeadingVariant = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface TypographyProps extends Omit<HTMLAttributes<HTMLElement>, "color"> {
  /** `p` is body text, `medium` is larger and emphasised, `small` is a label, `amount` is money. */
  variant?: HeadingVariant | "p" | "medium" | "small" | "muted" | "amount";
  weight?: "normal" | "medium" | "semibold" | "bold" | "extrabold";
  textColor?: "default" | "muted" | "primary" | "success";
  /** The HTML element, when it should differ from the variant's own. */
  as?: ElementType;
}

const VARIANTS = {
  p: "body2",
  medium: "subtitle1",
  small: "subtitle2",
  muted: "body2",
} as const;

const WEIGHTS = { normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800 } as const;

const COLORS = {
  default: undefined, // inherit, so text inside buttons and coloured panels stays readable
  muted: "textSecondary",
  primary: "primary",
  success: "success",
} as const satisfies Record<string, MuiTypographyProps["color"]>;

const isHeading = (variant: string): variant is HeadingVariant => /^h[1-6]$/.test(variant);

const Typography = forwardRef<HTMLElement, TypographyProps>(
  ({ variant = "p", weight, textColor, as, ...props }, ref) => (
    <MuiTypography
      ref={ref}
      variant={isHeading(variant) || variant === "amount" ? variant : VARIANTS[variant]}
      component={as ?? (isHeading(variant) ? variant : "p")}
      color={COLORS[textColor ?? (variant === "muted" ? "muted" : "default")]}
      sx={weight && { fontWeight: WEIGHTS[weight] }}
      {...props}
    />
  ),
);

Typography.displayName = "Typography";

export { Typography };
