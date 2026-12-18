# Test conventions

Use Node.js 24 and npm 11. After building, run `$env:PRODUCTION="1"; npm run test:e2e; Remove-Item Env:PRODUCTION` to include the cold-route JavaScript budget check. Run at the repository root in PowerShell.

| Command | Required outcome |
|---|---|
| npm ci | Reproduce the committed lockfile on a clean checkout |
| npm run lint | ESLint passes |
| npm run typecheck | TypeScript checks pass without emitting |
| npm test | Vitest runs once, no watch mode, all unit tests pass |
| npm run build | Production build succeeds without a vision key |
| npx playwright install chromium | One-time browser setup when needed |
| npm run test:e2e | Playwright starts the local app, Chromium tests pass |

For a focused unit test use `npm test -- tests/unit/schema.test.ts`. For a browser test use `npm run test:e2e -- tests/e2e/home.spec.ts`. Substitute the exact test path in the relevant chunk. Keep provider responses mocked in routine tests and label live tests separately.

Run focused tests, lint, typecheck and unit tests before each code commit once the scripts exist. Run build and browser tests at every phase boundary and after routing or dependency changes. Docs-only edits require link checks and `git diff --cached --check`. Record actual results, environment and skipped checks.
