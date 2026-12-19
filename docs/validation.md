# Validation and known limits

GraphSense is a classroom prototype. Automated checks cover software behaviour; they do not establish screen-reader compatibility, tactile usability or learning gains.

## Reproduce the checks

Follow [the test commands](../tests/README.md). Build with the vision key disabled. Routine browser tests intercept photo responses and do not make paid model requests. The optional tank diagnostic requires explicit approval for each live call.

The homepage is `/`; graph-first entry is `/explore`, and the explicit tank workspace is `/explore?example=tank`. Browser checks cover homepage navigation, ten responsive sizes, keyboard exploration, graph review, audio lifecycle, photo failures, matching tactile output, board guidance and practice. Actual Chromium tab zoom is checked at 200% and 400%. JavaScript-disabled homepage navigation, emulated touch, reduced motion and forced colours are covered separately.

## Recorded checks

The graph-first and generated-model update passed lint, typecheck, 63 unit tests, the key-disabled production build, the browser configuration scan and all 82 production browser tests. Coverage includes manual graph playback, upload consent/cancellation, explicit examples, automatic preview, actual STL assets, keyboard rotation, failed model loading, ten viewport sizes and actual 200%/400% zoom. Practice generation remains unchanged.

Production browser resource checks measured 148139 encoded JavaScript bytes for the homepage and 185669 for entry and the explicit tank workspace, each below 220 KiB. The homepage STL is tested byte for byte against a fresh export from the original tank geometry. Its poster is captured from the actual renderer; interactive rotation loads the same STL on demand.

The final full performance rerun was stopped at the owner's request before committing. The earlier run passed seven of eight checks and identified a mobile font-swap layout shift. Mobile action rows now have a stable layout; a focused throttled trace measured CLS 0.000246 after the fix, below 0.1. The complete performance suite remains unverified on the final revision. No performance thresholds were relaxed. Full multi-state browser journeys have explicit 60-second test deadlines while retaining their layout assertions.

Measurements use Windows, Node 24.14.1 and Chromium 161.0.8219.4 on an Intel Core i5-1155G7 laptop. The focused mobile trace used 4× CPU slowdown, 1.6 Mbps download, 750 Kbps upload and 150 ms latency. These are laboratory measurements, not field Core Web Vitals.

## Photo extraction evidence

One previously authorized request on the original synthetic tank matched 23/23 expected scalar fields, including 10/10 coordinates and 5/5 points, with no warnings, in 10.038 seconds. Earlier requests also encountered provider failures. This single successful fixture does not establish accuracy on classroom photos. Every transcription needs review before confirmation. No new live request was made for the homepage work.

## Human observations and open checks

The owner confirmed that the application sound works in Chrome and later confirmed audible pitch in the local recorded demonstration. This does not establish screen-reader narration, stutter-free playback or marker synchronization on other devices.

Still unverified are NVDA focus and announcements, a physical phone keyboard, slicer inspection, physical printing, tactile-reader use, physical reusable-board construction and learning gains. The software-generated STL has automated geometry checks, but a digital preview is not evidence of a usable print. Seek consent-based feedback from learners and teachers before making effectiveness claims.

## Project materials

The [README](../README.md) describes setup, supported graphs, privacy and printing. [Acceptance checks](verification.md), [performance protocol](performance.md), [architecture](architecture.md), [design](design.md), [research](research.md) and [credits](../submission/credits.md) remain public for contributors. Internal phase tracking, agent instructions, progress logs and posting drafts are local-only. Untracking a file removes it from the current repository tree; it does not erase earlier Git history.
