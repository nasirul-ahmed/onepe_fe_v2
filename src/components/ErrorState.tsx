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
    <div
      role="alert"
      className="flex flex-col items-center gap-3 px-4 py-8 text-center text-sm text-on-surface-variant"
    >
      <CircleAlert size={28} className="text-error" aria-hidden="true" />
      <p>{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} disabled={isRetrying}>
          {isRetrying ? "Retrying..." : "Try again"}
        </Button>
      )}
    </div>
  );
}
