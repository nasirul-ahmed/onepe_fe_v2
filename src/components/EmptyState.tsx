import type { ReactNode } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  message: ReactNode;
  /** For example a button that clears the filters. */
  action?: ReactNode;
}

/** "Loaded fine, nothing to show." For a failed request use ErrorState. */
export default function EmptyState({ icon: Icon, message, action }: EmptyStateProps) {
  return (
    <Stack spacing={1.5} sx={{ px: 2, py: 4, alignItems: "center", textAlign: "center", color: "text.secondary" }}>
      <Icon size={32} aria-hidden="true" />
      <Typography variant="body2">{message}</Typography>
      {action}
    </Stack>
  );
}
