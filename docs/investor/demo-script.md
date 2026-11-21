# Demo Script

Setup: local Postgres running, `.env` created, `pnpm db:push && pnpm db:seed &&
pnpm dev` complete. Open http://localhost:3000.

## 1. Landing (0:00)
- Show hero + featured markets. Note the demo-mode indicator and Trust Strip.

## 2. Market catalogue (0:30)
- Open `/markets`, browse the 40 seeded markets, click into one to show the
  public view and resolution source.

## 3. Waitlist (1:00)
- Open `/waitlist`, submit an email, show the Prisma-backed entry (409 on
  duplicate email).

## 4. Trust centre (1:30)
- Open `/trust`, show the six sections and link into `/trust/*` and `/legal/*`.

## 5. Trading surface (2:00)
- Open the `(app)` trading route and show the order book/chart/trade/panel
  placeholders (to be wired to the ledger + markets packages).

## 6. Ops console (2:30)
- Open http://localhost:3001 and show market resolution, KYC review and
  disputes placeholders.

## 7. Close (3:00)
- Restate the compliance story: licensing, AML/KYC, responsible gambling, POPIA.