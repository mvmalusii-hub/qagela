import { NextResponse } from "next/server";

export async function POST() {
  // TODO: verify PAYMENTS_WEBHOOK_SECRET, then credit the user's ledger via @qagela/ledger.
  return NextResponse.json({
    received: true,
    provider: process.env.PAYMENTS_PROVIDER ?? "stub",
  });
}