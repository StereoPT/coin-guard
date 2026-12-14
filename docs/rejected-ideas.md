# Rejected and Out-of-Scope Ideas

Read this before proposing any change. It lists ideas that were considered and rejected, features that already exist, and work that is already planned. Do not re-propose or redo anything listed here.

## How Coin Guard is used

Coin Guard is a monthly-close tool, not a live app. At the start of each month the previous month's bank export (CSV or XLSX) is imported manually, then reviewed and categorized. Improvements should fit that workflow (post-import review, data hygiene, reliability, polish). Real-time features do not fit.

## Rejected

- **Duplicate transaction detection.** Not wanted.
- **Dependency maintenance rounds.** Dependabot already handles this, and a full update round was done in v1.4.0. Do not open dependency bump PRs.
- **Real-time features.** Budget alerts, forecasting and recurring-transaction prediction do not fit a monthly workflow.
- **Export temp-file cleanup (PR #176).** Deleting stale `backup_*.sql` / `token_*.json` files from `/tmp` on the next export. Not wanted, and the database export has already been hardened in #161, #163 and #167. Do not propose further hardening or housekeeping of the database export flow.
- **Route-level loading spinner (PR #178).** A `loading.tsx` in `(dashboard)` showing a centered spinner during navigation. Not wanted: on normal connections it flickers, and it appears alongside the spinners the breadcrumb and pages already show. Do not propose global or route-level loading indicators.
- **Uncategorized-transactions notification (PR #187).** A bell notification ("N uncategorized transactions in <last month>"). Not wanted: many transactions are legitimately left uncategorized every month (random one-off items), so the notification would stay all month, every month, and dismissals don't persist. Do not propose reminders, counters or badges based on a transaction having no category. Distinguishing "not reviewed" from "deliberately uncategorized" would need a schema change and is done by hand if ever wanted.
- **Accessible names for import-review selects (PR #190).** Row-specific `aria-label`s on the Type and Category selects in the import review table. Not wanted for this app. Do not propose further accessibility-labelling passes.
- **Credit/debit totals in the import confirm dialog (PR #194).** Total credits and total debits shown when confirming an import. Not wanted: the confirm step should stay light, with no analytics. Do not propose summaries, totals or statistics in the import flow.

## Off limits for the automation

- **The database schema and migrations** (`packages/db/prisma/`). Nothing in an automated run can verify a migration. Do not edit the schema or add a migration. Schema changes, such as the planned `Float` to `Decimal` work, are done by hand.
- **Real financial data.** This repository is public. Never read, copy, quote or commit bank exports (CSV or XLSX), statements, account numbers, names or any real transaction, not even as test data, fixtures, screenshots or examples. Use obviously fake data instead.

## Already built (do not re-propose)

- Lookups for categories and descriptions, with Lookup Logs
- Database backup export
- Budgets per category
- Multi-bank import: CGD (CSV) and CA (XLSX), selected by the bank account's alias. Do not build importers for further banks speculatively
- Notifications
- Audit log
- Month-over-month comparison on the Dashboard
- Playwright end-to-end tests for the Transactions flows

## Already planned for v1.5.0 (do not duplicate)

- Data layer hardening: `Float` to `Decimal` for money fields, new indexes, import validation with zod, Lookup Logs trimmed to errors only and written when an import is confirmed
- Dashboard polish pass (no new widgets)
- Post-Import Summary step between review and commit, including a parsing issues list
- Mascot images on empty states and on the 404 and error screens

## Adding to this list

When an `auto-improve` PR is closed without merging, add a short entry here (what was proposed and why it was rejected), in addition to the closing comment on the PR.
