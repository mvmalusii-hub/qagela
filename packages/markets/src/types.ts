export type MarketCategory =
  | "POLITICS"
  | "ECONOMY"
  | "SPORT"
  | "CULTURE"
  | "WEATHER";

export type MarketStatus = "OPEN" | "CLOSED" | "RESOLVED" | "DISPUTED";
export type MarketMechanism = "CLOB" | "PARIMUTUEL";
export type Outcome = "YES" | "NO";
export type OrderSide = "BUY" | "SELL"; // on the YES-price axis

export interface Market {
  id: string;
  slug: string;
  question: string;
  category: MarketCategory;
  status: MarketStatus;
  mechanism: MarketMechanism;
  yesPriceCents: number;
  noPriceCents: number;
  closesAt: Date;
  outcome?: Outcome;
  // Fee/revenue config (basis points). 0 = pure P2P / withdrawal-fee-only.
  rakeBps?: number;
  makerFeeBps?: number;
  takerFeeBps?: number;
}

export interface LimitOrder {
  id: string;
  userId: string;
  side: OrderSide;
  priceCents: number;
  quantity: number;
}

export interface Fill {
  makerOrderId: string;
  takerOrderId: string;
  priceCents: number;
  quantity: number;
}

export interface MatchResult {
  fills: Fill[];
  remainingQuantity: number;
  lastPriceCents: number | null;
}

export interface Quote {
  bestBidCents: number | null;
  bestAskCents: number | null;
  midCents: number | null;
}