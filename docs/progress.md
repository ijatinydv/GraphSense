# Phase status

The checkboxes in [PHASES.md](../PHASES.md) track chunk completion.

| Phase | Status | Evidence |
|---|---|---|
| P01 · Foundation and graph review | Verified | Review gate passed. See below |
| P02 · Listening experience | Verified | Automated checks and owner sound confirmation below. |
| P03 · Photo to checked data | Verified | Improved prompt matched the original tank fixture. See phase summary. |
| P04 · Tactile and printable outputs | Verified | Software gate passed. Slicing and physical printing unverified. |
| P05 · Reusable board and practice | Verified | Software checks passed. Physical board and learner validation unverified. |
| P06 · Accessibility and release checks | Blocked | Automated chunks verified. Manual NVDA and device/physical checks remain open. |
| P07 · Demo and submission package | Verified | Clean setup, prepared submission assets and 118-second captioned rehearsal verified. Owner confirmed recorded pitch is audible. External publication remains pending. |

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

### 2026-12-18 · Phase 6 automated verification

Branch codex/release-verification started from main at 74b67a3. No live provider calls were made. Photo responses were mocked and routine servers used an empty NOVITA_API_KEY. NVDA was absent from the checked Windows installation paths. The release exit gate remains open for the manual checks below.

P06A initially failed on a serious axe label-content-name-mismatch for board buttons and on unchanged repeated-point announcements. Fixed the visible/spoken label mismatch in a separate commit, then refreshed the point live region on every manual repeat. npm run test:e2e -- tests/e2e/accessibility.spec.ts tests/e2e/player.spec.ts passed 12 production checks. Axe covered home, data, player options, practice errors/feedback, tactile, printer/craft disclosures, 3D preview, graph chooser, manual review errors and photo uncertainty. Keyboard and forced-colour focus passed at 360 px. These checks do not substitute for NVDA.

P06B npm run test:e2e -- tests/e2e/journey.spec.ts passed both release journeys. Correcting minute 3 from 8 to 6 was verified independently in the table, SVG marker and template, exact speech, scheduled pitch, downloaded STL vertices and board row. Editing invalidated the outputs and original exercise. Provider downtime preserved the image and manual draft. Tracked-file privacy scan passed 90 files. node tests/scripts/audit-build.mjs passed all 18 browser scripts.

A clean staged-tree snapshot in ignored scratch/phase6-clean-release had no .env.local. npm ci --offline installed 400 packages with zero reported vulnerabilities. npx playwright install chromium, npm run lint, npm run typecheck, npm test (62), npm run build, client audit and the production browser suite (49 at that stage) passed. TypeScript initially included 72 copied snapshot inputs. Excluding scratch reduced that count to zero. The snapshot also exposed Next.js choosing a parent lockfile. Explicit Turbopack and tracing roots were verified with normal and isolated-snapshot builds. Final production build and all 52 browser tests passed after the root fix.

P06C npm run test:e2e -- tests/e2e/responsive.spec.ts tests/e2e/touch.spec.ts tests/e2e/zoom.spec.ts passed 14 checks. All ten V10 sizes, first-screen controls, review errors, long categories, practice feedback, tactile controls, emulated touch and reduced-motion guide behavior passed. A local extension in a temporary Chromium profile applied real tab zoom. At 200% the viewport was 640 CSS px with DPR 2; at 400% it was 320 CSS px with DPR 4, starting from 1280 px. All implemented modes and dialogs remained usable without horizontal overflow. Real phone keyboard behavior remains unverified.

P06D npm run test:perf initially failed because the script was absent. Added the independent production-only config, instrumentation and durable reports. A focused lifecycle rerun caught a fixed wall-clock wait racing the audio clock. Waiting for actual player completion preserved the strict cleanup assertions and passed. Final npm run test:perf passed all five checks on the restarted production build. Raw Chrome traces, metrics and failure traces stay under ignored scratch/performance and test-results. Trace markers separate steady playback from model work.

Final verification commands npm run lint, npm run typecheck, npm test (62), npm run build, production npm run test:e2e (52), node tests/scripts/audit-build.mjs (18 scripts) and npm run test:perf (5) passed. Hardware was Windows with an Intel Core i5-1155G7, Node 24.14.1 and Chromium 161.0.8219.4. Final measured app commit was 8804dc8, build 2sgpMrTBaZ9dPnBMUctWU.

| Profile | Cold LCP runs, ms | Median / worst, ms | CLS per run | Encoded / decoded JS bytes |
|---|---|---|---|---|
| 1366×768, unthrottled | 172, 116, 76 | 116 / 172 | 0.000260 | 182136 / 606846 |
| 390×844, 4× CPU, 1.6 Mbps down, 750 Kbps up, 150 ms latency | 508, 564, 600 | 564 / 600 | 0.000508 | 182136 / 606846 |

Cache was disabled in fresh browser contexts without extensions. No failed resource requests or initial CAD/WASM/vision modules were found. The 220 KiB JavaScript, 2.5 s median LCP and 0.1 CLS budgets passed. Across 30 control interactions per CPU profile, normal p95 was 24 ms with a 216 ms maximum; 4× CPU p95 and maximum were 64 ms. Event Timing entries below 16 ms use 16 ms as a conservative upper bound. These laboratory results do not establish field percentiles.

Steady playback had no task above 50 ms. The marked trace had a 1.627 ms maximum FunctionCall during the steady window. Twenty play/stop cycles left zero tones and guide frames. Five preview cycles left zero tracked GPU buffers or workers and made no idle draw calls. Worker-generation frame gaps peaked at 17.9 ms. Resource counters verify explicit cleanup, not browser garbage collection or user-perceived audio quality.

| Remaining check | Status |
|---|---|
| NVDA narration, focus and duplication with a real screen reader | Unverified. NVDA unavailable here. |
| Physical phone and on-screen keyboard | Unverified. Emulated touch and browser zoom passed. |
| Slicer inspection, physical print and tactile-reader use | Unverified from previous phases. Digital STL checks passed. |
| Physical reusable board construction and learner outcomes | Unverified. Instruction derivation and software flows passed. |
| Real-visit Core Web Vitals and renewed human stutter/marker assessment | Unmeasured. Lab traces and earlier owner sound confirmation are recorded separately. |

All four automated chunks are implemented. Required manual validation remains open, so Phase 6 is not marked fully verified. Phase 7 has not started.


### 2026-12-19 · P07A

Replaced planning-oriented README with implemented behaviour, key-free sample walkthrough, supported graph contract, explicit Novita send/privacy boundary, STL/slicer workflow and verification limits. Added owner-approved MIT licence with GraphSense contributors as copyright holder and root package/lock metadata. Dependency versions did not change. Expanded credits from installed package licences, AI assistance and prior work. Corrected the brief’s obsolete PDF-print scope. Historical JAMB URLs now return 404; research notes identify this and retain accessible corroborating reporting.

Clean source copy at ignored scratch/phase7-clean was generated from tracked files plus LICENSE without .env.local. Initial offline npm ci failed ENOTCACHED. Retrying exact npm ci outside the sandbox installed 400 packages, audited 401, and reported zero vulnerabilities. With NOVITA_API_KEY empty, npm run build passed and exact npm run start served localhost:3000. A separate isolated Chromium browser opened the sample, activated Play graph and observed Pause. No provider request was made. npm run lint, npm run typecheck and npm test passed (62 unit tests).

python scratch/phase7-audit.py verified local README/credits/research targets. External GET checks returned 200 for 17 of 20 URLs, GitHub and historical JAMB returned 404, and Desmos returned 403 to the automated client. These are availability limits, not green link results. GitHub public access remains unmet. Full git log -p --all inspection found no configured current key and no high-confidence secret-token pattern; tracked paths contain no private env, uploads or exports. This bounded scan cannot prove absence of every possible secret. Earliest commit is 18 December 2026, inside the organiser’s event window. No history was changed, live API called or external publication performed. Phase 6 manual gates remain open.


### 2026-12-19 · P07B preparation and recording gate

Prepared submission/demo.md, captions.srt, writeup.md and x-post.md. Updated the submission checklist against the official organiser page fetched with HTTP 200 on 19 December. It requires a public repository, public X video of at most two minutes, #zurahack and @zura_hack, and workspace submission before 20 December 2026 at 11:59 pm WAT. Windows time-zone offsets confirm 21 December at 4:29 am IST. Registration, Discord Builder role and public posting remain owner tasks. Nothing was posted, pushed, deployed or submitted.

node scratch/phase7-rehearse.cjs completed a timed local Chromium run at 1280x720. The final action cue occurred at 118.002 seconds; browser/audio finalization took additional time outside the script. One simulated photo response deliberately set minute 3 to 6 litres, was visibly labelled, and was corrected to 8. The run asserted the minute-3 readout, downloaded a real 99284-byte STL, orbited the preview, advanced the board and submitted minute 3. Representative final frames show the corrected review, movable model and correct practice feedback. Zero live API requests were made. Earlier failed rehearsal attempts were local tooling failures, including a sandbox-network mismatch and a point-navigation cue at the end of playback; no product change was required.

ffmpeg encoded scratch/phase7-demo/graphsense-rehearsal.mp4 with a separate caption band so captions do not obscure controls. ffprobe reports exactly 118.000000 seconds, H.264 1280x820 video and AAC audio. The file is 1533399 bytes. Ten caption cues cover 0–118 seconds. Full-graph audio was captured directly from the application and begins at approximately 33.37 seconds. ffmpeg volumedetect measured a -18.3 dB peak. Signal presence is not human listening evidence. Owner listening confirmation was requested and remains pending, so P07B and the phase recording gate stay unchecked. The earlier Chrome confirmation is not reused as validation of this file. Raw captures, generated MP4/STL and diagnostics remain under ignored scratch/.

Local Markdown target checks passed for README and all submission documents. X draft is 242 literal characters with both required tags. The write-up keeps one-chart extraction results separate from classroom accuracy, and automated results separate from NVDA, device, physical-print and learner validation. $env:PRODUCTION="1"; npm run test:e2e passed all 52 tests in 3.1 minutes, including actual 200%/400% zoom, all ten V10 sizes, axe, corrected outputs, key-disabled fallbacks and the 182136-byte initial JavaScript budget. Lint, typecheck and 62 unit tests also passed in this phase. The five performance-suite results cited in the submission are the recorded Phase 6 run; that separate suite was not repeated for these documentation-only changes. Phase 6 required manual gates remain open. External publication remains outside this phase.


### 2026-12-19 · P07 verification closure

The owner confirmed, “The pitch is audible, I checked it,” in response to the request to listen to the prepared graphsense-rehearsal.mp4. This is human listening evidence for the recorded demo. Browser and device were not specified. The 118-second encoded duration, captions, simulated-photo disclosure, clean source installation and preceding 62 unit / 52 production browser results remain recorded above. P07B and the local recording checklist are now checked, completing Phase 7’s preparation gate. No new live API request was made.

Phase 6’s NVDA, real-device and physical/tactile validation gates remain open. Signed-out public repository access was last observed as 404; changing repository visibility, public X posting and event submission are separate outstanding actions. The owner authorized committing this closure, merging the submission branch into main and pushing to origin. Raw video and capture files remain ignored rather than being committed.

Final closure checks passed: npm test (62 tests); inline Python assertions for local Markdown targets, ten caption cues and checked P07B; ffprobe media inspection (118 seconds, H.264 and AAC); git diff --check; and git check-ignore for the local MP4. git fetch origin succeeded and git rev-list --left-right --count main...origin/main returned 0/0 before integration. This documentation-only closure reuses the production build and 52-browser-test evidence above; it does not claim a new browser, performance or clean-install run.


### 2026-12-19 · Owner-requested homepage

Added a server-rendered homepage at / with the existing paper/teal design, original tank-derived graph and raised-plate illustrations, a three-step explanation and direct workspace links. Moved the sample workspace to /explore, added a shared brand/home link and route-specific skip targets/metadata. Both routes avoid autoplay and provider requests on navigation. No new dependencies were installed. Updated existing workspace tests and performance navigation to /explore, and added homepage keyboard/axe, ten-size reflow and JavaScript-disabled navigation coverage. Actual tab zoom checks now inspect both pages.

The new navigation test first failed because / still rendered Water in a tank. Axe then caught low-contrast step numbers; the corrected focused run passed 14 tests. npm run lint, npm run typecheck, npm test (62), key-disabled npm run build and node tests/scripts/audit-build.mjs (20 browser scripts) passed. The first production suite passed 64 tests and hit the default 30-second timeout during the last audit of the eleven-audit accessibility journey. Giving that aggregate journey an explicit 60-second timeout retained all assertions; the complete rerun passed all 65 tests in 2.2 minutes. This change does not relax performance budgets.

npm run test:perf passed all six tests in 53 seconds against the same key-disabled production build pklWGvJRFsOkgXdhnRQtc. Homepage encoded/decoded JS was 140929/467933 bytes; workspace was 185400/615037. Three cold desktop/mobile-throttled runs per route passed LCP/CLS budgets. Homepage median/worst LCP was 160/540 ms desktop and 1068/1124 ms mobile, maximum CLS 0.003403. Workspace was 140/248 ms desktop and 664/708 ms mobile, maximum CLS 0.000508. Local interaction p95 was 24 ms normally and 56 ms at 4x CPU. Twenty play/stop and five preview cycles released tracked frames, tones, workers and buffers, with no steady long task or idle model rendering. Worker frame gaps peaked at 17.1 ms. These are lab results from the precommit feature working tree based on d2c3ec6, not field metrics. Desktop and mobile screenshots were inspected locally. NVDA, physical-device and tactile/learner checks remain unverified. No live API was called.
