/**
 * Live market prices, backed by Neon Realtime (beta).
 *
 * Tries the sealed live query from /api/realtime/markets first and renders
 * rows from useLiveQuery. If Realtime is unavailable (beta — not enabled on
 * the Neon project, sealed-query fetch fails, or the subscription errors),
 * it falls back to the existing static /api/markets data so the section
 * still renders.
 */

"use client";

import { useCallback, useEffect, useState } from "react";

import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";

import type { LiveMarketRow } from "@/lib/realtime";

interface StaticMarket {
  id: string;
  question: string;
  yesPriceCents: number;
  noPriceCents: number;
  volumeCents: number;
  status: string;
}

interface SealedResponse {
  query: SealedLiveQuery<LiveMarketRow> | null;
  realtimeUrl: string | null;
  error?: string;
}

async function fetchSealedMarkets(): Promise<SealedResponse> {
  const res = await fetch("/api/realtime/markets", { cache: "no-store" });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as SealedResponse | null;
    throw new Error(body?.error ?? `seal failed: ${res.status}`);
  }
  return (await res.json()) as SealedResponse;
}

function MarketRows({
  rows,
  live,
}: {
  rows: readonly (LiveMarketRow | StaticMarket)[];
  live: boolean;
}) {
  if (rows.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No markets yet. Run <code className="rounded bg-muted px-1 py-0.5">pnpm db:seed</code> to
        seed 40 local markets.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="px-3 py-2 font-medium">Question</th>
            <th className="px-3 py-2 font-medium">Yes</th>
            <th className="px-3 py-2 font-medium">No</th>
            <th className="px-3 py-2 font-medium">Volume</th>
            <th className="px-3 py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.id} className="border-b last:border-0">
              <td className="px-3 py-2">{m.question}</td>
              <td className="px-3 py-2">{m.yesPriceCents}¢</td>
              <td className="px-3 py-2">{m.noPriceCents}¢</td>
              <td className="px-3 py-2">{m.volumeCents}¢</td>
              <td className="px-3 py-2">{m.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-3 py-2 text-xs text-muted-foreground">
        {live ? "Live prices via Neon Realtime (beta)" : "Static prices via /api/markets (Realtime unavailable)"}
      </p>
    </div>
  );
}

function LiveRows({ sealedQuery }: { sealedQuery: SealedLiveQuery<LiveMarketRow> }) {
  const refreshQuery = useCallback(async () => {
    const { query } = await fetchSealedMarkets();
    if (!query) throw new Error("Realtime unavailable");
    return query;
  }, []);

  const { data, status } = useLiveQuery(sealedQuery, { refreshQuery });

  if (status === "error") {
    // Subscription is final in error state — fall back to static data.
    return <StaticRows />;
  }
  if (data === undefined) {
    return <p className="text-sm text-muted-foreground">Connecting to live prices…</p>;
  }
  return <MarketRows rows={data} live />;
}

function StaticRows() {
  const [markets, setMarkets] = useState<StaticMarket[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/markets")
      .then((res) => res.json())
      .then((body) => {
        if (!cancelled) setMarkets(body.markets ?? []);
      })
      .catch(() => {
        if (!cancelled) setMarkets([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (markets === null) {
    return <p className="text-sm text-muted-foreground">Loading markets…</p>;
  }
  return <MarketRows rows={markets} live={false} />;
}

export function LiveMarkets() {
  const [sealed, setSealed] = useState<SealedResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchSealedMarkets()
      .then((body) => {
        if (!cancelled) setSealed(body);
      })
      .catch(() => {
        if (!cancelled) setSealed({ query: null, realtimeUrl: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (sealed === null) {
    return <p className="text-sm text-muted-foreground">Loading markets…</p>;
  }

  if (!sealed.query || !sealed.realtimeUrl) {
    return <StaticRows />;
  }

  // Browser-only client singleton per mount (SSR guide: create the client
  // in the browser, never at module level / never shared between requests).
  const client = createRealtimeClient({
    url: sealed.realtimeUrl,
    logLevel: process.env.NODE_ENV === "development" ? "warn" : "error",
  });

  return (
    <RealtimeProvider client={client}>
      <LiveRows sealedQuery={sealed.query} />
    </RealtimeProvider>
  );
}
