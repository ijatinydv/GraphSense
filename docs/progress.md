# Phase status

The checkboxes in [PHASES.md](../PHASES.md) track chunk completion.

| Phase | Status | Evidence |
|---|---|---|
| P01 · Foundation and graph review | Verified | Review gate passed. See below |
| P02 · Listening experience | Verified | Automated checks and owner sound confirmation below. |
| P03 · Photo to checked data | Verified | Improved prompt matched the original tank fixture. See phase summary. |
| P04 · Tactile and printable outputs | Verified | Software gate passed. Slicing and physical printing unverified. |
| P05 · Reusable board and practice | Verified | Software checks passed. Physical board and learner validation unverified. |
| P06 · Accessibility and release checks | Pending | No checks run |
| P07 · Demo and submission package | Pending | No checks run |

## Recording rules

Use Pending, In progress, Blocked or Verified. For each completed chunk append the date, chunk ID, exact commands, results and any manual observations. Name any blocked check and explain what is needed to finish it. Keep entries in the same commit as the work. Retrieve commit IDs with `git log --oneline -- PHASES.md` and include them in agent reports. Do not try to embed a commit's own hash in itself.

### 2026-12-18 · P01A

Windows, Node 24.14.1, npm 11.21.0. npx playwright install chromium passed. npm run test:e2e -- tests/e2e/home.spec.ts --max-failures=1 caught missing title. npm run lint, npm run typecheck, npm run build and npm run test:e2e passed (12 including axe). npm run test:e2e -- tests/e2e/responsive.spec.ts passed 10 after disabling generated agent edits. Unit suite starts in B.

### 2026-12-18 · P01B

npm test -- tests/unit/schema.test.ts failed on missing schema after rerunning outside sandbox (temp file rename denied). Focused rerun and npm test passed 13 cases, including off-grid values, zero and invalid field paths. npm run lint and npm run typecheck passed.

### 2026-12-18 · P01C

npm run test:e2e -- tests/e2e/review.spec.ts --timeout=8000 failed on missing edit and chooser actions. npm run test:e2e -- tests/e2e/review.spec.ts passed both after implementation. V2 changed minute 3 to 6 in table and SVG and hid outputs on edit. Keyboard books entry covered row removal, restoration and linked field correction. Fixed late focus after a 1280 px failure.

npm ci --prefer-offline (391 packages, zero reported vulnerabilities), npm run lint, npm run typecheck, npm test (13), npm run build (static /) passed without credentials. npm run test:e2e -- tests/e2e/responsive.spec.ts passed all ten V10 sizes including chooser return, errors and eight long categories. $env:PRODUCTION='1'; npm run test:e2e passed 16 Chromium 161.0.8219.4 tests including axe on home, emulated touch and rotation. V11 cold production resource timing measured 171500 encoded bytes for six scripts (576721 decoded), below 220 KiB. No CAD or vision dependencies. ESLint 9 deprecated, pinned for React, import and accessibility plugin peer ranges. Actual zoom, forced colours, physical phone, NVDA and learner checks remain unverified. Full runtime protocol belongs to P06.

### 2026-12-18 · P02A

npm test -- tests/unit/score.test.ts caught missing module then passed 3 tests. npm run lint, npm run typecheck and npm test passed (16). Normal speed spans four seconds between line endpoints or one second per bar. Values use the full y scale including zero.

### 2026-12-18 · P02 review fix

npm run test:e2e -- tests/e2e/review.spec.ts -g "new row" failed with no focus before animation. Moved focus to layout commit. npm run lint, npm run typecheck, npm test (16), npm run test:e2e -- tests/e2e/review.spec.ts tests/e2e/responsive.spec.ts (13) passed with the pending player changes.

### 2026-12-18 · P02B

npm run test:e2e -- tests/e2e/player.spec.ts --max-failures=1 first failed on missing Play graph. Fixed phone overflow, hidden marker measurement and singular speech. npm run lint, npm run typecheck, npm test (16), npm run test:e2e -- tests/e2e/player.spec.ts tests/e2e/responsive.spec.ts (16), npm run build and $env:PRODUCTION='1'; npm run test:e2e (23) passed. V1/V3 and keyboard V8 automation covered native activation, arrows, repeat, stop, all examples, no speech, reduced motion, page exit, 20 oscillator disconnect cycles, real Web Audio frequency samples and mocked speech cancellation. V10 ten sizes, four first-screen targets in idle/play/pause.

V11 Chromium 161.0.8219.4 on Windows i5-1155G7, 173539 encoded JS bytes, 582521 decoded, six scripts. Local diagnostic node scratch/listen.cjs (untracked) on 1366x768 production, Event Timing maxima by interaction ID, one play plus 29 alternating previous/next clicks per profile. Nearest-rank p95 16 ms normal and 4x CPU. First play outlier 200 ms with a 191 ms long task. Two timed repeats found a 133 ms task ending at click dispatch and no long task respectively. No steady playback long tasks observed. Lab only. P02B software passed. Phase gate still open until someone hears the output and records browser, stutter, pitch, marker alignment and speech behaviour.

### 2026-12-18 · P02 listening

Owner confirmed that sound works in Chrome. Chromium 161 was used for automated checks. Speech, stutter and synchronization were not separately rated by the owner. No learner validation inferred. Checked the PHASES.md link with Test-Path PHASES.md.

### 2026-12-18 · P03 player fix

The full dev suite caught a first Enter press with no playback. npm run test:e2e -- tests/e2e/player.spec.ts -g initialization confirmed Play was enabled before hydration. After the fix npm run lint, npm run typecheck, npm test (21 with pending upload tests) and npm run test:e2e -- tests/e2e/player.spec.ts tests/e2e/responsive.spec.ts (17) passed. The pre-rendered data table remains readable with JS disabled.

### 2026-12-18 · P03A

npm test -- tests/unit/image.test.ts failed on missing module then passed 5 tests. npm run lint, npm run typecheck, npm test (21), npm run build and npm run test:e2e (23 after player fix) passed. node fixtures/images/generate.mjs created line, bar, blurred and unsupported PNG fixtures from independent drawing instructions. Server returns no-store errors and normalizes valid static images to oriented JPEG without input metadata.

### 2026-12-18 · P03B

npm test -- tests/unit/vision.test.ts first failed 8 cases against the unavailable stub then passed all 9 mocks. npm run lint, npm run typecheck, npm test (30), npm run build and node scratch/check-client.cjs (10 scripts, no secret, variable name or provider URL) passed after moving a local diagnostic out of TS compilation. npx vitest run --config scratch/live.config.mjs (untracked, one authorized Novita tank request) returned HTTP 200 with validated draft, 13.28 s test. Success output suppressed the field comparison. No accuracy inferred. No raw response retained.

### 2026-12-18 · P03 origin fix

An empty same-origin POST to 127.0.0.1:3198/api/extract returned 403 because Next normalized the request URL. npm test -- tests/unit/image.test.ts reproduced it, then passed all 6. npm run lint, npm run typecheck, npm test (31) and npm run build passed. Node fetch to the rebuilt route yielded 400 locally and 403 cross-origin, both private no-store. Production Playwright 28/29, keyboard audio resume still under investigation.

### 2026-12-18 · P03 resume fix

Production npm run test:e2e -- tests/e2e/player.spec.ts -g "delayed suspend" reproduced the race. npm run lint, npm run typecheck, npm test (31), npm run build, node scratch/check-client.cjs (10 clean scripts) and $env:PRODUCTION="1"; npm run test:e2e -- tests/e2e/player.spec.ts passed after transition tracking.

### 2026-12-18 · P03C

npm run test:e2e -- tests/e2e/import.spec.ts --max-failures=1 caught missing Upload photo. npm run test:e2e -- tests/e2e/import.spec.ts passed 5 including axe and keyboard. npm run test:e2e -- tests/e2e/responsive.spec.ts --max-failures=1 passed all 10 V10 sizes. npm run lint, npm run typecheck, npm test (31), npm run build, node scratch/check-client.cjs (10 scripts clean), $env:PRODUCTION='1'; npm run test:e2e passed 30 Chromium 161 checks after both regression fixes. Six initial scripts, 175235 compressed bytes and 587656 decoded. Browser photo calls mocked with key disabled. V4/V9 local cases cover consent, ambiguous draft, edit, retry, stale result rejection, cancellation, invalid upload, unavailable provider and manual entry. One authorized live tank draft passed schema validation in B, but pre-correction exact match count remains unverified. No second live call. Physical phones and real classroom photo accuracy untested.

### 2026-12-18 · P03 live accuracy check

Ran npx vitest run --config scratch/live.config.mjs --reporter verbose once with the original tank PNG and retries disabled. Novita returned HTTP 403. GraphSense returned the expected unavailable response (503), so the live success assertion failed. No draft was returned for comparison with the five points and 23 scalar fields in fixtures/tank.json. Pre-correction accuracy is unmeasured. The earlier successful request established schema validity only. The reason for the refusal is unknown. No retries, private images, credentials or raw responses were committed. V4 accuracy remains open. Verified the PHASES.md link using Test-Path PHASES.md.

### 2026-12-18 · P03 live retry

One authorized tank request via npx vitest run --config scratch/live.config.mjs --reporter verbose returned Novita HTTP 403 with “not enough balance”. GraphSense returned 503. No draft was available to compare, so pre-correction accuracy remains unmeasured. No automatic retry. Checked the PHASES.md link with Test-Path PHASES.md.

### 2026-12-18 · P03 updated key

Ran npx vitest run --config scratch/live.config.mjs --reporter verbose once with the updated local key and original tank PNG. Novita returned HTTP 200 with a null draft. GraphSense returned 422 as designed for unsupported or uncertain inputs. The known supported chart yielded no points to score. Live test failed in 11.88 s. No automatic retries. Checked the PHASES.md link with Test-Path PHASES.md.

### 2026-12-18 · Phase 4 software verification

Prior gate evidence was inspected in scratch/tank-1797581812191.json. The authorized improved-prompt Novita tank test matched 23/23 scalar fields, including 10/10 coordinates, in 10038 ms. No API calls were made during Phase 4.

P04A layout.test.ts first failed on missing implementation. P04B solid.test.ts first failed on missing implementation and then caught a disconnected base, which was corrected before export. P04C preview browser test caught the missing preview controls. All were rerun successfully. Implemented one shared 150 × 120 mm layout, a 2 mm rounded base, distinct axes and trace, orientation marker, zero-bar markers, escaped SVG and coordinate key. Generation and WASM run only in a cancellable worker. Three.js loads when the preview opens. Its mesh is the exported mesh.

npm run lint, npm run typecheck, npm test (54), npm run build passed. npm run test:e2e -- tests/e2e/responsive.spec.ts passed all ten viewports after fixing mode resize and short-phone player layout. The final production command $env:PRODUCTION='1'; npm run test:e2e passed 35 Chromium 161 tests including five preview open/close cycles, keyboard controls, WebGL-off STL download, print media dimensions, stale-job cancellation, corrected mesh regression and paper-only resource requests. Independent Three.js STL parsing checked positive volume, two faces per welded edge and 150 × 120 × 5 mm bounds for tank and books. Manifold checked a single connected component. Initial JS transfer was 179661 encoded bytes (598608 decoded, seven scripts), within 220 KiB. node scratch/capture-tactile.cjs captured the screen and generated a PDF. Screen inspected, automated print media dimensions passed. No CAD/WASM requested for paper mode.

Slicer inspection, physical 100% print, NVDA, real browser zoom, phone hardware and tactile-reader validation remain unverified. These are not software failures and no physical usability claim is made. Board narration and practice remain Phase 5 work.

### 2026-12-18 · Phase 5 software verification

Merged and pushed the prior tactile branch to main at baa1c86 before starting codex/board-practice. No live API calls were made. Existing slicer, physical printing and tactile-reader gaps remain unverified.

P05A npm test -- tests/unit/board.test.ts first failed on the missing module, then passed all four cases. Tank placements independently match hardware/README.md (0,1), (1,2), (2,2), (3,4), (4,3). Off-grid values block placement without rounding. Books retains Tuesday at row zero and never connects adjacent bars. Shared narration cancels previous speech on step changes, mode changes, edit, page hide and unmount. Text repeat updates its live region even without a speech voice. Lint and typing findings in the new speech ownership and test fixture narrowing were corrected. npm run lint, npm run typecheck, npm test (58) and npm run build passed. Production board, player and responsive tests passed 21 checks before the A commit.

P05B npm test -- tests/unit/exercises.test.ts failed on the missing module, and the initial practice browser test failed on the absent Practice mode. Implemented two exercises bound to the exact original reviewed data. The tank answer is minute 3; Wednesday is 6 books. Graph and player remain available without board coaching. Feedback is generated only on submission. Retry clears the answer and focuses its field. Edits remove stale questions and results. The books browser locator was narrowed to distinguish the answer field from the graph label.

Final npm run lint, npm run typecheck, npm test (62), npm run build passed. $env:PRODUCTION='1'; npm run test:e2e passed all 43 Chromium 161 production checks, including ten viewport sizes, question errors and feedback, long category board steps, keyboard-only practice, selected-point persistence, cancellation, absence of pre-submit derived hints in text/accessibility tree and speech, missing speech support, and graph revision reset. Axe found no violations in the tested practice state. Initial scripts measured 182113 encoded bytes and 606714 decoded bytes across seven requests, within 220 KiB. No dependencies were added. Routine browser requests use mocked photo responses and a disabled provider key.

V6 instruction derivation and V7 software behavior pass. Actual board construction by a learner or teacher, NVDA narration, real phone keyboards, real browser zoom and learning outcomes remain unverified. No physical or learner validation inferred from automation. Phase 6 accessibility and release work has not started.
