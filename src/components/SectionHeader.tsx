import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

interface SectionHeaderProps {
  title: string;
  level?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  hideLeadingBar?: boolean;
  /** For example a "See All" button. */
  trailing?: ReactNode;
  /** Extra classes for the title. */
  classes?: string;
}

export default function SectionHeader({
  title,
  level = "h2",
  hideLeadingBar = false,
  trailing,
  classes,
}: SectionHeaderProps) {
  return (
    <Stack direction="row" sx={{ width: "100%", alignItems: "center", justifyContent: "space-between" }}>
      <Stack direction="row" spacing={1.5} className={classes} sx={{ alignItems: "center" }}>
        {!hideLeadingBar && (
          <Box
            aria-hidden="true"
            sx={{ width: 4, height: 20, borderRadius: "999px", backgroundColor: "primary.main" }}
          />
        )}
        <Typography variant="h5" component={level}>
          {title}
        </Typography>
      </Stack>
      {trailing}
    </Stack>
  );
}
