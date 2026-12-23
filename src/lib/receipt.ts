import { Capacitor } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import * as htmlToImage from "html-to-image";

/** Put this attribute on anything inside the receipt that must not appear in the image (buttons, spinners). */
export const RECEIPT_EXCLUDE = { "data-receipt-exclude": true } as const;

const SHARE_TITLE = "OnePe receipt";

export async function renderReceipt(node: HTMLElement): Promise<string> {
  await document.fonts.ready;
  return htmlToImage.toPng(node, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: getComputedStyle(document.body).backgroundColor, // follows the active theme
    filter: (child) => !(child instanceof HTMLElement && "receiptExclude" in child.dataset),
  });
}

export function canShareReceipt(): boolean {
  return Capacitor.isNativePlatform() || typeof navigator.share === "function";
}

/** Opens the system share sheet with the receipt image. Resolves quietly when the user dismisses it. */
export async function shareReceipt(node: HTMLElement, fileName: string): Promise<void> {
  const dataUrl = await renderReceipt(node);

  try {
    if (Capacitor.isNativePlatform()) {
      const { uri } = await Filesystem.writeFile({
        path: fileName,
        data: dataUrl.split(",")[1],
        directory: Directory.Cache,
      });
      await Share.share({ title: SHARE_TITLE, files: [uri] });
      return;
    }

    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], fileName, { type: "image/png" });
    await navigator.share({ title: SHARE_TITLE, files: [file] });
  } catch (error) {
    const wasDismissed =
      error instanceof Error && (error.name === "AbortError" || /cancel/i.test(error.message));
    if (!wasDismissed) throw error;
  }
}
