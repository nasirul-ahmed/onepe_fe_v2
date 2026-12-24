import { describe, expect, it } from "vitest";
import { formatDay, groupByDay } from "./dates";

const NOW = new Date("2026-01-01T00:30:00+05:30");

describe("formatDay", () => {
  it("uses the local day, across a new year", () => {
    expect(formatDay("2025-12-31T19:00:00Z", NOW)).toBe("Today"); // 00:30 in India
    expect(formatDay("2025-12-31T18:00:00Z", NOW)).toBe("Yesterday"); // 23:30 in India
    expect(formatDay("2025-12-30T12:00:00Z", NOW)).toBe("30 December 2025");
  });
});

describe("groupByDay", () => {
  it("keeps the order and starts a group per day", () => {
    const items = ["2025-12-31T19:00:00Z", "2025-12-31T18:59:00Z", "2025-12-31T10:00:00Z"].map((createdAt) => ({
      createdAt,
    }));
    expect(groupByDay(items, NOW).map(({ day, items: group }) => [day, group.length])).toEqual([
      ["Today", 2],
      ["Yesterday", 1],
    ]);
  });

  it("has no groups for an empty list", () => expect(groupByDay([], NOW)).toEqual([]));
});
