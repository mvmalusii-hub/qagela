import { NextResponse } from "next/server";

export async function POST() {
  // TODO: verify KYC_WEBHOOK_SECRET, then update the user's KYC status.
  return NextResponse.json({
    received: true,
    provider: process.env.KYC_PROVIDER_URL ?? "stub",
  });
}