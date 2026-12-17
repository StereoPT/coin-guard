# Contributing to CoinGuard

Thanks for your interest in CoinGuard. Bug reports, ideas and pull requests are all welcome.

## Before you start

- For anything bigger than a small fix, [open an issue](https://github.com/StereoPT/coin-guard/issues/new/choose) first so we can agree on the approach.
- Check [`docs/rejected-ideas.md`](docs/rejected-ideas.md). It lists ideas that were already considered and declined, features that already exist, and work that is already planned.
- CoinGuard is a monthly-close tool: the previous month's bank export is imported, reviewed and categorized. Changes should fit that workflow.

## Setup

Follow [Getting Started](README.md#getting-started) in the README to run the app locally.

## Workflow

1. Fork the repository and create a branch off `main`. Use a prefix that matches the work: `feat/`, `fix/`, `docs/`, `test/` or `chore/` (for example `fix/transactions-sort`).
2. Commit using [Conventional Commits](https://www.conventionalcommits.org/) (`feat: ...`, `fix: ...`, `docs: ...`). Pull requests are squash-merged, so the PR title becomes the commit message on `main` and should follow the same format.
3. Open a pull request and fill in the template.
4. Apply the label that fits: `bug`, `enhancement`, `documentation`, `DX`, `refactor`, `tests` or `migration`.

## Before opening a pull request

Run these from the repository root:

```sh
pnpm typecheck
pnpm lint
```

If your change touches transactions, categories or bank accounts, also run the end-to-end tests with `pnpm e2e`. They only run locally, because there is no CI job for them. See [Running E2E Tests](README.md#running-e2e-tests).

## Database changes

- Include the migration with your PR and apply it locally with `pnpm db:migrate`, then `pnpm db:generate`.
- `apps/web` loads `@coin-guard/db` from its built output, so after a schema change also rebuild the package and restart the dev server.
- Apply the `migration` label.

## Real financial data

This repository is public. Never commit real bank exports (CSV or XLSX), statements, account numbers, names or transactions, not even in tests, fixtures, screenshots or issue attachments. Use obviously fake data instead.

## Versioning

Do not bump the version in your PR. A patch release is created automatically when a PR is merged into `main`, and minor and major releases are triggered manually by the maintainer.
