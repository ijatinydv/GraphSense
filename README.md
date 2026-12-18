# GraphSense
**Explore maths graphs through sound and touch.**

GraphSense is a ZuraHack project for blind and low-vision learners practising secondary-school maths in Nigeria. A teacher or learner checks a graph once. The same values drive spoken navigation, pitch, a tactile model and a reusable board exercise.

**Current stage** · Graph review, listening and optional photo transcription are available locally. Scaled paper templates, STL exports and an optional 3D preview are available. Reusable board instructions and two sample practice exercises are available.

With Node.js 24 and npm 11, run `npm ci`, then `npm run dev`. Open [localhost:3000](http://localhost:3000). Examples and manual entry need no credentials. Choose **View data** to inspect or edit the tank, or **Change graph** to select another example or enter values. Changes stay in this tab until reload.

Choose **Play graph** to trace the whole graph. Space or Enter activates the focused button. Use the left and right arrow keys on player buttons to step through the values. **Repeat** replays one point. Turn **Speech** on for spoken steps using the browser voice. Speech starts off so screen readers can use the text announcement. Changing speed stops playback. Press Play graph to restart at the new speed.

## Start here

1. Read [the product brief](docs/idea.md) and [agent instructions](AGENTS.md).
2. Check [progress](docs/progress.md) and open [the phase plan](PHASES.md).
3. Give your coding agent the instruction below.

> Read AGENTS.md and PHASES.md. Complete the first unfinished phase only, in order. Verify every chunk, commit each meaningful change separately, update the progress log, then report evidence, commit hashes and blockers. Do not publish or start another phase.

## Project map

| Path | Responsibility |
|---|---|
| [PHASES.md](PHASES.md) | Ordered build checklist and completion tests |
| [docs/architecture.md](docs/architecture.md) | Data contract, code layout and technical choices |
| [docs/design.md](docs/design.md) | Final visual direction, component behaviour and responsive layouts |
| [docs/performance.md](docs/performance.md) | Loading strategy, audio scheduling, workers and measurement budgets |
| [docs/verification.md](docs/verification.md) | Test cases, manual checks and print validation |
| [docs/research.md](docs/research.md) | Evidence, prior work and limits on claims |
| [submission](submission/README.md) | Demo, write-up, credit and event checklist |
| [fixtures](fixtures/README.md) | Original sample graphs and expected values |
| [hardware](hardware/README.md) | Reusable board and tactile production notes |
| [tests](tests/README.md) | Test organisation and commands |
| src/ | Application routes, components and graph data rules |
| public/ | Static app assets, created when first needed |

The working name is shared with an unrelated [blockchain project](https://graphsense.org/). Use **GraphSense — Maths through sound and touch** and a descriptive public repository slug such as `graphsense-maths`. No affiliation is implied.

### Photo extraction setup

Copy the empty variable from `.env.example` into an ignored `.env.local` and set `NOVITA_API_KEY` on the server. Restart Next.js after changing it. Without credentials, use examples or enter values. Never put a key in client code or commit it.

Photo reading uses the [Novita API](https://api.novita.ai/openai/models) with `deepseek/deepseek-v4.1-flash-1214`. Each explicit send or retry may incur charges. Use cropped, non-personal charts only. GraphSense checks the decoded image, removes metadata and sends normalized JPEG pixels to Novita. Text visible in pixels remains visible. GraphSense does not log or store images or provider responses. Provider handling is separate. Cancel stops waiting and cannot recall an image already sent. Before public deployment, restrict access to this billable endpoint.

Choose **Change graph → Upload photo** and preview a cropped chart. **Send to Novita** starts extraction. Review the photo alongside the editable fields, correct any mistakes and choose **Confirm graph** before listening. A missing warning does not guarantee accuracy. **Retake** discards the photo draft. **Cancel** returns to the previous graph.

### Tactile materials

Choose **Tactile**, then **Generate STL** and **Download STL** for a raised graph tile. Open the STL in your printer’s slicer, confirm millimetres and place the flat base on the build plate. Inspect the layers and export the printer-specific instructions using the correct printer and material profile. A slicer is required between the model and the printer.

The STL is a single solid built locally in a worker. **Show 3D model** loads the optional preview. Drag to orbit the model, including above and below the tile, and scroll to zoom. Touch users can drag and pinch. Focus the model for Shift + arrow rotation, +/− zoom and Home to restore the view. Downloads remain available without WebGL. The prototype is 150 × 120 mm with a 2 mm base. Check the file in a slicer before printing. Physical print quality and tactile-reader usability are unverified. The coordinate key explains how to orient and explore the raised graph. An optional craft outline supports handmade raised diagrams.

### Board guidance and practice

In **Tactile**, **Build on a reusable board** gives one construction step at a time. Use Previous board step, Next board step and Repeat step, with optional Board speech. Exact placement uses the graph ticks. Off-grid values block placement instructions instead of rounding. Zero bars retain a baseline marker. The STL workflow remains the primary tactile output.

In **Practice**, explore the same graph with the player, enter a numeric answer and choose **Check answer**. **Try again** clears feedback and returns focus to the answer field. Questions are provided for the unchanged Water in a tank and Books borrowed by day examples. Editing the graph clears the attempt and requires selecting the original example again for its question. No construction guidance or derived answer is shown before submission. Physical board usability and learner outcomes remain unverified.
