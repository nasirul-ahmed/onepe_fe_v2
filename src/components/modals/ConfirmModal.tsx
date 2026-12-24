"use client";

import { useRef, useState } from "react";
import Button from "@/components/Button";
import { Typography } from "@/components/Typography";
import { type ModalPayloadMap, MODAL_TYPES, useAppStore } from "@/store/app-store";

type ConfirmModalProps = ModalPayloadMap[typeof MODAL_TYPES.CONFIRM_ACTION];

/** "Are you sure?" for actions that can't be undone. */
export default function ConfirmModal({ message, confirmLabel, onConfirm, errorMessage }: ConfirmModalProps) {
  const closeModal = useAppStore((state) => state.closeModal);
  const setModalBusy = useAppStore((state) => state.setModalBusy);
  const [status, setStatus] = useState<"idle" | "busy" | "failed">("idle");
  const isBusy = status === "busy";
  // A ref, not `status`: two quick taps both see the old state value before a re-render.
  const isLocked = useRef(false);

  const confirm = async () => {
    if (isLocked.current) return;
    isLocked.current = true;
    setStatus("busy");
    setModalBusy(true);
    try {
      await onConfirm();
      closeModal();
    } catch {
      isLocked.current = false;
      setModalBusy(false);
      setStatus("failed");
    }
  };

  return (
    <div className="flex flex-col gap-4 py-3">
      <Typography>{message}</Typography>
      {status === "failed" && (
        <p role="alert" className="text-sm text-error">
          {errorMessage}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button onClick={closeModal} disabled={isBusy}>
          Cancel
        </Button>
        <Button variant="danger" onClick={confirm} loading={isBusy}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}
