import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import ModalContainer from "@/components/ModalContainer";
import { mockApi } from "../../../tests/api";
import { renderWithQueries } from "../../../tests/render";
import ProfileContent from "./ProfileContent";

it("signs out only after the user confirms", async () => {
  const api = mockApi({ "POST /auth/logout": () => ({}) });
  renderWithQueries(
    <>
      <ProfileContent />
      <ModalContainer />
    </>,
  );

  await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
  await screen.findByText("You'll need a new OTP to come back.");
  expect(api.count("POST /auth/logout")).toBe(0);

  await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
  await waitFor(() => expect(api.count("POST /auth/logout")).toBe(1));
});
