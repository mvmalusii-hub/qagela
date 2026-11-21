import type {
  Fill,
  LimitOrder,
  Market,
  MarketCategory,
  MarketMechanism,
  MatchResult,
  OrderSide,
  Outcome,
  Quote,
} from "./types";

export type * from "./types";

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function createMarket(input: {
  id: string;
  slug: string;
  question: string;
  category: MarketCategory;
  yesPriceCents: number;
  closesAt: Date;
  mechanism?: MarketMechanism;
  rakeBps?: number;
  makerFeeBps?: number;
  takerFeeBps?: number;
}): Market {
  const p = clamp(Math.round(input.yesPriceCents), 0, 100);

  return {
    id: input.id,
    slug: input.slug,
    question: input.question,
    category: input.category,
    status: "OPEN",
    mechanism: input.mechanism ?? "CLOB",
    yesPriceCents: p,
    noPriceCents: 100 - p,
    closesAt: input.closesAt,
    rakeBps: input.rakeBps ?? 0,
    makerFeeBps: input.makerFeeBps ?? 0,
    takerFeeBps: input.takerFeeBps ?? 0,
  };
}

// --- CLOB ---------------------------------------------------------------
// A binary market has ONE price axis: the price of YES (0–100 cents).
//   BUY  = buy YES  (identical to selling NO @ 100 - price)
//   SELL = sell YES (identical to buying  NO @ 100 - price)
export class OrderBook {
  private bids: LimitOrder[] = []; // sorted descending by price
  private asks: LimitOrder[] = []; // sorted ascending by price

  snapshot(): { bids: LimitOrder[]; asks: LimitOrder[] } {
    return { bids: [...this.bids], asks: [...this.asks] };
  }

  bestBidCents(): number | null {
    return this.bids[0]?.priceCents ?? null;
  }

  bestAskCents(): number | null {
    return this.asks[0]?.priceCents ?? null;
  }

  quote(): Quote {
    const bestBidCents = this.bestBidCents();
    const bestAskCents = this.bestAskCents();
    const midCents =
      bestBidCents !== null && bestAskCents !== null
        ? Math.round((bestBidCents + bestAskCents) / 2)
        : (bestBidCents ?? bestAskCents);
    return { bestBidCents, bestAskCents, midCents };
  }

  // Insert a passive (maker) order onto the book.
  place(order: LimitOrder): void {
    const list = order.side === "BUY" ? this.bids : this.asks;
    const cmp =
      order.side === "BUY"
        ? (a: LimitOrder, b: LimitOrder) => b.priceCents - a.priceCents
        : (a: LimitOrder, b: LimitOrder) => a.priceCents - b.priceCents;
    insertSorted(list, order, cmp);
  }

  match(incoming: LimitOrder): MatchResult {
    const fills: Fill[] = [];
    let remaining = incoming.quantity;
    let lastPriceCents: number | null = null;

    while (remaining > 0) {
      const resting = incoming.side === "BUY" ? this.asks : this.bids;
      const top = resting[0];

      const crossed =
        top &&
        (incoming.side === "BUY"
          ? top.priceCents <= incoming.priceCents
          : top.priceCents >= incoming.priceCents);
      if (!crossed) break;

      const qty = Math.min(top.quantity, remaining);
      fills.push({
        makerOrderId: top.id,
        takerOrderId: incoming.id,
        priceCents: top.priceCents,
        quantity: qty,
      });
      lastPriceCents = top.priceCents;
      remaining -= qty;
      top.quantity -= qty;
      if (top.quantity === 0) resting.shift();
    }

    return { fills, remainingQuantity: remaining, lastPriceCents };
  }
}

function insertSorted(
  list: LimitOrder[],
  order: LimitOrder,
  cmp: (a: LimitOrder, b: LimitOrder) => number
): void {
  const idx = list.findIndex((o) => cmp(order, o) < 0);
  if (idx === -1) list.push(order);
  else list.splice(idx, 0, order);
}

// --- Settlement ----------------------------------------------------------
// Binary contract face value = R1.00 (100c). Payout = winning shares × 100c.
export function settlementPayoutCents(
  netYesQuantity: number,
  outcome: Outcome
): number {
  const winning =
    outcome === "YES" ? Math.max(0, netYesQuantity) : Math.max(0, -netYesQuantity);
  return winning * 100;
}

// --- Parimutuel ----------------------------------------------------------
// Pool-based: winners share the net-of-rake pool pro-rata to their stake.
export function parimutuelPayout(
  yesPoolCents: number,
  noPoolCents: number,
  winningOutcome: Outcome,
  rakeBps = 0
): { payoutPerUnit: number; rakeCents: number } {
  const gross = yesPoolCents + noPoolCents;
  const rakeCents = Math.floor((gross * rakeBps) / 10000);
  const net = gross - rakeCents;
  const winningPool = winningOutcome === "YES" ? yesPoolCents : noPoolCents;
  return {
    payoutPerUnit: winningPool > 0 ? net / winningPool : 0,
    rakeCents,
  };
}

// --- Fees (basis points; 0 = pure P2P) -----------------------------------
export function feeCents(amountCents: number, bps: number): number {
  return Math.floor((amountCents * bps) / 10000);
}

// --- Lifecycle -----------------------------------------------------------
export function closeMarket(market: Market): Result<Market> {
  if (market.status !== "OPEN") {
    return { ok: false, error: `Cannot close a market with status ${market.status}` };
  }
  return { ok: true, value: { ...market, status: "CLOSED" } };
}

export function resolveMarket(market: Market, outcome: Outcome): Result<Market> {
  if (market.status !== "CLOSED" && market.status !== "OPEN") {
    return { ok: false, error: `Cannot resolve a market with status ${market.status}` };
  }
  return { ok: true, value: { ...market, status: "RESOLVED", outcome } };
}

export function disputeMarket(market: Market): Result<Market> {
  if (market.status === "DISPUTED") {
    return { ok: false, error: "Market is already disputed" };
  }
  return { ok: true, value: { ...market, status: "DISPUTED" } };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}