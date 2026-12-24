"use client";

import { useId } from "react";
import Dialog, { type DialogProps } from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import { useLastOpened } from "@/hooks/useLastOpened";
import { type BaseModalConfig, useAppStore } from "@/store/app-store";
import { ModalContent } from "./modals/ModalContent";
import OverlayHeader from "./OverlayHeader";

const MAX_WIDTHS: Record<NonNullable<BaseModalConfig["size"]>, DialogProps["maxWidth"]> = {
  sm: "xs",
  md: "sm",
  lg: "md",
  xl: "md",
  "2xl": "lg",
};

/** The app's one dialog. Open it with `openModal` from the app store. */
export default function ModalContainer() {
  const titleId = useId();
  const modal = useAppStore((state) => state.modal);
  const dismissModal = useAppStore((state) => state.dismissModal);
  const { content, key } = useLastOpened(modal);

  const { title, size = "md", showCloseButton = true, closeOnOverlayClick = true } = content?.props ?? {};

  return (
    <Dialog
      open={!!modal}
      onClose={closeOnOverlayClick ? dismissModal : undefined}
      maxWidth={MAX_WIDTHS[size]}
      aria-labelledby={titleId}
    >
      {content && (
        <>
          <OverlayHeader title={title ?? ""} titleId={titleId} onClose={showCloseButton ? dismissModal : undefined} />
          <DialogContent>
            <ModalContent key={key} modal={content} />
          </DialogContent>
        </>
      )}
    </Dialog>
  );
}
