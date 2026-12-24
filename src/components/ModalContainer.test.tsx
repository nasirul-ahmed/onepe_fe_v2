import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { MODAL_TYPES, useAppStore } from "@/store/app-store";
import ModalContainer from "./ModalContainer";

it("stays open until the confirmed action has an answer, and shows a failure", async () => {
  let fail = () => {};
  render(<ModalContainer />);
  act(() =>
    useAppStore.getState().openModal(MODAL_TYPES.CONFIRM_ACTION, {
      title: "Sign out everywhere?",
      message: "Every device will be signed out.",
      confirmLabel: "Sign out everywhere",
      errorMessage: "Couldn't sign out your devices.",
      onConfirm: () => new Promise((_, reject) => (fail = () => reject(new Error("offline")))),
    }),
  );

  await userEvent.click(screen.getByRole("button", { name: "Sign out everywhere" }));
  await userEvent.keyboard("{Escape}");
  act(() => useAppStore.getState().dismissModal()); // Android's back button
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(useAppStore.getState().modal).not.toBeNull();

  await act(async () => fail());
  await screen.findByText("Couldn't sign out your devices.");
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(useAppStore.getState().modal).toBeNull();
});
