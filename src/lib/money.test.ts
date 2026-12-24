import { describe, expect, it } from "vitest";
import { formatPaise, formatRupees } from "./money";

describe("formatPaise", () => {
  it.each([
    [0, "₹0.00"],
    [5, "₹0.05"],
    [50_000, "₹500.00"],
    [123_456_789, "₹12,34,567.89"],
    [-23_900, "-₹239.00"],
  ])("shows %i paise as %s", (paise, text) => expect(formatPaise(paise)).toBe(text));

  it("never shows a missing amount as zero", () => expect(formatPaise(Number.NaN)).toBe("₹—"));
});

describe("formatRupees", () => {
  it.each([
    [399, "₹399"],
    [399.5, "₹399.50"],
    [50_000, "₹50,000"],
  ])("shows %d rupees as %s", (rupees, text) => expect(formatRupees(rupees)).toBe(text));
});
