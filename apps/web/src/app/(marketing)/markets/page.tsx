import Link from "next/link";

import { prisma } from "@qagela/db";
import type { Prisma } from "@prisma/client";
import { MarketCard } from "@/components/marketing/MarketCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MarketCategory } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Markets" };

const CATEGORIES: Array<MarketCategory | "ALL"> = [
  "ALL",
  "POLITICS",
  "ECONOMY",
  "SPORT",
  "CULTURE",
  "WEATHER",
];

const SORTS = ["closing", "volume", "price"] as const;
type Sort = (typeof SORTS)[number];

const SAST = new Intl.DateTimeFormat("en-ZA", {
  timeZone: "Africa/Johannesburg",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function MarketsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const categoryParam = (params.category ?? "ALL").toUpperCase();
  const category: MarketCategory | "ALL" = (CATEGORIES as string[]).includes(
    categoryParam
  )
    ? (categoryParam as MarketCategory | "ALL")
    : "ALL";
  const sort: Sort = (SORTS as readonly string[]).includes(params.sort ?? "")
    ? (params.sort as Sort)
    : "closing";

  const orderBy =
    sort === "volume"
      ? [{ volumeCents: "desc" as const }, { closesAt: "asc" as const }]
      : sort === "price"
        ? [{ yesPriceCents: "desc" as const }, { closesAt: "asc" as const }]
        : [{ closesAt: "asc" as const }];

  const where: Prisma.MarketWhereInput = {
    status: "OPEN",
    ...(category !== "ALL" ? { category } : {}),
    ...(q
      ? {
          OR: [
            { question: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { resolutionSource: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const markets = await prisma.market.findMany({ where, orderBy }).catch(() => []);

  const counts = await prisma.market
    .groupBy({ by: ["category"], where: { status: "OPEN" }, _count: { _all: true } })
    .catch(() => []);
  const countByCategory = new Map(counts.map((r) => [r.category, r._count._all]));


  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (category !== "ALL") query.set("category", category);
  if (sort !== "closing") query.set("sort", sort);
  const queryString = query.toString();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Markets</h1>
      <p className="mt-2 text-muted-foreground">
        Open markets — search, filter and sort. All prices are simulated in this
        demo; no real money, licence pending.
      </p>

      <form method="get" className="mt-8 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const next = new URLSearchParams(queryString);
            if (cat === "ALL") next.delete("category");
            else next.set("category", cat);
            const active = category === cat;
            const count =
              cat === "ALL"
                ? Array.from(countByCategory.values()).reduce((a, b) => a + b, 0)
                : countByCategory.get(cat) ?? 0;
            return (
              <Link key={cat} href={`?${next.toString()}`} aria-current={active ? "true" : undefined}>
                <Badge variant={active ? "default" : "secondary"} className="cursor-pointer">
                  {cat} ({count})
                </Badge>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1">
            <label htmlFor="q" className="text-xs font-medium">
              Search markets
            </label>
            <Input id="q" name="q" defaultValue={q} placeholder="e.g. rand, SARB, load-shedding…" />
          </div>
          <div className="space-y-1">
            <label htmlFor="sort" className="text-xs font-medium">
              Sort by
            </label>
            <select
              id="sort"
              name="sort"
              defaultValue={sort}
              className="flex h-9 w-full rounded-md border bg-background px-3 text-sm sm:w-44"
            >
              <option value="closing">Closing soonest</option>
              <option value="volume">Highest volume</option>
              <option value="price">Highest YES price</option>
            </select>
          </div>
          <Button type="submit" variant="outline">
            Apply
          </Button>
          {(q || category !== "ALL" || sort !== "closing") && (
            <Button asChild variant="ghost">
              <Link href="/markets">Reset</Link>
            </Button>
          )}
        </div>
      </form>

      <p className="mt-6 text-sm text-muted-foreground" role="status">
        {markets.length} market{markets.length === 1 ? "" : "s"}
        {category !== "ALL" ? ` in ${category}` : ""} open
        {q ? ` matching "${q}"` : ""}.
      </p>

      {markets.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No open markets match this filter.
          <Link href="/markets" className="ml-2 underline">
            Clear filters
          </Link>
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {markets.map((m) => (
            <MarketCard
              key={m.id}
              question={m.question}
              category={m.category as MarketCategory}
              yesPriceCents={m.yesPriceCents}
              volumeCents={m.volumeCents}
              closesAt={m.closesAt}
              closesAtLabel={SAST.format(new Date(m.closesAt))}
              href={`/markets/${m.slug}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}