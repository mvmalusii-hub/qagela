import { describe, expect, it } from "vitest";

import { Ledger } from "../src";

function baseLedger() {
  const ledger = new Ledger();
  ledger.addAccount({ id: "cash", name: "Cash (asset)", type: "ASSET" });
  ledger.addAccount({ id: "deposits", name: "Customer deposits", type: "LIABILITY" });
  return ledger;
}

describe("Ledger", () => {
  it("rejects an unbalanced entry", () => {
    const ledger = baseLedger();
    expect(() =>
      ledger.post([
        { accountId: "cash", side: "DEBIT", amountCents: 1000 },
        { accountId: "deposits", side: "CREDIT", amountCents: 900 },
      ])
    ).toThrow(/Unbalanced/);
  });

  it("records a matched deposit as asset up + liability up", () => {
    const ledger = baseLedger();
    ledger.post([
      { accountId: "cash", side: "DEBIT", amountCents: 1000 },
      { accountId: "deposits", side: "CREDIT", amountCents: 1000 },
    ]);

    expect(ledger.balance("cash")).toBe(1000);
    expect(ledger.balance("deposits")).toBe(1000);
  });

  it("keeps the double-entry invariant across multiple posts", () => {
    const ledger = baseLedger();
    ledger.post([
      { accountId: "cash", side: "DEBIT", amountCents: 5000 },
      { accountId: "deposits", side: "CREDIT", amountCents: 5000 },
    ]);
    ledger.post([
      { accountId: "cash", side: "CREDIT", amountCents: 2000 },
      { accountId: "deposits", side: "DEBIT", amountCents: 2000 },
    ]);

    expect(ledger.balance("cash")).toBe(3000);
    expect(ledger.balance("deposits")).toBe(3000);
  });
});