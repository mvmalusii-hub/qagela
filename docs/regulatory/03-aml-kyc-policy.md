# AML / KYC Policy

> Status: draft. Real KYC is not wired yet (see `apps/web/src/lib` and the
> `settings/kyc` page). This policy defines the target state under the
> Financial Intelligence Centre Act 38 of 2001 (FIC Act).

## 1. Purpose
Prevent Qagela from being used for money laundering or terrorist financing.

## 2. Customer due diligence (CDD)
- Collect identity: name, ID number, proof of address, source of funds where
  required by risk.
- Verify against a recognised KYC provider before enabling deposits/withdrawals.

## 3. Risk-based approach
- Standard, enhanced and simplified due diligence tiers.
- Enhanced due diligence for politically exposed persons (PEPs) and high-value
  or unusual activity.

## 4. Transaction monitoring
- Monitor deposits, withdrawals and trading for structuring or anomalies.
- File suspicious/regulatory reports with the FIC as required.

## 5. Record keeping
- Retain CDD and transaction records for the statutory period (5 years after
  the relationship ends, subject to confirmation).

## 6. Reporting
- Appoint a compliance officer and register with the FIC.
- Report cash/regulatory thresholds as prescribed.

## Open questions for counsel
- [ ] Confirm registration and reporting thresholds.
- [ ] Confirm record-retention period.