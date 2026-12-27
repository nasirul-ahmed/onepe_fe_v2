import { expect, it } from "vitest";
import { createRequestId } from "./requestId";

it("makes a different, valid v4 UUID every time", () => {
  const ids = Array.from({ length: 100 }, createRequestId);
  ids.forEach((id) => expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/));
  expect(new Set(ids).size).toBe(100);
});
