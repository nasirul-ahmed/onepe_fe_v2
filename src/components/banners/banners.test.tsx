import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { mockApi } from "../../../tests/api";
import { router } from "../../../tests/navigation";
import { renderWithQueries } from "../../../tests/render";
import BannerCarousel from "./BannerCarousel";

function openBanners(props: object, data: object = {}) {
  const banner = { id: "b1", component: "promo_banner", version: 1, priority: 0, data: { props, ...data } };
  mockApi({ "GET /banners": () => ({ body: { items: [banner] } }) });
  router.open("/home");
  return renderWithQueries(<BannerCarousel />);
}

it("the whole banner opens its page; an old button text isn't shown", async () => {
  openBanners({ title: "Add money", subtitle: "Ready in seconds", ctaText: "Go", action: "/home/wallet-topup" });
  await userEvent.click(await screen.findByRole("button", { name: /Add money.*Ready in seconds/ }));
  expect(router.current()).toBe("/home/wallet-topup");
  expect(screen.queryByText("Go")).toBeNull();
});

it("a banner without a page to open isn't a button", async () => {
  openBanners({ title: "Service hours" });
  await screen.findByText("Service hours");
  expect(screen.queryByRole("button")).toBeNull();
});

it("keeps the text when the picture can't be loaded", async () => {
  const { container } = openBanners({ title: "Offer", imageUrl: "https://example.com/a.png", action: "/home" });
  await screen.findByText("Offer");
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  screen.getByRole("button", { name: "Offer" });
});
