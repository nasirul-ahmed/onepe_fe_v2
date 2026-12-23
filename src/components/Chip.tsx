"use client";

import Badge from "@mui/material/Badge";
import MuiChip from "@mui/material/Chip";

interface ChipProps {
  label: string;
  /** Short note on the top edge, such as "Popular". */
  badge?: string;
  onClick?: () => void;
  className?: string;
}

/** A tappable chip that fills its container, for quick choices. */
export const Chip = ({ label, badge, onClick, className }: ChipProps) => (
  <Badge
    badgeContent={badge}
    color="success"
    className="w-full"
    sx={{ "& .MuiBadge-badge": { right: "50%", fontSize: "0.625rem", height: 16, px: 0.75 } }}
  >
    <MuiChip
      component="button"
      variant="outlined"
      label={label}
      onClick={onClick}
      className={className}
      sx={{
        width: "100%",
        fontWeight: 600,
        backgroundColor: "background.paper",
        "& .MuiChip-label": { px: 0 }, // room for four in a row on the narrowest phones
      }}
    />
  </Badge>
);
