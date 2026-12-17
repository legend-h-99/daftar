import { describe, expect, it } from "vitest";
import { currentDateStr } from "@/lib/format";

describe("currentDateStr", () => {
  it("uses the Riyadh calendar date rather than the previous UTC date", () => {
    const localMidnight = new Date("2026-09-30T21:30:00Z");
    expect(currentDateStr(localMidnight)).toBe("2026-10-01");
  });
});

import { formatDate, parseApiDate, currentMonthStr, toMonthStr } from "@/lib/format";

describe("Riyadh accounting calendar", () => {
  it("interprets zone-less database timestamps as UTC, including invoice PDF/QR timestamps", () => {
    expect(parseApiDate("2026-12-17T22:14:42.302").toISOString()).toBe("2026-12-17T22:14:42.302Z");
    expect(formatDate("2026-12-17T22:14:42.302")).toBe("18/12/2026");
    expect(formatDate("2026-12-18")).toBe("18/12/2026");
    expect(parseApiDate("2026-12-18T01:14:42+03:00").toISOString()).toBe("2026-12-17T22:14:42.000Z");
  });
  it("uses the same Riyadh month as the server at the UTC month boundary", () => {
    expect(currentDateStr(new Date("2026-12-31T22:00:00Z"))).toBe("2027-01-01");
    expect(currentMonthStr(new Date("2026-12-31T22:00:00Z"))).toBe("2027-01");
    expect(toMonthStr("2026-12-31T22:00:00")).toBe("2027-01");
    expect(toMonthStr("2026-12-31")).toBe("2026-12");
  });
});
