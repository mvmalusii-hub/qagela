import { NextResponse } from "next/server";

import { prisma } from "@qagela/db";
import { OrderBook, type LimitOrder, type OrderSide } from "@qagela/markets";
import { tradeEscrow } from "@qagela/ledger";

export const dynamic = "force-dynamic";

// In-memory book per market. NOTE: reference implementation — production should
// persist resting orders in the `Order` table and mutate the book in a
// transaction. This wires the CLOB matching engine + escrow journal today.
const books = new Map<string, OrderBook>();

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const marketId = typeof body.marketId === "string" ? body.marketId : "";
  const userId = typeof body.userId === "string" ? body.userId : "anon";
  const side = body.side as OrderSide;
  const priceCents = typeof body.priceCents === "number" ? Math.round(body.priceCents) : NaN;
  const quantity = typeof body.quantity === "number" ? Math.round(body.quantity) : NaN;

  if (side !== "BUY" && side !== "SELL") {
    return NextResponse.json({ error: "side must be BUY or SELL." }, { status: 400 });
  }
  if (!Number.isInteger(priceCents) || priceCents < 1 || priceCents > 99) {
    return NextResponse.json({ error: "priceCents must be an integer 1–99." }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return NextResponse.json({ error: "quantity must be a positive integer." }, { status: 400 });
  }

  const market = await prisma.market.findUnique({ where: { id: marketId } }).catch(() => null);
  if (!market) {
    return NextResponse.json({ error: "Market not found." }, { status: 404 });
  }
  if (market.status !== "OPEN") {
    return NextResponse.json({ error: "Market is not open for trading." }, { status: 409 });
  }

  let book = books.get(marketId);
  if (!book) {
    book = new OrderBook();
    books.set(marketId, book);
  }

  const incoming: LimitOrder = {
    id: crypto.randomUUID(),
    userId,
    side,
    priceCents,
    quantity,
  };

  const result = book.match(incoming);

  // Balanced escrow journal for each fill: buyer locks p·q, seller locks (100−p)·q.
  // Replace the placeholder account ids with the real order owners on persist.
  const journal = result.fills.flatMap((fill) =>
    tradeEscrow("buyer", "seller", fill.priceCents, fill.quantity)
  );

  if (result.remainingQuantity > 0) {
    book.place({ ...incoming, quantity: result.remainingQuantity });
  }

  return NextResponse.json({
    fills: result.fills,
    remainingQuantity: result.remainingQuantity,
    lastPriceCents: result.lastPriceCents,
    escrowJournal: journal,
    message:
      result.remainingQuantity > 0 ? "Partial fill — remainder now resting" : "Filled",
  });
}