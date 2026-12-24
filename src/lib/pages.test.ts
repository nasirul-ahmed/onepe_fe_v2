import { expect, it } from "vitest";
import { flattenPages } from "./pages";

const page = (...ids: string[]) => ({ items: ids.map((id) => ({ id })), totalItems: 3, totalPages: 2, morePages: false });

it("lists an item once when a new transaction pushed it onto the next page", () => {
  const items = flattenPages({ pages: [page("a", "b"), page("b", "c")], pageParams: [1, 2] });
  expect(items.map(({ id }) => id)).toEqual(["a", "b", "c"]);
});
