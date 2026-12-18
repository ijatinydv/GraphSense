# Acceptance checks

Run from the repository root with the commands in [tests](../tests/README.md). Use [the reference cases](../fixtures/README.md). Record pass, fail or unverified for each applicable check. Save evidence with no private data.

| Check | Action | Pass condition |
|---|---|---|
| V1 · Keyboard | Tab from landing to tank, start audio, step, repeat and stop, then go back | Focus stays visible, no trap, no typing shortcuts inside fields. First play takes at most two actions after page load. |
| V2 · Data | Change minute 3 to 6, confirm, then edit again | All derived views use 6. Edit stops sound and disables old exports. Invalid edits identify the field and preserve other values. |
| V3 · Audio | Run tank, books, flat and uneven. Stop midway twice. Disable speech synthesis. | Tank rises, holds, rises and falls. Zero has an audible cue. Uneven interval durations are 1 to 3. Stop cancels speech and tones. Text remains available. |
| V4 · Photo | Try clear line and bar photos, blur, unsupported chart, fake MIME, excessive size and unavailable key | Compare each field with ground truth. No unconfirmed output. Explain uncertain fields. Manual entry still works. Verify one real provider response separately from mocks. |
| V5 · Physical | Export tank and books. Parse STL with an independent reader and inspect slices. Print template at 100 percent. | One closed solid, positive volume, two faces per edge after vertex welding, correct dimensions, axes, peaks and zero bar. No clipping or flipped axes. Record print and slice status separately. |
| V6 · Board | Follow the tank steps using hardware/README.md, then try uneven and books | Five matching positions, correct units, safe handling of off-grid points and no bar connections. |
| V7 · Practice | Ask which minute has the greatest volume. Inspect speech, text, accessibility tree and hints before answering. Submit minute 3 and a wrong answer separately. | Values remain explorable. No derived answer or correctness hint before submission. Feedback reflects the current exercise. |
| V8 · Accessibility | Test NVDA with a keyboard on Windows, 200% zoom, 360 px mobile layout, reduced motion and WebGL off. Run automated accessibility checks. | Labelled controls, readable reflow, no duplicate narration, controls available without canvas. Record actual devices and any untested combinations. |
| V9 · Resilience | Remove provider key, interrupt extraction, change input rapidly and reopen the sample | No key exposure, stale result or lost manual draft. Sample works without the AI service. |

## V10 · Responsive acceptance

Use Playwright at 320×568, 360×640, 390×844, 412×915, 568×320, 768×1024, 1024×768, 1280×720, 1366×768 and 1440×900 CSS pixels. Cover every implemented mode, dialogs, review errors and the longest eight-category example. Check both mobile touch and keyboard navigation. Follow [design.md](design.md) for first-screen priorities.

- Assert document scroll width ≤ client width + 1 px. Also inspect each visible action, chart label, selected marker and dialog for clipping, overlapping hit areas, cut-off text and inaccessible focus. Verify centre-point hit tests and bounding boxes. Never fix failures with global overflow hiding.
- At the four designated first-screen sizes, assert the primary controls, readout and entire sample figure plot fit inside the initial viewport. Check idle, playing and paused labels. At small heights or high zoom scroll vertically to each action and check focus remains visible.
- Check actual browser zoom at 200% and 400% starting at 1280 px width, keyboard open on a phone when available, forced colours, reduced motion and SVG labels after rotating. Save representative evidence and list untested devices.

## V11 · Runtime acceptance

Run the [production measurement protocol](performance.md). Check the initial route budget, speed of local controls, cancellation, playback lifecycle and idle rendering. Log observed results separately from targets. A successful development build is insufficient.

## User validation

With consent, invite a blind or low-vision learner or specialist teacher to try finding a point, comparing values and building a trace. Record completion, time, help needed and reported confusion without identifiers. Separate developer checks, teacher feedback and learner evidence. Do not imply that closing one's eyes replaces user research.

## Release regression commands

Run the production browser suite with the provider key disabled by playwright.config.ts. tests/e2e/journey.spec.ts mocks a photo draft, corrects minute 3 from 8 to 6 and checks the table, SVG, speech, scheduled pitch, downloaded STL vertices and board row against independent expected values. It also checks provider downtime and graph revision invalidation.

Use node tests/scripts/audit-build.mjs after npm run build to reject server configuration in browser scripts. This checks generated JavaScript and does not call the provider. Keep the live diagnostic separate and obtain explicit approval before every live request.

Automated axe and keyboard results do not establish NVDA usability. Record real screen-reader, phone, slicer, physical-print and learner observations separately in the phase evidence.
