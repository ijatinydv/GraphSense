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

For a focused unit test use `npm test -- tests/unit/schema.test.ts`. For a homepage test use `npm run test:e2e -- tests/e2e/landing.spec.ts`; workspace checks select `/explore?example=tank` explicitly. Substitute the exact test path in the relevant chunk. Keep provider responses mocked in routine tests and label live tests separately.

Run focused tests, lint, typecheck and unit tests before each code commit once the scripts exist. Run build and browser tests at every phase boundary and after routing or dependency changes. Docs-only edits require link checks and `git diff --cached --check`. Record actual results, environment and skipped checks.

## Optional live extraction diagnostic

Run `npm run diagnose:tank` only when authorized to spend Novita credits. It sends the original tank PNG once via the extraction handler using the configured server key. Routine tests use mocks. No retry runs automatically.

Each result is printed and saved to a new ignored `scratch/tank-<timestamp>.json` file before accuracy assertions. HTTP status refers to GraphSense. Failure codes distinguish configuration, provider, chart and response problems. A failed request has no accuracy score.

For a draft, compare 23 expected scalar fields including the schema version. The 10 coordinate values are a subset. Exact matches use source order and case-sensitive labels before correction. Missing or null values count as mismatches. Extra points fail the separate row-count check. Reports contain field paths, timing and counts, never the image, actual field contents or provider response. This single chart cannot establish classroom accuracy.

## Production performance checks

Build the app, then start the same checkout in a separate terminal with the provider key disabled.

~~~powershell
npm run build
$env:NOVITA_API_KEY = ""
npm run start -- -H 127.0.0.1 -p 3199
~~~

Run npm run test:perf from the checkout that produced the running build. Set PERF_BASE_URL to override http://127.0.0.1:3199. The performance config has no development web server and uses one worker with no retries. It saves measurements and Chrome traces under ignored scratch/performance and test-results/performance directories. Photo requests are mocked.

Cold-load tests cover `/`, the `/explore` entry screen and the explicit tank workspace. Each disables cache and uses three fresh browser contexts per profile. Mobile uses 4× CPU, 1.6 Mbps download, 750 Kbps upload and 150 ms latency. It measures encoded and decoded JavaScript separately, checks each CLS and the median LCP, and rejects initial CAD, WASM or vision configuration.

The interaction test measures 30 play or point-step clicks at each CPU rate. Browser Event Timing durations are rounded and entries below 16 ms are not reported, so missing entries use 16 ms as a conservative upper bound. These measure local interaction latency. Field INP requires real-visit data. The lifecycle test records long tasks after the first 250 ms of playback, checks 20 play/stop cycles and five preview cycles, and verifies idle frame, tone, worker and GPU buffer counts. Startup outliers remain visible in the interaction report.
