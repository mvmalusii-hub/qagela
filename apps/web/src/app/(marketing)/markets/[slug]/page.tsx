import Link from "next/link";

import { prisma } from "@qagela/db";
import { TradePanel } from "@/components/market/TradePanel";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function MarketPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const market = await prisma.market
    .findUnique({ where: { slug } })
    .catch(() => null);

  if (!market) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-bold tracking-tight">Market not found</h1>
        <Link href="/markets" className="mt-4 text-sm text-muted-foreground">
          ← Back to markets
        </Link>
      </section>
    );
  }

  const p = market.yesPriceCents;
  const closesLabel = new Intl.DateTimeFormat("en-ZA", {
    timeZone: "Africa/Johannesburg",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(market.closesAt));
  const tradeable = market.status === "OPEN" && !!market.resolutionSource;
  const rakeBps = market.rakeBps ?? 0;
  const makerFeeBps = market.makerFeeBps ?? 0;
  const takerFeeBps = market.takerFeeBps ?? 0;

  return (
    <section className="mx-auto max-w-5xl px-4 py-16">
      <Link href="/markets" className="text-sm text-muted-foreground">
        ← Markets
      </Link>
      <div className="mt-4 flex flex-wrap gap-2">
        <Badge>{market.category}</Badge>
        <Badge variant={market.status === "OPEN" ? "default" : "secondary"}>
          {market.status}
        </Badge>
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">{market.question}</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
        Demo only — simulated prices, no real money. Qagela is actively pursuing
        a South African gambling licence and is not yet licensed. 18+.
      </p>

      {market.description && (
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {market.description}
        </p>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Closes (SAST)
          </p>
          <p className="mt-1 font-medium">{closesLabel}</p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Volume
          </p>
          <p className="mt-1 font-medium">
            R{(market.volumeCents / 100).toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Mechanism
          </p>
          <p className="mt-1 font-medium">{market.mechanism}</p>
        </div>
      </div>

      <div className="mt-4 max-w-xl">
        <div className="mb-1 flex justify-between text-xs">
          <span className="font-medium">Yes {p}%</span>
          <span className="text-muted-foreground">No {100 - p}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-emerald-600" style={{ width: `${p}%` }} />
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {tradeable ? (
          <TradePanel marketId={market.id} yesPrice={p} />
        ) : (
          <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
            <h3 className="font-semibold text-foreground">Not tradeable yet</h3>
            <p className="mt-1">
              {market.status !== "OPEN"
                ? "This market is no longer open for trading."
                : "The resolution source is not declared yet. Trading opens once it is published."}
            </p>
          </div>
        )}
        <div className="rounded-xl border p-6 text-sm text-muted-foreground">
          <h3 className="font-semibold text-foreground">How to trade</h3>
          <p className="mt-1">
            Buy YES or sell YES. Prices are in cents (R0.00–R1.00) and double as
            the implied probability — YES@60c means the market sees a 60% chance.
          </p>
          <p className="mt-3">
            Peer-to-peer only: Qagela never takes the other side, so every YES is
            fully funded by a matching NO. Winning shares pay R1.00 on resolution.
          </p>
          <p className="mt-3">
            Fees: {rakeBps} bps rake / {makerFeeBps} bps maker / {takerFeeBps} bps
            taker (0 = no trading fee in this demo).
          </p>
          <p className="mt-3">
            Demo order book is in-memory — orders reset on restart and are not persisted.
          </p>
        </div>
      </div>

      <div className="mt-8 max-w-3xl rounded-xl border p-6 text-sm text-muted-foreground">
        <h3 className="font-semibold text-foreground">Rules &amp; resolution</h3>
        <p className="mt-2">Resolution source: {market.resolutionSource ?? "Not yet declared"}</p>
        <p className="mt-2">
          Markets resolve YES or NO from the pre-declared public source above, by the close date.
          Disputes freeze settlement until reviewed. See the Trust Centre for the full
          resolution policy and responsible-gambling approach.
        </p>
        <p className="mt-3 text-xs">Demo only — no real money. Not financial advice. 18+. Licence pending.</p>
      </div>
    </section>
  );
}