import { prisma } from "@qagela/db";
import { MarketCard } from "@/components/marketing/MarketCard";
import type { MarketCategory } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Markets" };

export default async function MarketsPage() {
  const markets = await prisma.market
    .findMany({
      where: { status: "OPEN" },
      orderBy: { closesAt: "asc" },
    })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Markets</h1>
      <p className="mt-2 text-muted-foreground">
        All open markets, ordered by close date.
      </p>

      {markets.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No markets yet.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {markets.map((m) => (
            <MarketCard
              key={m.id}
              question={m.question}
              category={m.category as MarketCategory}
              yesPriceCents={m.yesPriceCents}
              closesAt={m.closesAt}
              href={`/markets/${m.slug}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}