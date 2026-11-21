import { NextResponse } from "next/server";

import {
  Ledger,
  netSystemValue,
  setupStandardAccounts,
  userEscrowId,
  userWalletId,
} from "@qagela/ledger";

export const dynamic = "force-dynamic";

export async function GET() {
  // TODO: resolve the authenticated user and load their persisted ledger. For
  // now this demo ledger proves the API is wired to the double-entry engine.
  const ledger = new Ledger();
  setupStandardAccounts(ledger, ["demo"]);

  return NextResponse.json({
    currency: "ZAR",
    balanceCents: ledger.balance(userWalletId("demo")),
    escrowCents: ledger.balance(userEscrowId("demo")),
    // The invariant: every rand is in a wallet, escrow or position.
    netSystemValue: netSystemValue(ledger),
  });
}