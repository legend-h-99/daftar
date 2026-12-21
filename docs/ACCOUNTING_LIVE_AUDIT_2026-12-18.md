# Dedicated-account financial audit — 2026-12-18

The user signed into an independent test account. All new records were named as tests; existing records were preserved. No invoices were sent and no real payments were transferred.

## Live sequence before fixes

December began with zero sales and inventory and an existing rent expense of SAR 2,000. A November sale remained outside this month's report.

| Operation | Expected result | Observed |
|---|---|---|
| Buy 10 units at 10 | Purchases 100; stock 10 | Matched |
| Recipe uses 2 units, margin 60% | Cost 20; suggested sale price 50 | Matched |
| Sell 3 at 50; record full payment | Revenue 150; COGS 60; stock 4 | Matched |
| Sell 2 at 50; record 30 partial payment | Revenue 250; COGS 100; stock 0; receivable 70 | Matched |
| Attempt another sale with no stock | Reject without extra invoice/stock movement | Matched |
| Buy 5 units at 12 | Purchases 160; stock 5; recipe cost 24 | Inventory matched; recipe still showed 20 |
| Sell 1 at 50 | Revenue 300; COGS 124; stock 3 | Matched; historical COGS preserved |
| Add operating expense 25 | Operating expenses 2,025; profit -1,849 | Matched |
| Settle remaining invoice | Cash collected 300; cash flow -1,885; no receivable | Matched after reload; cached dashboard initially showed old balances |

Arithmetic: `300 - 124 - 2025 = -1849`; after all collections, `300 - 160 - 2025 = -1885`. Purchases affect cash and stock; only consumed inventory enters COGS.

## Fixes and regression coverage

- Re-cost linked recipes atomically when a material's unit price changes, including purchase reversal and manual price edits. Recalculate suggested selling prices using the saved margin, matching the existing NestJS implementation. Repair stale linked recipe prices. Preserve historical invoice costs, quantities, payments, and totals.
- Invalidate cached monthly resources after successful business-data writes, including payments, purchases, sales and expenses. Test returning to a still-fresh cached dashboard after payment.
- Parse legacy zone-less database timestamps as UTC, then display dates and choose current reporting periods in Asia/Riyadh. Use the same normalization for invoice PDF/QR timestamps. Test midnight and month/year boundaries.
- Label invoice quantity controls for assistive technology and reliable operation.

The database migration and 35 financial checks run against a disposable local PostgreSQL fixture, including rollback, concurrency, cross-tenant isolation, and unchanged historical COGS when current recipe costs change. Production deployment and follow-up checks are recorded in the pull request.
