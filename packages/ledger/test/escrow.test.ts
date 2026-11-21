import { describe, expect, it } from "vitest";

import {
  Ledger,
  deposit,
  lockToEscrow,
  netSystemValue,
  releaseFromEscrow,
  settleToWinner,
  setupStandardAccounts,
  tradeEscrow,
} from "../src";

describe("escrow / settlement ledger", () => {
  it("stays balanced (netSystemValue === 0) through a full P2P trade", () => {
    const ledger = new Ledger();
    setupStandardAccounts(ledger, ["alice", "bob"]);

    ledger.post(deposit("alice", 6000));
    ledger.post(deposit("bob", 6000));
    expect(netSystemValue(ledger)).toBe(0);

    // Alice is taker BUYing 100 YES @ 60c; Bob is the maker (short YES).
    // Alice locks 60 × 100 = 6000c ; Bob locks 40 × 100 = 4000c.
    ledger.post(tradeEscrow("alice", "bob", 60, 100));
    expect(netSystemValue(ledger)).toBe(0);

    // YES wins → Alice takes both escrows (6000 + 4000 = 10000c = 100 × R1.00).
    ledger.post(settleToWinner("alice", 6000, "bob", 4000));
    expect(netSystemValue(ledger)).toBe(0);
    expect(ledger.balance("wallet:alice")).toBe(10000);
    expect(ledger.balance("wallet:bob")).toBe(2000); // 6000 deposit − 4000 lost
  });

  it("refunds escrow to the wallet on cancellation", () => {
    const ledger = new Ledger();
    setupStandardAccounts(ledger, ["alice"]);

    ledger.post(deposit("alice", 1000));
    ledger.post(lockToEscrow("alice", 400));
    expect(ledger.balance("escrow:alice")).toBe(400);
    expect(ledger.balance("wallet:alice")).toBe(600);

    ledger.post(releaseFromEscrow("alice", 400));
    expect(ledger.balance("escrow:alice")).toBe(0);
    expect(ledger.balance("wallet:alice")).toBe(1000);
    expect(netSystemValue(ledger)).toBe(0);
  });
});