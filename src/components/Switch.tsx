"use client";

import { forwardRef } from "react";
import FormControlLabel from "@mui/material/FormControlLabel";
import MuiSwitch from "@mui/material/Switch";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
  /** Names the switch when the visible text sits outside it. */
  "aria-label"?: string;
}

const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ checked, onChange, disabled, label, className, "aria-label": ariaLabel }, ref) => {
    const control = (
      <MuiSwitch
        checked={checked}
        disabled={disabled}
        onChange={(_, next) => onChange(next)}
        className={label ? undefined : className}
        slotProps={{ input: { ref, "aria-label": ariaLabel } }}
      />
    );

    return label ? <FormControlLabel control={control} label={label} className={className} /> : control;
  },
);

Switch.displayName = "Switch";

export default Switch;
