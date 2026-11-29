import { NextResponse } from "next/server";

import { sealMarketsQuery } from "@/lib/realtime";

export const dynamic = "force-dynamic";

/**
 * GET /api/realtime/markets
 *
 * Returns a sealed live query over "Market" rows for the browser to
 * subscribe to with @neon/realtime-react's useLiveQuery. The sealed query
 * is a short-lived bearer capability; clients must renew it before it
 * expires (the client calls this route again as its refreshQuery).
 *
 * Response: { query: SealedLiveQuery<LiveMarketRow>, realtimeUrl: string }
 * If Realtime is not configured (no NEON_REALTIME_SECRET), responds 503
 * with query: null so the client can fall back to static /api/markets data.
 */
export async function GET() {
  if (!process.env.NEON_REALTIME_SECRET) {
    return NextResponse.json(
      {
        query: null,
        realtimeUrl: null,
        error: "Neon Realtime is not configured (NEON_REALTIME_SECRET missing).",
      },
      { status: 503 }
    );
  }

  try {
    const query = await sealMarketsQuery();
    return NextResponse.json({
      query,
      // Public WebSocket endpoint (not a secret); the sealed query is the
      // credential. Returned here so the client needs no NEXT_PUBLIC_ var.
      realtimeUrl: process.env.NEON_REALTIME_URL ?? null,
    });
  } catch (error) {
    console.error("[realtime] failed to seal markets query", error);
    return NextResponse.json(
      { query: null, realtimeUrl: null, error: "Failed to seal live query." },
      { status: 500 }
    );
  }
}
