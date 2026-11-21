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

  return (
    <section className="mx-auto max-w-5xl px-4 py-16">
      <Link href="/markets" className="text-sm text-muted-foreground">
        ← Markets
      </Link>
      <div className="mt-4">
        <Badge>{market.category}</Badge>
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">{market.question}</h1>

      <div className="mt-4 max-w-xl">
        <div className="mb-1 flex justify-between text-xs">
          <span className="font-medium">Yes {p}%</span>
          <span className="text-muted-foreground">No {100 - p}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-emerald-600" style={{ width: `${p}%` }} />
        </div>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        Resolution source: {market.resolutionSource ?? "To be confirmed"}
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <TradePanel marketId={market.id} yesPrice={p} />
        <div className="rounded-xl border p-6 text-sm text-muted-foreground">
          <h3 className="font-semibold text-foreground">How to trade</h3>
          <p className="mt-1">
            Buy YES or sell YES. Prices are in cents (R0.00–R1.00) and double as
            the implied probability — YES@60c means the market sees a 60% chance.
          </p>
          {/* TODO: add the price chart and live order-book readout. */}
        </div>
      </div>
    </section>
  );
}