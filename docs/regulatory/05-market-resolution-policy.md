# Market Resolution Policy

## 1. Principle
Every market must resolve YES or NO based solely on a pre-declared, public
resolution source.

## 2. Resolution sources
- Official results providers (e.g. IEC, SARB, Stats SA, World Rugby, ICC,
  SAWS) — see the seeded market catalogue.
- If a source is unavailable or ambiguous, the market goes to DISPUTED and is
  escalated to the ops team.

## 3. Rules
- A market resolves YES when the question's condition is met by the source at
  the stated deadline; otherwise NO.
- Resolution is recorded with the source, the outcome and a timestamp.

## 4. Edge cases
- If the underlying event is cancelled or never occurs and cannot resolve YES,
  the market resolves NO.
- If the source is materially corrected after settlement, refunds may be issued
  at Qagela's discretion per the Market Rules.

## 5. Disputes
- Users can raise a dispute. Disputes freeze settlement for the affected market
  until the ops team resolves them (see the Dispute flow in `apps/admin`).

## 6. Audit
- All resolutions are logged and auditable, including a link/ID for the source.