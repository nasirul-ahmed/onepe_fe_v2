"use client";

import MuiChip from "@mui/material/Chip";

interface ChipProps {
  label: string;
  onClick: () => void;
  selected?: boolean;
  disabled?: boolean;
}

/** A tappable chip that fills its container, for quick choices. */
export const Chip = ({ label, onClick, selected = false, disabled }: ChipProps) => (
  <MuiChip
    component="button"
    type="button"
    variant={selected ? "filled" : "outlined"}
    color={selected ? "primary" : "default"}
    aria-pressed={selected}
    label={label}
    onClick={onClick}
    disabled={disabled}
    sx={{
      width: "100%",
      fontWeight: 600,
      "& .MuiChip-label": { px: 0 }, // room for four in a row on the narrowest phones
    }}
  />
);
