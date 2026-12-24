import { describe, expect, it } from "vitest";
import { cleanPhoneNumber, toMobileDigits } from "./utils";

describe("mobile numbers", () => {
  it.each([
    ["+91 98765 43211", "9876543211"],
    ["09876543211", "9876543211"],
    ["9123456789", "9123456789"], // starts with 91, but that isn't the country code
    ["98765", "98765"],
  ])("reads '%s' as %s", (typed, digits) => {
    expect(toMobileDigits(typed)).toBe(digits);
    expect(cleanPhoneNumber(typed)).toBe(digits);
  });
});
