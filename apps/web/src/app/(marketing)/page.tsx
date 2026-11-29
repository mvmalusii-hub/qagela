import Link from "next/link";

import { prisma } from "@qagela/db";
import { LiveMarkets } from "@/components/market/LiveMarkets";
import { Faq } from "@/components/marketing/Faq";
import { Hero } from "@/components/marketing/Hero";
import { MarketCard } from "@/components/marketing/MarketCard";
import { TrustStrip } from "@/components/marketing/TrustStrip";
import { Button } from "@/components/ui/button";
import type { MarketCategory } from "@/types";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const markets = await prisma.market
    .findMany({
      where: { status: "OPEN" },
      orderBy: { closesAt: "asc" },
      take: 6,
    })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-6xl px-4">
      <Hero />
      <TrustStrip />

      <section className="py-20">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">
            Featured markets
          </h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/markets">View all →</Link>
          </Button>
        </div>

        {markets.length === 0 ? (
          <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No markets yet. Run <code className="rounded bg-muted px-1 py-0.5">pnpm db:seed</code> to
            seed 40 local markets.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
      </section>

      <section className="py-20">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Live markets</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/markets">View all →</Link>
          </Button>
        </div>
        <LiveMarkets />
      </section>

      <Faq />
    </div>
  );
}