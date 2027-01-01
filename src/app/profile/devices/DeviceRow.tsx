import Chip from "@mui/material/Chip";
import { Monitor, Smartphone } from "lucide-react";
import Button from "@/components/Button";
import { formatDate, formatTime } from "@/lib/dates";
import { getDeviceName } from "@/lib/deviceName";
import type { DeviceSession } from "@/services/auth.services";

interface DeviceRowProps {
  session: DeviceSession;
  onSignOut: () => void;
}

export default function DeviceRow({ session, onSignOut }: DeviceRowProps) {
  const { platform, appVersion, current, lastUsedAt, createdAt } = session;
  const name = getDeviceName(session);
  const Icon = platform === "web" ? Monitor : Smartphone;

  return (
    <li className="flex flex-wrap items-center gap-3 p-4">
      <Icon size={22} className="shrink-0 text-on-surface-variant" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 basis-32 flex-col items-start gap-1">
        <p className="break-words font-semibold text-on-surface">{name}</p>
        {current ? (
          <Chip size="small" variant="soft" color="success" label="This device" />
        ) : (
          <p className="text-sm text-on-surface-variant">
            Last active {formatDate(lastUsedAt)}, <span className="whitespace-nowrap">{formatTime(lastUsedAt)}</span>
          </p>
        )}
        <p className="text-xs text-on-surface-variant">
          Signed in {formatDate(createdAt)}
          {appVersion && ` · App ${appVersion}`}
        </p>
      </div>
      {!current && (
        <Button variant="outline" size="sm" onClick={onSignOut} aria-label={`Sign out ${name}`} className="ml-auto">
          Sign out
        </Button>
      )}
    </li>
  );
}
