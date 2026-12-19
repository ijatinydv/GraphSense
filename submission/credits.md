# Credits and licences

## Project work

GraphSense code and documentation were developed with OpenAI Codex assistance for implementation, tests, debugging and submission preparation. Original graph values, fixture drawings and interface composition were created for this project. No participant photos, voices or student uploads are included.

Project code uses the [MIT licence](../LICENSE), with copyright attributed to GraphSense contributors. Libraries and assets retain their own licences. Versions below were read from the installed packages and committed lockfile.

## Runtime dependencies

| Dependency | Version | Licence | Role |
|---|---|---|---|
| [Next.js](https://nextjs.org/) | 16.5.3 | MIT | App Router application and server route |
| [React](https://react.dev/) and React DOM | 19.3.1 | MIT | Interactive controls |
| [Zod](https://zod.dev/) | 4.6.7 | MIT | Runtime graph and extraction validation |
| [Sharp](https://sharp.pixelplumbing.com/) | 0.35.6 | Apache-2.0 | Decode and sanitize photos, render original fixture drawings |
| [Three.js](https://threejs.org/) | 0.187.0 | MIT | Optional model preview, orbit controls and independent STL test reader |
| [Manifold](https://manifoldcad.org/) | 4.0.0 | Apache-2.0 | Solid union inside a worker |
| [DM Sans through Fontsource](https://fontsource.org/fonts/dm-sans) | 5.3.1 | OFL-1.1 | Locally bundled variable font |

The font licence is retained in [DM-Sans-LICENSE.txt](DM-Sans-LICENSE.txt). The redistributed WASM licence is retained in [manifold-LICENSE.txt](../public/manifold-LICENSE.txt). npm packages retain their licence files in their distributions.

## Development tools

| Dependency | Version | Licence |
|---|---|---|
| TypeScript | 5.9.3 | Apache-2.0 |
| Vitest | 4.1.12 | MIT |
| Playwright | 1.66.1 | Apache-2.0 |
| axe-core integration | 4.14.1 | MPL-2.0 |
| ESLint / Next.js ESLint config | 9.39.5 / 16.5.3 | MIT |
| Prettier | 3.10.3 | MIT |
| Type declarations for Node, React, React DOM and Three.js | See package-lock.json | MIT |

ESLint 9 has an upstream deprecation warning. It remains pinned for compatibility with the installed lint plugins. The full dependency graph is in [package-lock.json](../package-lock.json).

## Optional model service

[Novita](https://novita.ai/) hosts `deepseek/deepseek-v4.1-flash-1214`. Requests use its OpenAI-compatible endpoint via native fetch. No OpenAI API key is used. Provider terms, processing and pricing apply separately from the code licence.

No new live request is implied by a test or demo command. Every live provider request requires explicit approval. Routine browser tests and the prepared key-free rehearsal use mocked extraction and must be labelled as simulated.

## Prior work and evidence

- [Desmos Audio Trace](https://help.desmos.com/hc/en-us/articles/37064105800333-Audio-Trace) informed point navigation and playback controls.
- [Highcharts accessibility](https://www.highcharts.com/accessibility/) and [University of Utah tactile charts](https://vdl.sci.utah.edu/tactile-charts/) demonstrate prior work in audio and tactile chart access.
- [APH Graphic Aid](https://www.aph.org/product/graphic-aid-for-mathematics-2/) informed the reusable board alternative.
- [Premium Times reporting](https://www.premiumtimesng.com/news/more-news/781587-blind-students-association-seeks-solutions-to-utme-challenges.html) documents Nigerian mathematical access barriers.
- The [research notes](../docs/research.md) retain the original sources and availability limits.

These sources motivate and inform the prototype. They did not evaluate GraphSense or endorse it. Learning gains and novelty remain unproven.

The homepage tank STL and poster are generated locally from the original tank fixture using GraphSense’s solid pipeline and shared Three.js renderer. Playwright captures the render. See [model provenance and regeneration](../public/examples/README.md).
