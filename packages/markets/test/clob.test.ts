import { describe, expect, it } from "vitest";

import { OrderBook, type LimitOrder } from "../src";

const buy = (
  id: string,
  priceCents: number,
  quantity: number,
  userId = "u1"
): LimitOrder => ({ id, userId, side: "BUY", priceCents, quantity });

const sell = (
  id: string,
  priceCents: number,
  quantity: number,
  userId = "u2"
): LimitOrder => ({ id, userId, side: "SELL", priceCents, quantity });

describe("OrderBook (CLOB)", () => {
  it("fills a marketable taker buy against the resting ask at maker price", () => {
    const book = new OrderBook();
    book.place(sell("s1", 60, 100));
    const r = book.match(buy("b1", 60, 100));

    expect(r.fills).toEqual([
      { makerOrderId: "s1", takerOrderId: "b1", priceCents: 60, quantity: 100 },
    ]);
    expect(r.remainingQuantity).toBe(0);
    expect(book.bestAskCents()).toBeNull();
  });

  it("does not cross when the limit price is outside the book", () => {
    const book = new OrderBook();
    book.place(sell("s1", 60, 100));
    const r = book.match(buy("b1", 55, 100));

    expect(r.fills).toEqual([]);
    expect(r.remainingQuantity).toBe(100);
  });

  it("gives the taker price improvement and leaves a remainder", () => {
    const book = new OrderBook();
    book.place(sell("s1", 58, 40));
    book.place(sell("s2", 62, 40));
    const r = book.match(buy("b1", 65, 100));

    expect(r.fills).toEqual([
      { makerOrderId: "s1", takerOrderId: "b1", priceCents: 58, quantity: 40 },
      { makerOrderId: "s2", takerOrderId: "b1", priceCents: 62, quantity: 40 },
    ]);
    expect(r.remainingQuantity).toBe(20);
    expect(r.lastPriceCents).toBe(62);
  });

  it("matches a sell against the best bid", () => {
    const book = new OrderBook();
    book.place(buy("b1", 55, 10));
    book.place(buy("b2", 57, 10));
    const r = book.match(sell("s1", 56, 15));

    // SELL limit 56 crosses only bids >= 56 → b2 (57) fills; b1 (55) does not.
    expect(r.fills).toEqual([
      { makerOrderId: "b2", takerOrderId: "s1", priceCents: 57, quantity: 10 },
    ]);
    expect(r.remainingQuantity).toBe(5);
    expect(r.lastPriceCents).toBe(57);
  });

  it("computes a quote/midpoint", () => {
    const book = new OrderBook();
    book.place(buy("b1", 55, 10));
    book.place(sell("s1", 60, 10));

    expect(book.quote()).toEqual({
      bestBidCents: 55,
      bestAskCents: 60,
      midCents: 58,
    });
  });
});