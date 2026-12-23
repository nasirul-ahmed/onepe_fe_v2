import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { CircleAlert } from "lucide-react";
import Button from "./Button";

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}

/** Inline "this section failed to load" block, so a failure is never shown as empty data. */
export default function ErrorState({ message, onRetry, isRetrying }: ErrorStateProps) {
  return (
    <Stack role="alert" spacing={1.5} sx={{ px: 2, py: 4, alignItems: "center", textAlign: "center" }}>
      <CircleAlert size={28} className="text-error" aria-hidden="true" />
      <Typography variant="body2" color="textSecondary">
        {message}
      </Typography>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} disabled={isRetrying}>
          {isRetrying ? "Retrying..." : "Try again"}
        </Button>
      )}
    </Stack>
  );
}
