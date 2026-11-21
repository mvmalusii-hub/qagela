# Market Mechanism & Reconciliation Model

> Decision record for how Qagela prices and settles markets. The North Star is
> **pure peer-to-peer**: Qagela is an escrow agent and matching venue, never a
> counterparty. Prices move only because *other users* trade at different
> prices — never because Qagela moves a line to manage its own exposure.

## 1. Two mechanisms (both P2P)

| | Parimutuel (tote) | CLOB (order book) |
|---|---|---|
| How price forms | Payout odds derived from the pool at close | Last trade price from matched limit orders |
| Price movement | Implied by pool skew as stakes land | Continuous, driven by order flow |
| Counterparty risk | None — pool-only | None — matched user-to-user |
| Qagela role | Escrow holder | Matching venue |
| Best for | One-shot, thin markets / novelty events | Continuous, liquid markets |

## 2. Recommendation: pure CLOB (default), parimutuel as an option

A binary market has **one price axis** — the price of YES (0–100c):

- `BUY  = buy YES`  (identical to `SELL NO @ 100 − price`)
- `SELL = sell YES` (identical to `BUY  NO @ 100 − price`)

So a single order book on the YES price is the whole market. YES @ 60c **means**
NO @ 40c; there is no second number to keep consistent.

- **Matching**: price-time priority. A marketable taker order crosses with the
  resting maker order and fills at the **maker's** price (the taker gets price
  improvement). This is implemented in `packages/markets` (`OrderBook`).
- **Parimutuel** is kept as `mechanism = PARIMUTUEL` per market
  (`parimutuelPayout`) for cases where a continuous book is overkill.

## 3. Settlement & escrow (the "no excess value" invariant)

For a binary fill at YES price `p` for `q` shares, both sides lock their
*maximum possible loss*:

- Buyer (long YES) locks `p × q` cents.
- Seller (short YES) locks `(100 − p) × q` cents.
- Total locked = `100 × q` cents = **exactly the R1.00-per-share payout**.

So the winner's payout is always fully funded by the two escrow legs — there is
never a shortfall, surplus, or house exposure. See `packages/ledger`
(`tradeEscrow`, `settleToWinner`, `netSystemValue`).

The double-entry invariant every transaction must satisfy:

```
sum(all accounts) = 0
assets = liabilities + revenue
```

Every rand is always exactly one of: **wallet**, **escrow** (open order), or
**position** (pending settlement). `netSystemValue()` asserts 0 and is unit
tested end-to-end.

## 4. Fees (purity first)

- Default `rakeBps = 0`, `makerFeeBps = 0`, `takerFeeBps = 0` — a **pure P2P**
  exchange. Revenue is therefore **withdrawal-fee-only** for the core engine.
- The columns exist in the schema so a maker/taker fee or a parimutuel rake can
  be turned on per-market later **without** migration, if we ever decide to.

## 5. Schema mapping

- `Market.mechanism` → `CLOB` | `PARIMUTUEL`
- `Market.rakeBps`, `makerFeeBps`, `takerFeeBps` → fee config (bp)
- `Order` → resting limit order (side BUY/SELL on YES)
- `Trade` → a matched fill (maker + taker ids, price, qty)
- `Position` → net `netYesQuantity` per user per market
- `Market.settlementPriceCents` → terminal YES price used for settlement

## 6. Files

- `packages/markets/src/index.ts` — `OrderBook`, `parimutuelPayout`,
  `settlementPayoutCents`, `feeCents`, lifecycle.
- `packages/markets/test/*` — matching + settlement unit tests.
- `packages/ledger/src/index.ts` — `Ledger` + escrow/settlement helpers +
  `netSystemValue`.
- `packages/ledger/test/escrow.test.ts` — the P2P round-trip invariant.
- `docs/product/revenue-model.md` — how the platform makes money without
  breaking P2P purity.