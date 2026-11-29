import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MarketCategory } from "@/types";

const CATEGORY_STYLES: Record<MarketCategory, string> = {
  POLITICS: "bg-emerald-700 text-white hover:bg-emerald-700/90",
  ECONOMY: "bg-zinc-800 text-white hover:bg-zinc-800/90",
  SPORT: "bg-emerald-600 text-white hover:bg-emerald-600/90",
  CULTURE: "bg-zinc-600 text-white hover:bg-zinc-600/90",
  WEATHER: "bg-emerald-500 text-white hover:bg-emerald-500/90",
};

export interface MarketCardProps {
  question: string;
  category: MarketCategory;
  yesPriceCents: number;
  volumeCents?: number;
  closesAt: Date | string;
  closesAtLabel?: string;
  href?: string;
}

export function daysUntilCloses(closesAt: Date | string): number {
  const target = new Date(closesAt).getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((target - now) / (24 * 60 * 60 * 1000)));
}

export function MarketCard({
  question,
  category,
  yesPriceCents,
  volumeCents = 0,
  closesAt,
  closesAtLabel,
  href = "#",
}: MarketCardProps) {
  const probability = Math.min(100, Math.max(0, yesPriceCents));
  const days = daysUntilCloses(closesAt);

  return (
    <Link href={href} className="block h-full">
      <Card className="flex h-full flex-col transition-colors hover:border-emerald-700/40">
        <CardHeader className="gap-3">
          <div className="flex items-center justify-between">
            <Badge className={CATEGORY_STYLES[category]}>{category}</Badge>
            <span className="text-xs text-muted-foreground">{days}d</span>
          </div>
          <CardTitle className="text-base leading-snug">{question}</CardTitle>
        </CardHeader>

        <CardContent className="mt-auto space-y-2">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium">Yes {probability}%</span>
              <span className="text-muted-foreground">
                No {100 - probability}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-emerald-600"
                style={{ width: `${probability}%` }}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Closes in {days} day{days === 1 ? "" : "s"}
            {closesAtLabel ? ` · ${closesAtLabel}` : ""}
            {volumeCents > 0 ? ` · Volume R${(volumeCents / 100).toFixed(2)}` : ""}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}