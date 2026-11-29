# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express POS app. `server.js` wires the app and routes; `routes/` defines API endpoints; `lib/` contains inventory, orders, pricing, tax, invoices, ledger, and persistence logic. `config.js` holds shop, tax, and coupon settings. `public/` contains the browser UI, CSS, and JavaScript. `data/db.json` is the file-backed application store. Tests are in `test/`, and diagrams or other documentation belong in `docs/`.

## Build, Test, and Development Commands

- `npm start` — start the Express app on port 3000, or the port set by `PORT`.
- `node --test test/invoice.test.js` — run the invoice characterization tests.
- `node --test` — discover and run Node.js test files.
- `npm test` is currently a placeholder that exits with an error; use `node --test` directly.

There is no separate build or lint script configured.

## Coding Style & Naming Conventions

Follow the existing CommonJS style: `require`/`module.exports`, semicolons, single quotes, and two-space indentation. Use lower camel case for functions and variables, and descriptive lowercase filenames such as `inventory.js`. Keep route handlers thin and put reusable domain logic in `lib/`. Avoid adding dependencies for small changes.

## Testing Guidelines

Use Node's built-in `node:test` and `node:assert/strict`. Name test files `*.test.js` under `test/`. Characterization tests should make current behavior explicit in test names, for example `CURRENT BEHAVIOUR: ...`. Prefer in-memory inputs; tests must not depend on or mutate `data/db.json`.

## Commit & Pull Request Guidelines

Recent Git subjects do not establish a consistent commit convention. Use a short imperative subject, such as `Document invoice calculation behavior`. Pull requests should explain the user impact, summarize the change, list verification commands and results, and include screenshots for visible UI changes. Call out data-format or configuration changes.

## Security & Configuration

Do not commit credentials or real customer data. Keep configuration changes explicit, and take care with `data/db.json` because the application writes the entire store file.
