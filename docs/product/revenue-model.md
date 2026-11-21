# Revenue Model

> Principles: the exchange itself stays **pure P2P**. On-market revenue is thin
> on purpose so the venue never has an incentive to move prices or take sides.

## 1. Primary (launch): withdrawal fees only

- `rakeBps = 0`, `makerFeeBps = 0`, `takerFeeBps = 0` by default.
- A flat (or cost-based) fee on **withdrawals only**. Clean, transparent, and it
  never penalises trading.

## 2. Core (post-launch, off-ledger): data & insights licensing

- Sell **aggregated** prediction data and market-implied probabilities to media,
  researchers and institutions (e.g. "what is the market's implied probability
  the SARB cuts in Q1?").
- Zero impact on P2P integrity — it is a by-product of the order book, not a tax
  on it.

## 3. Power users: premium / API subscription

- SaaS tier for: live market data via API, alerts, analytics, exports, and an
  ad-free experience.
- Same integrity profile as #2.

## 4. Optional, gated, and treated with care

- **Market creation fee** for user-proposed markets — a curation/anti-spam gate
  (kept low so "anyone can propose a market" survives).
- **Sponsored/curated markets** from media partners — only with clear
  sponsorship disclosure to avoid compromising editorial integrity.
- **B2B white-label** — license the engine (ledger + matching + settlement) to
  other communities/verticals.

## 5. Explicitly avoided

- House spread / vig on every trade (breaks P2P purity, creates counterparty
  exposure).
- Front-running or order-flow selling.
- Advertising that clutters the trading surface.

## 6. Implementation status

- Fee knobs exist in `Market` (`rakeBps`, `makerFeeBps`, `takerFeeBps`) but
  default to 0.
- No billing/entitlement system is built yet — the Premium/API tier is a stub
  (`AUTH_SECRET`, feature flags) and remains future work.