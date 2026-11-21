import { describe, expect, it } from "vitest";

import { parimutuelPayout, settlementPayoutCents } from "../src";

describe("parimutuel payout", () => {
  it("shares the net-of-rake pool among the winning side", () => {
    const { payoutPerUnit, rakeCents } = parimutuelPayout(6000, 4000, "YES", 500);
    expect(rakeCents).toBe(500); // 5% of 10000c gross
    expect(payoutPerUnit).toBeCloseTo(9500 / 6000);
  });

  it("returns 0 payout when the winning pool is empty", () => {
    const { payoutPerUnit } = parimutuelPayout(0, 10000, "YES", 0);
    expect(payoutPerUnit).toBe(0);
  });
});

describe("binary settlement", () => {
  it("settles YES and NO longs correctly", () => {
    expect(settlementPayoutCents(10, "YES")).toBe(1000); // 10 shares × R1.00
    expect(settlementPayoutCents(-10, "NO")).toBe(1000);
    expect(settlementPayoutCents(10, "NO")).toBe(0);
    expect(settlementPayoutCents(-10, "YES")).toBe(0);
  });
});