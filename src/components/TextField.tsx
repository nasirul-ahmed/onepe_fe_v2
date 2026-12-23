"use client";

import { type InputHTMLAttributes, type ReactNode, forwardRef, useState } from "react";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MuiTextField from "@mui/material/TextField";
import { CircleAlert, Eye, EyeOff } from "lucide-react";

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "color"> {
  /** Without a label, pass `aria-label`. */
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      name,
      label,
      error,
      helperText,
      fullWidth = true,
      startAdornment,
      endAdornment,
      type = "text",
      className,
      value,
      defaultValue,
      onChange,
      onFocus,
      onBlur,
      disabled,
      required,
      placeholder,
      autoComplete,
      ...inputProps
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";

    const endContent = (
      <>
        {isPassword ? (
          <IconButton
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((shown) => !shown)}
            edge="end"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </IconButton>
        ) : (
          endAdornment
        )}
        {error && <CircleAlert size={18} className="text-error" aria-hidden="true" />}
      </>
    );

    return (
      <MuiTextField
        id={name}
        name={name}
        inputRef={ref}
        type={isPassword && showPassword ? "text" : type}
        label={label}
        // Unlabelled fields are search bars, which sit in a row with other 44px controls.
        size={label ? "medium" : "small"}
        error={!!error}
        helperText={error || helperText}
        {...{ value, defaultValue, onChange, onFocus, onBlur, disabled, required, placeholder, autoComplete, fullWidth }}
        slotProps={{
          // Always raised, so the placeholder stays visible.
          inputLabel: { shrink: true },
          htmlInput: { className, ...inputProps },
          // Read out when it appears, even if focus is already in the field.
          formHelperText: { role: error ? "alert" : undefined },
          input: {
            startAdornment: startAdornment && <InputAdornment position="start">{startAdornment}</InputAdornment>,
            endAdornment: (isPassword || endAdornment || error) && (
              <InputAdornment position="end">{endContent}</InputAdornment>
            ),
          },
        }}
      />
    );
  },
);

TextField.displayName = "TextField";
export default TextField;
