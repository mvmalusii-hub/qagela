export type MarketCategory =
  | "POLITICS"
  | "ECONOMY"
  | "SPORT"
  | "CULTURE"
  | "WEATHER";

export type MarketStatus = "OPEN" | "CLOSED" | "RESOLVED" | "DISPUTED";

export type CurrencyMode = "demo" | "real";

export interface MarketSummary {
  id: string;
  slug: string;
  question: string;
  category: MarketCategory;
  status: MarketStatus;
  yesPriceCents: number;
  noPriceCents: number;
  closesAt: string;
  resolutionSource?: string | null;
}