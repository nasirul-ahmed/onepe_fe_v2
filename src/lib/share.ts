import { Capacitor } from "@capacitor/core";
import { Share } from "@capacitor/share";

/** False when the browser doesn't allow it, for example on plain http. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export const canShare = () => Capacitor.isNativePlatform() || typeof navigator.share === "function";

/** Opens the system share sheet. Resolves quietly when the user dismisses it. */
export async function shareLink(text: string, url: string): Promise<void> {
  try {
    if (Capacitor.isNativePlatform()) await Share.share({ text, url });
    else await navigator.share({ text, url });
  } catch (error) {
    const wasDismissed = error instanceof Error && (error.name === "AbortError" || /cancel/i.test(error.message));
    if (!wasDismissed) throw error;
  }
}
