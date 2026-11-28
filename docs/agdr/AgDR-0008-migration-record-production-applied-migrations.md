---
id: AgDR-0008
timestamp: 2026-11-29T09:00:00Z
agent: claude-code
model: claude-opus-5-5
trigger: user-prompt
status: executed
category: migration
ticket: legend-h-99/daftar#101
projects: [daftar1]
---

# Record three production-applied migrations and guard the payment-ledger migration

> In the context of #101, facing a repository that cannot rebuild the production schema and a migration that fails on production, I decided to add the three migrations production applied without the repository, verbatim and under production's version numbers, and to make `20261007090000_invoice_payment_ledger.sql` a no-op when its table already exists, accepting that the repository now carries a `sessionVersion` column that the Edge function does not read.

**Migration type**: orm (schema of record). No SQL is applied to any database.
**Affected tables / entities**: `User` (`sessionVersion`), `EmailVerification`, `PasswordReset`, `Invoice`, `InvoiceItem`, `Purchase`, `PurchaseItem`, `InvoicePayment`; functions `admin_overview`, `reset_password_and_revoke_sessions`, `record_invoice_collection`; trigger `invoice_collection_ledger`.
**Estimated downtime**: none. Production already holds every object, and the ledger migration is a no-op there.
**Data volume**: none moved.
**Target environment(s)**: dev and CI. Production is unchanged.

## Context

- On 2026-11-28 a read-only comparison of production with the repository found 44 migrations recorded in production. Three are in no branch of PR #98: `20261026190934_admin_overview_exclude_demo`, `20261107104241_auth_session_hardening` and `20261107111137_bound_money_amounts`.
- Production never recorded `20261007090000_invoice_payment_ledger`, but it holds the table, function and trigger that file creates. `20261103010523_audit_financial_integrity` later replaced `record_invoice_collection()`.
- The file used plain `CREATE TABLE`, `CREATE FUNCTION` and `CREATE TRIGGER`. `supabase db push --include-all` would therefore fail with "already exists". A version rewritten with `CREATE OR REPLACE` would instead restore the older function body on production and duplicate the legacy ledger rows.

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| A. Add the three files verbatim from `supabase_migrations.schema_migrations`, and wrap the ledger migration in one guard that skips everything when `InvoicePayment` exists | Repository rebuilds production; the ledger file is safe on production and unchanged on an empty database | The guard hides the original statements inside `EXECUTE` strings |
| B. Take the three files from the branches that first wrote them (`ceb196f`, `712c72f`, `75f06e7`) | Keeps their history | Their text differs from what production ran (`712c72f` differs from production's `auth_session_hardening`) |
| C. Make each ledger statement idempotent (`IF NOT EXISTS`, `CREATE OR REPLACE`) | Statements stay readable | `CREATE OR REPLACE` would overwrite the newer production function; the legacy `INSERT` needs its own guard |
| D. Delete the ledger file and rely on `audit_financial_integrity` | Smallest diff | `audit_financial_integrity` assumes the table exists; an empty database could not be built |

## Decision

Chosen: **Option A**, because production's own migration history is the only text that reproduces production, and a single table-existence guard is the only form that is safe on production and identical on an empty database.

The same change mirrors two production objects in `schema.prisma` (`User.sessionVersion`, the `InvoicePayment_invoiceId_idx` index) and adds a local `extensions` schema with `pgcrypto` to `scripts/db/build-schema.py`, because `auth_session_hardening` calls `extensions.digest()`.

## Rollback Plan

1. `git revert` the commit on the branch.
2. Nothing to undo in production: no SQL runs there.
3. If a database built from this branch shows a fault, rebuild it from the backup of 2026-11-28 (`ops/state/backups/supabase-2026-11-28/`, outside git).

**Rollback tested against**: copy of prod (the 2026-11-28 backup restored on local PostgreSQL 17; 25 of 25 tables identical).
**Rollback window**: unlimited; the change touches only repository files.

## Cross-Service Consumers

- Edge function `api`: reads `tokenVersion`, not `sessionVersion`. No code change.
- CI: `build-schema.py`, `check-schema-drift.sh`, `bootstrap-audit.py`, `audit-remediation.py`.
- `apps/api` (Prisma) for development and tests.
- **Deploy-order constraint**: merge before any `supabase db push` from the repository.

## Testing Plan

Run on 2026-11-29, local PostgreSQL 17.12:

| Check | Result |
|---|---|
| `scripts/db/check-schema-drift.sh` | pass |
| Built functions vs production snapshot | 24 of 24 identical; one extra, `operations_metrics`, from the PR's own pending migration |
| Ledger migration applied a second time | no change: same function hash, row count and trigger count |
| Original ledger migration on the same database (fail-before proof) | `ERROR: relation "InvoicePayment" already exists` |
| `bootstrap-audit.py` + `audit-remediation.py`, ledger `false` and `true` | 34 of 34 pass, both |
| API `tsc --noEmit`, tests with coverage | 174 of 174 pass |
| `db:seed:scale` + `test:scale` | 10 of 10 pass |

## Observability

- CI jobs `scale-tests` and `financial-integrity` stay green.
- Before any deploy, `supabase migration list` shows only the expected pending files.

## Consequences

- The repository can rebuild production's schema and functions.
- `User.sessionVersion` and `reset_password_and_revoke_sessions()` exist but are unused by the Edge function. Removing them needs a separate migration.
- `20261020100000_operations_metrics.sql` (from PR #98) is still pending in production and older than applied migrations; `db push` needs `--include-all` for it. Not addressed here.

## Artifacts

- Ticket: legend-h-99/daftar#101
- Comparison: `outputs/platform-documentation-2026-11-28/docs/12-production-vs-main.md` (local)
