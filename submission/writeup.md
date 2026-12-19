# GraphSense — Maths through sound and touch

## Problem and intended users

Blind and low-vision secondary-school learners need ways to explore mathematical graphs independently. In Nigeria, [reporting on the Nigeria Association of the Blind’s requests to JAMB](https://www.premiumtimesng.com/news/more-news/781587-blind-students-association-seeks-solutions-to-utme-challenges.html) describes barriers involving mathematical diagrams. This motivates our classroom prototype. GraphSense has no JAMB endorsement and has not been evaluated in examinations.

## What we built

GraphSense keeps one reviewed graph behind its visual display, audio, tactile outputs, board instructions and practice questions. Start with an original example or enter values without an API key. Optional photo transcription sends a chart to Novita only after the user chooses Send. Review and correct every field before confirming it. Editing invalidates earlier outputs and stops playback.

Pitch represents the vertical scale, while point controls expose exact values. Speech is optional and starts off. Download a locally generated, raised STL model for a 3D printer, inspect it with cursor-controlled orbit and zoom, or follow reusable-board instructions. A craft SVG is also available. The STL still needs slicer and physical-print validation.

Practice offers two original questions. It reveals feedback only after submission and clears attempts on graph changes or mode exit. Supported input is one line or bar series with 2–8 points and zero-based, equally spaced linear axis ticks. Multi-series charts and general document ingestion are outside this build.

## Demonstrated example

Our original tank contains 2, 4, 4, 8 and 6 litres at minutes 0 through 4. The local demo deliberately simulates a transcription error at minute 3, corrects it from 6 to 8, then explores the reviewed graph. The simulation is labelled throughout. It does not make a live API request or demonstrate current provider availability.

The rising, level and falling pitch follows these values. The same coordinates generate the raised model and board steps. The practice answer is minute 3. The supplied STL is a model file, not a photograph of a validated physical print.

## Results and limits

The homepage release has 63 passing unit tests and 82 passing production Chromium checks. The final full performance rerun was omitted at the owner’s request. Actual Chromium zoom at 200% and 400% passed. Initial encoded JavaScript measured 144.7 KiB for the homepage and 181.3 KiB for entry/workspace, each within a 220 KiB budget. These are laptop laboratory results, with mobile throttling where documented, not field Web Vitals.

One previously authorized live request on the original synthetic tank matched 23/23 expected scalar fields, including 10/10 coordinates, with no warnings, in 10.038 seconds. This single fixture does not establish classroom-photo accuracy. Routine browser tests and the local rehearsal use mocked provider responses.

The owner confirmed audible output in Chrome. NVDA, a physical phone keyboard, slicing, physical printing, tactile-reader usability, physical board construction and learning gains remain unverified. Manual release checks remain open. See [verification evidence](../docs/validation.md).

## How it was built and credited

Next.js, React and TypeScript provide the local web application. Web Audio supplies pitch; Three.js provides an optional on-demand preview; Manifold produces a solid STL in a cancellable worker. Sharp normalizes images. Novita supplies the optional DeepSeek model API. Codex assisted implementation, tests and documentation. Original fixtures and exercises were created for this project. DM Sans and all dependencies retain their own licences. Full versions, licences, AI assistance and prior work are in [credits](credits.md). Project code uses the [MIT licence](../LICENSE).

## Next step

Validate the physical model with a slicer and tactile readers, test NVDA and a real phone, then run a consent-based classroom pilot with teachers. Measure graph-reading accuracy and independence before making learning claims. Obtain local printing costs from an actual sliced file.

## Submission status

This is a prepared draft. Public repository access, the public X video, event registration/Discord role and workspace submission are unverified or pending. No external posting or submission has been performed. Review the [setup and verification limits](../README.md#verification-and-limits) before publishing.
