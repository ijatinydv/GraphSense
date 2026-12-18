# GraphSense implementation plan

**Goal** · Turn one reviewed classroom graph into a listening exercise and tactile teaching materials.

**Architecture** · One typed graph revision powers every output. The browser handles interaction and geometry. A server route isolates the vision key.

**Stack** · Next.js, TypeScript, Zod, Web Audio, speech synthesis, Three.js, solid modelling, Vitest and Playwright.

Read [AGENTS.md](AGENTS.md) first. Use the executing-plans skill if available. Work on one phase per request. Start with P01. Each phase depends on the previous phase. Tests and UI use the same [reference cases](fixtures/README.md).

## How to run a chunk

Use [design.md](docs/design.md) and [performance.md](docs/performance.md) throughout. Add V10 cases to tests/e2e/responsive.spec.ts with every new screen, starting in P01A. Run `npm run test:e2e -- tests/e2e/responsive.spec.ts` before the corresponding UI commit. Use the full V11 protocol in P06 and check the initial load budget in P01, P02 and P04.

1. Open the listed paths. Create missing files only as needed. Braces list alternative filenames in the same directory.
2. Add a failing assertion for the stated outcome. Run the focused command shown and verify why it fails. Bootstrap tooling first in P01A. Use a manual checklist for documentation.
3. Implement the smallest working change. Re-run that command and the [shared checks](tests/README.md). Review the diff and record actual evidence in [progress](docs/progress.md).
4. Tick only a passing chunk and commit using the suggested subject or a more precise one. After the final chunk run the phase gate and record its result in that commit. Fix unrelated regressions in separate commits.
5. Stop and report. A pending physical test can be logged independently of software gates. Never claim that a digital preview was printed.

**Priority under deadline pressure** · Protect the sample, real photo review, keyboard audio, tactile output and submission time. Use browser print for PDF. Skip cosmetic animation before cutting accessibility checks. Flag any scope change to the owner.

## P01 · Foundation and graph review

In P01A establish the paper, ink, teal and type tokens in globals.css. Implement the sample-first shell and header. In P01C use src/components/GraphFigure.tsx for accessible responsive SVG, the data disclosure and zero-to-eight tick scale of the tank. Test long categories and focus return from Change graph. Reserve player space without shipping inert controls.

**Outcome** · Open a labelled sample or enter a simple chart and correct its values.

- [x] **P01A** · `chore(app): bootstrap accessible GraphSense workspace`

  **Files** · `package.json, package-lock.json, tsconfig.json, eslint.config.mjs, next.config.ts, vitest.config.ts, playwright.config.ts, src/app/{layout.tsx,page.tsx,globals.css}`

  Scaffold Next.js at root without overwriting docs. Add scripts from tests/README.md, Vitest, Playwright, axe and a smoke test. Provide a skip link, main heading, primary sample action and responsive shell.

  **Verify** · `npm run test:e2e -- tests/e2e/home.spec.ts`. Page title, heading, skip link and visible keyboard focus work at 360 and 1280 px. Run the browser smoke test and build. Add unit script now and run once B adds its first test.

- [x] **P01B** · `feat(graph): validate line and bar data against a shared contract`

  **Files** · `src/graph/schema.ts, fixtures/{tank,books,flat,uneven}.json`

  Implement the discriminated schema in docs/architecture.md. Use fixture values as independent assertions, including invalid cases.

  **Verify** · `npm test -- tests/unit/schema.test.ts`. Accept all four valid fixtures, preserve zero and category order, reject each invalid input and point to the offending field.

- [x] **P01C** · `feat(review): add editable chart tables and revision confirmation`

  **Files** · `src/graph/review.ts, src/components/GraphReview.tsx, src/app/page.tsx`

  Add sample selector and manual entry with labelled inputs, add/remove row, error summary and confirmation. Store immutable revisions. Wire home sample to the tank view.

  **Verify** · `npm run test:e2e -- tests/e2e/review.spec.ts`. Use keyboard only to enter books, remove a row, restore it, reject a blank label, correct and confirm. Edits reset approval.

**Exit gate** · V2 for review state. Fresh install, lint, types, unit, build and browser smoke all pass. No key required.

## P02 · Listening experience

Attach the player directly to the figure. Implement the ring, time guide and exact readout from one audio clock. Include pause, stop, speed, reduced motion and speech-off states. Verify the first-screen fit for the four sizes in design.md. Check that playback stops cleanly after 20 cycles.

**Outcome** · Deliver the first working judge demo without an external API.

- [x] **P02A** · `feat(audio): map graph values and spacing to pitch and timing`

  **Files** · `src/audio/score.ts`

  Build pure tone events with the shared pitch formula. Emit distinct bar notes and continuous line segments. Encode axis units in spoken labels.

  **Verify** · `npm test -- tests/unit/score.test.ts`. Tank volumes 0, 4 and 8 on the same scale map to 220, about 311.13 and 440 Hz. Verify flat, zero and uneven fixtures.

- [x] **P02B** · `feat(player): play and explore individual points with speech controls`

  **Files** · `src/audio/player.ts, src/components/Player.tsx, src/app/page.tsx`

  Start audio on user gesture. Add play, pause, stop, previous, next, repeat, speed, speech toggle and exact-value transcript. Scope shortcuts to the player. Cancel resources on revision changes and unmount.

  **Verify** · `npm run test:e2e -- tests/e2e/player.spec.ts`. Check V1 and V3. Rapid repeated play cannot overlap. Narration can be disabled independently of text.

**Exit gate** · V1, V3 and keyboard portion of V8 pass. Listen to real audio and record the browser used.

## P03 · Photo to checked data

Apply the review layout and pending states from design.md. Test cancellation and stale results with a delayed response. Verify the photo and editable rows stack without clipped warnings or obscured buttons on mobile.

**Outcome** · Extract a draft from a real photo with a transparent correction step.

- [x] **P03A** · `feat(import): validate private chart uploads and reject unsafe inputs`

  **Files** · `src/server/image.ts, src/app/api/extract/route.ts, fixtures/images/`

  Create original clear, blurred and unsupported images. Validate uploads per architecture.md, strip metadata and return a clear unavailable response when no provider is configured.

  **Verify** · `npm test -- tests/unit/image.test.ts`. Exercise missing image, malformed bytes, oversize and valid inputs. Rejections occur before provider calls.

- [x] **P03B** · `feat(vision): extract uncertain chart fields into reviewable drafts`

  **Files** · `src/server/vision.ts, src/server/draft.ts, src/app/api/extract/route.ts, .env.example, README.md`

  Choose one available vision API. Document server variables with empty secrets and setup. Request typed JSON only, with unreadable fields null. Parse strictly and handle timeout, malformed output and unsupported graphs.

  **Verify** · `npm test -- tests/unit/vision.test.ts`. Mock each response. Confirm image instructions cannot set reviewed status or trigger actions. Inspect browser bundle for credential leakage.

- [x] **P03C** · `feat(review): compare photo drafts with editable graph values`

  **Files** · `src/components/PhotoImport.tsx, src/components/GraphReview.tsx, src/app/page.tsx`

  Show data-use notice, preview, explicit send, cancel, retry and field warnings. Block confirmation on missing data. Discard stale results and release image URLs.

  **Verify** · `npm run test:e2e -- tests/e2e/import.spec.ts`. Test V4 and V9, then send an original, non-sensitive chart to the configured provider when authorized. Record mismatches honestly.

**Exit gate** · V4 and V9 pass. Record accuracy before correction and the separate live-provider result. A mock alone cannot complete live verification.

## P04 · Tactile and printable outputs

Place model generation in src/tactile/solid.worker.ts and load the preview only on demand. Confirm the production network trace excludes heavy modules on initial load and paper export. Test a revision change while the worker runs and ensure stale output is discarded.

**Outcome** · Use one millimetre layout for an affordable template and a printable raised model.

- [x] **P04A** · `feat(tactile): generate scaled templates and an accessible key`

  **Files** · `src/tactile/layout.ts, src/tactile/svg.ts, src/components/Template.tsx, src/app/globals.css, src/app/page.tsx`

  Use hardware/README.md. Generate escaped SVG, print stylesheet, orientation key, scale ruler, DIY instructions and browser print-to-PDF action.

  **Verify** · `npm test -- tests/unit/layout.test.ts`. Check bounds, monotonic positions, zero bar slot, escaped labels, tank peak at 75 percent plot width and correct SVG y inversion. Inspect print preview.

- [x] **P04B** · `feat(cad): export a single watertight tactile STL`

  **Files** · `src/tactile/solid.ts, src/tactile/stl.ts, src/components/Template.tsx`

  Create rounded tile, orientation marker, distinct axes, ticks, data marks and trace or bars. Union intersecting geometry, then export STL in millimetres. Test with an independent parser.

  **Verify** · `npm test -- tests/unit/solid.test.ts`. Check V5 on both chart types. Reject empty, disconnected or invalid meshes with an actionable message.

- [x] **P04C** · `feat(preview): add keyboard controlled tactile model inspection`

  **Files** · `src/components/ModelPreview.tsx, src/app/page.tsx`

  Load 3D code on demand. Render the export mesh with rotate, zoom and reset buttons. Keep text key, SVG and download available if WebGL fails.

  **Verify** · `npm run test:e2e -- tests/e2e/preview.spec.ts`. Disable WebGL and verify downloads. Change a value and confirm both view and exported geometry update.

**Exit gate** · V2 and V5. Check files in a slicer when available. Record untested physical outcomes explicitly.

## P05 · Reusable board and practice

Keep the selected graph and point across mode changes. Test long instructions and keyboard-open answer entry. Practice must never expose the board coaching or derived answer.

**Outcome** · Let learners construct a graph or solve an exercise without premature hints.

- [x] **P05A** · `feat(board): narrate reusable grid construction one step at a time`

  **Files** · `src/tactile/board.ts, src/components/BoardGuide.tsx, src/app/page.tsx`

  Generate origin, scale, placement and connection instructions. Add previous, next, repeat and text alternatives. Share audio cancellation with the player.

  **Verify** · `npm test -- tests/unit/board.test.ts`. Compare all five tank placements to hardware/README.md. Block off-grid placements. Preserve empty Tuesday in books.

- [x] **P05B** · `feat(practice): separate graph exploration from answer feedback`

  **Files** · `src/practice/exercises.ts, src/components/Practice.tsx, src/app/page.tsx`

  Add a tank maximum question and books point-reading question. Bind each original exercise to its reviewed fixture. Hide hints and board coaching during practice. Reset on graph edits. Provide retry and feedback on submission.

  **Verify** · `npm run test:e2e -- tests/e2e/practice.spec.ts`. Run V7 for both exercises. Wednesday equals 6 books. Confirm changing the graph cannot keep an old score or answer.

**Exit gate** · V6 and V7 pass. Demonstrate a full exercise with the keyboard.

## P06 · Accessibility and release checks

**Outcome** · Prove the full learning loop and fix regression risks.

- [x] **P06A** · `test(accessibility): cover keyboard navigation and responsive learning flows`

  **Files** · `tests/e2e/accessibility.spec.ts, src/app/globals.css, affected controls in src/components/`

  Run axe on home, review, listen, tactile and practice screens. Check focus order, zoom, visual contrast, motion preferences and speech duplication. Commit separate fixes for independent findings.

  **Verify** · `npm run test:e2e -- tests/e2e/accessibility.spec.ts`. No unresolved serious or critical automated findings. Record manual NVDA results separately. Confirm keyboard use at narrow width.

- [x] **P06B** · `test(release): verify a corrected graph across every output`

  **Files** · `tests/e2e/journey.spec.ts, docs/verification.md`

  Run a corrected photo through the player, SVG, STL and board. Add regression assertions for changing revisions and provider downtime. Record environment and manual results.

  **Verify** · `npm run test:e2e -- tests/e2e/journey.spec.ts`. Run all commands in tests/README.md from a clean checkout. Compare the changed value in V2 to every derived output. Check no private data is tracked.

- [x] **P06C** · `test(layout): verify reflow and player visibility across screen sizes`

  **Files** · `tests/e2e/responsive.spec.ts`, `docs/progress.md`

  Exercise all V10 sizes and states, including long labels and dialogs. Verify real zoom separately. Run `npm run test:e2e -- tests/e2e/responsive.spec.ts` and record viewport and browser coverage.

- [ ] **P06D** · `test(perf): enforce initial bundle and interaction budgets`

  **Files** · `tests/perf/workspace.spec.ts`, `playwright.perf.config.ts`, `package.json`, `docs/progress.md`

  Configure `npm run test:perf` to target the running production server independently of the dev suite. Capture initial script transfer and interaction timings, fail on budget breaches and run the manual trace checks in performance.md. Verify with `npm run test:perf`. Commit fixes separately.

**Exit gate** · Run all applicable V1–V11 checks, clean install and release build. Record any remaining gaps and keep unresolved required gates open.

## P07 · Demo and submission package

**Outcome** · Prepare an honest, reproducible two-minute demonstration and public-ready documentation.

- [ ] **P07A** · `docs(setup): document local launch and verified product limits`

  **Files** · `README.md, submission/credits.md`

  Replace planning status with actual features, launch commands, key-free path, API setup, privacy notes and supported graphs. Record tools, AI assistance, licenses and sources.

  **Verify** · Follow [submission checklist](submission/README.md). Follow setup verbatim. Check every link and ensure limitations agree with the verification record.

- [ ] **P07B** · `docs(pitch): prepare the ZuraHack demo and project write-up`

  **Files** · `submission/demo.md, submission/writeup.md, submission/x-post.md`

  Draft the timed script, original example, problem evidence, outcomes, limitations and next step. Prepare X copy and a recording checklist. Keep raw recordings outside Git.

  **Verify** · Follow [submission checklist](submission/README.md). Rehearse with a timer. Verify captions, audible pitch, no credentials, required tag and hashtag, and a final duration of at most 120 seconds. No external publication in this phase.

**Exit gate** · Another developer can follow README from a clean checkout. Check the submission checklist. Distinguish prepared assets from actual publication.
