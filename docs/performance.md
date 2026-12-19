# Performance and system design

Keep the sample usable before any upload, provider request or 3D work. These are engineering targets. Recorded results and remaining limits are in [validation](validation.md).

## Critical path

| Trigger | Work and ownership | Failure behaviour |
|---|---|---|
| First visit | Pre-render the sample heading, data, SVG and reserved player layout. Hydrate small interactive components. Bundle sample values locally. Use CSS and inline icons. Load a single local font with metric-compatible fallback. | No vision key, remote fonts, database or GPU required. Show a readable table while controls initialise. |
| Play or step | Start or resume AudioContext on direct activation. Compute the small event list once per revision and speed. Schedule against audio time. Drive the guide with one requestAnimationFrame loop, updating only SVG transforms. Update React state on point changes. | Stop, mode switch, interruption or hidden page cancels queued nodes, pending speech and animation. Resume only on request. Always keep the text equivalent. |
| New photo | Decode a bounded image asynchronously, use object URLs and explicit consent. Send only on confirmation. Validate server-side again. Abort superseded requests and ignore late responses by request ID and graph revision. Apply a 20 s timeout with explicit retry. | Keep local controls responsive during upload. Preserve the last reviewed graph separately. No automatic paid retries or caching of private images. |
| Tactile template | Derive SVG and board steps locally from the current graph. | No 3D dependency for print, audio, practice or board steps. |
| 3D or STL | Dynamically import the solid library and WASM inside a dedicated worker only on demand. Transfer mesh buffers. Import Three.js only for 3D preview. Reuse current mesh, render on demand and dispose of GPU resources on exit. | Cancel outdated jobs and suppress stale downloads. On worker failure retain SVG and board guide. WebGL failure alone must not block STL. |

Keep one current graph revision, one player and at most one active job per expensive operation. Use local component state for controls. Do not rewrite graph data on pointer movement. Batch resize measurements and DOM writes. Release object URLs, listeners and old meshes. No continuous rendering while idle. Cache immutable fingerprinted assets, never private uploads or vision responses. Avoid speculative prefetch of heavy modules.

## Release budgets

| Metric | Target and measurement |
|---|---|
| First-route JavaScript | At most 220 KiB compressed across initial JS requests, cold production load including framework. Measure actual encoded response bodies with compression on. Report uncompressed transport separately if applicable. No CAD, WASM, Three.js or vision SDK in initial requests. |
| Local interactions | On a ready page, p95 at most 100 ms from key or tap to visible acknowledgement over 30 step/play interactions on the reference laptop, 200 ms under 4× CPU slowdown. Measure browser event timing or traced interaction-to-paint. Log the method. |
| Playback | No app-attributable main-thread task over 50 ms during steady playback at normal speed. One guide loop at most, zero after stop. Listen for stutter and compare the marker at all five vertices. Check 20 play/stop cycles and five model open/close cycles for retained resources. |
| Loading and layout | Target LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms at the 75th percentile of real visits, mobile and desktop separately. [Core Web Vitals definitions](https://web.dev/articles/vitals). Use lab traces and interaction tests before launch. Three lab runs cannot establish field percentiles. |

## Repeatable check

1. Run npm run build, then npm run start with no provider key. Start a fresh Chromium profile without extensions. Close development servers. Record hardware, browser, build commit and throttling.
2. Capture three cold loads per profile at 1366 × 768 unthrottled and 390 × 844 with 4× CPU slowdown, 1.6 Mbps down, 750 Kbps up and 150 ms latency. Disable cache. Log each LCP, CLS and JS transfer, plus median and worst. Require median LCP ≤ 2.5 s and CLS ≤ 0.1 in each run. Record network failures separately.
3. Inspect the production waterfall and build output for forbidden eager modules. Run the interaction sequence above. Trace a slow extraction, cancellation and model generation while navigating the page. Confirm pending feedback renders promptly and existing controls remain usable.
4. Prefer a real phone check in addition to emulation. Store a concise results table in docs/validation.md. Keep large traces outside Git. Document device gaps and missed budgets, fix the largest measured cause and retest. Never label emulated results as field data.

## Implemented lab harness

npm run test:perf runs the production checks in playwright.perf.config.ts independently of the development suite. See tests/README.md for the server command and measurement method. Keep the same checkout and build for the server and test runner.

Reports include the build ID, source commit, browser and CPU model. Raw Chrome timeline traces and JSON results are local artifacts outside Git. Steady playback excludes the initial 250 ms, while the interaction test includes first activation and reports its maximum. Resource counters verify explicit cleanup and idle behavior. Browser garbage collection remains outside these checks.
