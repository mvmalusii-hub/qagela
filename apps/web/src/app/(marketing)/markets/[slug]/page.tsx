import Link from "next/link";

import { prisma } from "@qagela/db";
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

  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <Link href="/markets" className="text-sm text-muted-foreground">
        ← Markets
      </Link>
      <div className="mt-4">
        <Badge>{market.category}</Badge>
      </div>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">
        {market.question}
      </h1>
      <p className="mt-2 text-muted-foreground">
        Yes {market.yesPriceCents}% · No {market.noPriceCents}%
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        Resolution source: {market.resolutionSource ?? "To be confirmed"}
      </p>
      {/* TODO: add the public market view (price chart + how to join). */}
    </section>
  );
}