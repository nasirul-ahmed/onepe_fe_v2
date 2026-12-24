import { describe, expect, it } from "vitest";
import { canTypeAmount, getAmountError } from "./topupAmount";

describe("getAmountError", () => {
  it.each(["1", "10.5", "50000"])("accepts ₹%s", (amount) => expect(getAmountError(amount)).toBeUndefined());
  it.each(["", "0", "0.99", "10.", "1.555"])("asks for ₹1 or more for '%s'", (amount) =>
    expect(getAmountError(amount)).toContain("₹1 or more"),
  );
  it("explains the upper limit", () => expect(getAmountError("50000.01")).toContain("up to ₹50,000"));
});

describe("canTypeAmount", () => {
  it.each(["", "10", "10.", "10.55"])("allows '%s'", (text) => expect(canTypeAmount(text)).toBe(true));
  it.each(["10.555", "1e5", "-1", "1,000"])("blocks '%s'", (text) => expect(canTypeAmount(text)).toBe(false));
});
