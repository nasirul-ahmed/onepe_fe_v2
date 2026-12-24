import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Typography } from "./Typography";

interface MessagePageProps {
  icon: LucideIcon;
  title: string;
  /** "h1" on pages without a header. */
  level?: "h1" | "h2";
  message: string;
  action?: ReactNode;
}

/** A whole page with one message: coming soon, not found, nothing here yet. */
export default function MessagePage({ icon: Icon, title, level = "h2", message, action }: MessagePageProps) {
  return (
    <div className="flex h-full w-full overflow-y-auto">
      {/* Auto margins centre it, and still let it scroll from the top on short screens. */}
      <div className="m-auto flex max-w-sm flex-col items-center gap-3 px-6 py-8 text-center">
        <span className="mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-container text-on-primary-container">
          <Icon size={28} aria-hidden="true" />
        </span>
        <Typography variant="h2" as={level}>
          {title}
        </Typography>
        <Typography variant="muted">{message}</Typography>
        {action && <div className="mt-3 flex w-full flex-col gap-2">{action}</div>}
      </div>
    </div>
  );
}
