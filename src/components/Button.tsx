"use client";

import { type ButtonHTMLAttributes, forwardRef } from "react";
import MuiButton, { type ButtonProps as MuiButtonProps } from "@mui/material/Button";
import type { LucideIcon } from "lucide-react";

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  /** Leave out for a plain button styled with `className`. */
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Shows a spinner in place of the content and blocks clicks. */
  loading?: boolean;
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
}

const VARIANT_PROPS: Record<
  NonNullable<ButtonProps["variant"]>,
  Pick<MuiButtonProps, "variant" | "color">
> = {
  primary: { variant: "contained", color: "primary" },
  secondary: { variant: "contained", color: "secondary" },
  outline: { variant: "outlined", color: "primary" },
  ghost: { variant: "text", color: "inherit" },
  danger: { variant: "contained", color: "error" },
};

const SIZES = { xs: "small", sm: "small", md: "medium", lg: "large", xl: "large" } as const;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "ghost", size = "md", icon: Icon, iconPosition = "left", children, ...props }, ref) => {
    const icon = Icon && <Icon size={18} aria-hidden="true" />;

    return (
      <MuiButton
        ref={ref}
        size={SIZES[size]}
        startIcon={iconPosition === "left" ? icon : undefined}
        endIcon={iconPosition === "right" ? icon : undefined}
        {...VARIANT_PROPS[variant]}
        {...props}
      >
        {children}
      </MuiButton>
    );
  },
);

Button.displayName = "Button";

export default Button;
