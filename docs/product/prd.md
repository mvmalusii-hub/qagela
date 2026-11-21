# PRD — Qagela

## 1. Overview
A South African binary prediction market across politics, economy, sport,
culture and weather.

## 2. Goals / non-goals
- Goals: transparent prices, trust, responsible-gambling controls, regulatory
  readiness.
- Non-goals (for now): real-money payments, KYC, and auth (stubs only); no
  third-party event feeds.

## 3. Personas
- Casual predictor (public catalogue → trade → portfolio).
- Ops staff (resolve markets, review KYC, handle disputes).

## 4. Core flows
1. Browse markets → view implied probabilities.
2. Sign in → deposit → trade YES/NO → settle on resolution.
3. Responsible-gambling limit management and self-exclusion.

## 5. Key entities
- `Market` (question, category, status, prices, closesAt, resolution source).
- `WaitlistEntry`, `User` (stub), `Trade` (stub), `Dispute`.

## 6. Non-functional
- Double-entry ledger for balances (`packages/ledger`).
- Lifecycle state machine (`packages/markets`): create → trade → close →
  resolve → dispute.

## 7. Milestones
- M1: scaffold + seed + waitlist + trust centre (done).
- M2: ledger + orders + wallet wired.
- M3: licensing, KYC and real-money enablement.

## 8. Open questions
- Final product name (see naming note).
- Business model (spread vs. commission) pending legal review.