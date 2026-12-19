# GraphSense
**Maths through sound and touch**

GraphSense is a classroom prototype for blind and low-vision secondary-school learners in Nigeria. Review one graph, explore its values through sound, download a raised 3D model and practise a question using the same data.

The application works locally without an account or a vision key. Photo transcription is optional. Automated verification is recorded in [validation notes](docs/validation.md). Manual NVDA, physical-phone, slicer, print and learner checks remain open.

## Run locally

Use Node.js 24 and npm 11. The verified environment used Node 24.14.1 and npm 11.21.0. Start in a source checkout with `package.json` at the root.

~~~powershell
npm ci
npm run build
npm run start
~~~

Open [localhost:3000](http://localhost:3000). For development, use `npm run dev` instead of the build and start commands.

Source access is currently required. The configured [GitHub repository](https://github.com/ijatinydv/GraphSense) returned 404 when checked without authentication on 19 December 2026. Public access must be verified before sharing it with judges.

## Try the sample

1. Choose **Add your graph** to upload a photo or enter values. For a sample, choose **Try an example** on the homepage, or open [the tank example](http://localhost:3000/explore?example=tank). Choose **Play graph**.
2. Use **Previous**, **Next** or **Repeat** to explore exact values. Expand **Options** for speed and speech.
3. Use **View data → Edit values** to change a value. Confirm it to update the graph and its outputs.
4. Choose **Tactile → Generate STL → Download STL** for a raised model. The movable 3D preview opens automatically after generation.
5. Choose **Practice**, enter an answer and select **Check answer**. **Try again** clears the attempt.

**Change graph** offers four original examples, manual entry and photo upload. Tank rises, holds, rises and falls. Books includes a zero bar. Flat and uneven examples test constant values and unequal spacing.

Practice questions are tied to the unchanged tank and books data. Editing the graph clears attempts and can make its original question unavailable. Attempts also reset when leaving Practice.

## Keyboard, speech and touch

Tab moves between controls with visible focus. Enter and Space activate the focused button. Left and right arrows step through points within the player controls. Typing in forms keeps normal input behaviour.

Speech starts off so screen readers can use the text announcements. Enable **Speech** for spoken point values, or **Board speech** for construction instructions. Browser voice availability varies. Written values remain available when speech is unavailable.

The 3D preview supports drag to orbit and scroll to zoom. Touch users can drag and pinch. Focus the model for Shift + arrow rotation, +/− zoom and Home to restore the view. The preview renders on interaction and is released when leaving Tactile.

Changing modes or editing stops playback. Stop, cancellation and page exit release active work. Graph changes invalidate old exports.

## Supported graphs

| Input | Supported scope |
|---|---|
| Line | One series, 2–8 finite points with strictly increasing numeric x |
| Bar | One series, 2–8 unique categories in source order |
| Axes | Numeric scales start at zero and use equal linear steps |
| Ticks | Positive steps divide each scale into 1–10 intervals |
| Values | Within the axis bounds. Zero, flat series and unequal x spacing are allowed |

Multi-series charts, pie charts, logarithmic axes, equations and general PDF ingestion are outside this build. See the [data contract](docs/architecture.md).

## Optional photo transcription

Create an ignored `.env.local` in the project root and copy the variable name from [.env.example](.env.example).

~~~dotenv
NOVITA_API_KEY=
~~~

Set the value locally and restart the app. Keep the key out of chat, screenshots, client code and Git.

Choose **Change graph → Upload photo**, preview the image, then explicitly select **Read graph photo**. The server uses `deepseek/deepseek-v4.1-flash-1214` through [Novita](https://novita.ai/). Each send or retry may incur charges. Approval is required before an agent makes a live request.

Uploads accept one static JPEG, PNG or WebP up to 4 MiB and 12 million decoded pixels. The server checks actual decoding and type, applies orientation, removes metadata and converts the image to JPEG within 2400 × 2400 pixels before forwarding it.

Use cropped charts without personal information. Text visible in image pixels remains visible after metadata removal. Review every extracted field against the photo before confirming. A missing warning does not guarantee accuracy.

GraphSense keeps images and drafts in memory for the current tab and request. It does not deliberately save images or log raw provider replies. The provider receives the normalized image and has its own data handling terms. Cancel stops waiting and cannot recall an image already transmitted.

If the key is absent, access is denied or the service fails, the app explains the failure and retains sample and manual-entry paths. Photo requests have a 20-second timeout with no automatic paid retry. Before public deployment, review provider data handling and protect the billable endpoint against abuse.

## 3D printing and reusable board

The homepage model card uses a real tank STL export and its rendered poster. **Rotate sample model** opens an interactive view of that file. Regeneration instructions are in [the sample model notes](public/examples/README.md).

The STL is a single solid generated locally in a worker. It measures 150 × 120 mm, with a 2 mm base and raised features up to 5 mm total height. Relief height distinguishes graph features; position on the axes represents values.

Open the STL in the slicer used for your printer. Confirm millimetres, place the flat base on the build plate with raised features facing up, select your printer and material profile, and inspect the sliced layers. Export the printer-specific instructions from the slicer.

The raised dot indicates the upper-left corner. Stronger axes, smaller ticks, a raised line or separate bars, and zero markers support touch exploration. The coordinate key and audio provide exact values. STL and SVG downloads work without WebGL. Physical print quality and tactile-reader usability remain unverified.

**Build on a reusable board** gives optional step-by-step instructions for a pegboard or cardboard grid. Off-grid values block exact placement rather than being rounded. An optional SVG outline supports handmade raised diagrams.

## Verification and limits

| Evidence | Recorded result |
|---|---|
| Unit tests | 63 passed |
| Production browser checks | 82 passed |
| Production performance checks | Final full rerun skipped at owner request; see validation notes |
| Actual browser zoom | 200% and 400% passed in isolated Chromium |
| Initial compressed JavaScript | Homepage 144.7 KiB; entry/workspace 181.3 KiB, each within 220 KiB |
| Live extraction | One authorized synthetic tank request matched 23/23 fields, including 10/10 coordinates |

The extraction result covers one original synthetic chart. It does not establish accuracy on classroom photos. Performance numbers are laptop laboratory measurements, with mobile throttling where specified. Full results and remaining gaps are in [validation notes](docs/validation.md).

Manual NVDA, real-phone keyboards, slicer inspection, physical printing, tactile-reader use and learning outcomes remain unverified. This is a prototype, with no JAMB endorsement or approval for live exams. Earlier [reporting on mathematical access barriers](https://www.premiumtimesng.com/news/more-news/781587-blind-students-association-seeks-solutions-to-utme-challenges.html) motivates the project.

## Developer checks

~~~powershell
npm run lint
npm run typecheck
npm test
npx playwright install chromium
$env:PRODUCTION = "1"
npm run test:e2e
Remove-Item Env:PRODUCTION
~~~

Run the production build first. Browser tests mock photo extraction and disable the provider key. The optional `npm run diagnose:tank` makes a billable live request and needs explicit approval every time. Production performance runs independently with `npm run test:perf`. See [test instructions](tests/README.md) for its server setup and measurement method.

## Project map

| Path | Responsibility |
|---|---|
| src/graph/ | Validation and reviewed graph revisions |
| src/audio/ | Pitch, timing and playback cancellation |
| src/components/ | Review, player, tactile and practice controls |
| src/server/ | Image checks and the server-only provider boundary |
| src/tactile/ | Shared physical layout, SVG, solid geometry and STL |
| src/practice/ | Original questions and answer checks |
| fixtures/ | Original values and synthetic images |
| tests/ | Unit, browser and performance verification |
| docs/ | [Brief](docs/idea.md), [architecture](docs/architecture.md), [design](docs/design.md), [verification](docs/verification.md) and [performance](docs/performance.md) |
| submission/ | Project write-up, dependency credits and font licence |

## Licence and credits

GraphSense project code is licensed under the [MIT licence](LICENSE). Dependencies and assets retain their respective licences. See [credits](submission/credits.md).

The name is shared with an unrelated [blockchain project](https://graphsense.org/). This project is **GraphSense — Maths through sound and touch**, with no affiliation.

Internal phase plans, agent instructions, progress logs and posting drafts are kept locally and excluded from version control. Public setup, architecture, design, acceptance checks, validation results and credits remain available for contributors.
