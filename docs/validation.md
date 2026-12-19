# Validation and known limits

GraphSense is a classroom prototype. Automated checks cover software behaviour; they do not establish screen-reader compatibility, tactile usability or learning gains.

## Reproduce the checks

Follow [the test commands](../tests/README.md). Build with the vision key disabled. Routine browser tests intercept photo responses and do not make paid model requests. The optional tank diagnostic requires explicit approval for each live call.

The homepage is `/`; the directly accessible learning workspace is `/explore`. Browser checks cover homepage navigation, ten responsive sizes, keyboard exploration, graph review, audio lifecycle, photo failures, matching tactile output, board guidance and practice. Actual Chromium tab zoom is checked at 200% and 400%. JavaScript-disabled homepage navigation, emulated touch, reduced motion and forced colours are covered separately.

## Recorded checks

The homepage update passed npm run lint, npm run typecheck, npm test (62 unit tests), npm run build, the client configuration scan, 65 production browser tests and six production performance tests. The browser suite covers both routes at all ten viewport sizes and actual 200%/400% zoom. These results were collected from the feature working tree before its homepage commit.

| Route / profile | Encoded JS | Median / worst LCP | Maximum CLS |
|---|---|---|---|
| Homepage / desktop | 140929 bytes | 160 / 540 ms | 0.003403 |
| Homepage / mobile-lab | 140929 bytes | 1068 / 1124 ms | 0.000248 |
| Workspace / desktop | 185400 bytes | 140 / 248 ms | 0.000260 |
| Workspace / mobile-lab | 185400 bytes | 664 / 708 ms | 0.000508 |

Each route stayed within 220 KiB of compressed JavaScript, 2.5-second median LCP and 0.1 CLS. No initial CAD/WASM/vision configuration was found. Local interaction p95 was 24 ms normally and 56 ms at 4× CPU slowdown. Twenty play/stop cycles and five preview cycles released tracked resources. No steady playback long task or idle preview draws were observed. These counters verify explicit cleanup rather than browser garbage collection.

The first full browser run exceeded the default 30-second total timeout during the final scan of an eleven-scan accessibility journey. The aggregate test now has an explicit 60-second timeout with every assertion retained. The full rerun passed all 65 cases; performance limits were unchanged.

Measurements use Windows, Node 24.14.1 and Chromium 161.0.8219.4 on an Intel Core i5-1155G7 laptop. Mobile laboratory profiles use 4× CPU slowdown, 1.6 Mbps download, 750 Kbps upload and 150 ms latency. These are laboratory measurements, not field Core Web Vitals.

## Photo extraction evidence

One previously authorized request on the original synthetic tank matched 23/23 expected scalar fields, including 10/10 coordinates and 5/5 points, with no warnings, in 10.038 seconds. Earlier requests also encountered provider failures. This single successful fixture does not establish accuracy on classroom photos. Every transcription needs review before confirmation. No new live request was made for the homepage work.

## Human observations and open checks

The owner confirmed that the application sound works in Chrome and later confirmed audible pitch in the local recorded demonstration. This does not establish screen-reader narration, stutter-free playback or marker synchronization on other devices.

Still unverified are NVDA focus and announcements, a physical phone keyboard, slicer inspection, physical printing, tactile-reader use, physical reusable-board construction and learning gains. The software-generated STL has automated geometry checks, but a digital preview is not evidence of a usable print. Seek consent-based feedback from learners and teachers before making effectiveness claims.

## Project materials

The [README](../README.md) describes setup, supported graphs, privacy and printing. [Acceptance checks](verification.md), [performance protocol](performance.md), [architecture](architecture.md), [design](design.md), [research](research.md) and [credits](../submission/credits.md) remain public for contributors. Internal phase tracking, agent instructions, progress logs and posting drafts are local-only. Untracking a file removes it from the current repository tree; it does not erase earlier Git history.
