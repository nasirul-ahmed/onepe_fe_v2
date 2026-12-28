"use client";

import { type ActiveModalState, MODAL_TYPES } from "@/store/app-store";
import ScratchCardDialog from "@/modules/rewards/ScratchCardDialog";
import AllServicesModal from "./AllServicesModal";
import ConfirmModal from "./ConfirmModal";

export function ModalContent({ modal }: { modal: NonNullable<ActiveModalState> }) {
  switch (modal.type) {
    case MODAL_TYPES.CONFIRM_ACTION:
      return <ConfirmModal {...modal.props} />;
    case MODAL_TYPES.SHOW_ALL_SERVICES:
      return <AllServicesModal />;
    case MODAL_TYPES.SCRATCH_CARD:
      return <ScratchCardDialog card={modal.props.card} />;
    default:
      return null;
  }
}
