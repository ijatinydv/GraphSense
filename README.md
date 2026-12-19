# GraphSense
**Maths through sound and touch**

A teacher-assisted classroom prototype for blind and low-vision secondary-school learners in Nigeria. Turn a checked graph into sound, a raised 3D-printable model and a practice exercise.

A teacher or facilitator prepares and verifies the graph, introduces the controls and offers help when needed. The learner explores the data and attempts questions. Independent use by blind learners is not yet validated.

## What it does

- **Bring your graph:** upload a photo or enter values; examples are optional. Review and confirm the data before exploring.
- **Listen:** follow changing pitch, step through exact values and enable optional speech. Keyboard and touch controls are available.
- **Feel:** generate an STL, rotate the model and download it for 3D printing. Reusable-board instructions and an SVG craft outline offer alternatives.
- **Practise:** answer the original tank and books questions, with feedback after submission.

## Run locally

Use Node.js 24 and npm 11.

```sh
npm ci
npm run build
npm run start
```

Open [localhost:3000](http://localhost:3000). Choose **Add your graph**, or **Try an example → Play graph** for a key-free demonstration. For development, use `npm run dev`.

Photo reading optionally uses `NOVITA_API_KEY` in an ignored `.env.local` file; see [.env.example](.env.example). Only **Read graph photo** sends the image to Novita, and requests may incur charges. Keep the key private and crop out personal details. Manual entry and examples need no API key.

## Architecture

```mermaid
flowchart TB
  subgraph Input["ADD A GRAPH"]
    Photo["Graph photo"]
    Manual["Enter values"]
    Examples["Original examples"]
  end

  subgraph Server["OPTIONAL PHOTO READING · SERVER"]
    API["Next.js API route<br/>Image validation · metadata removal<br/>Sharp · server-only key"]
    Vision["Novita-hosted DeepSeek<br/>Draft values + warnings"]
    API -->|"Normalized image"| Vision
  end

  Photo -->|"Read graph photo · explicit consent"| API
  Vision --> Review
  Manual --> Review
  Review["Teacher review<br/>Correct values · validate with Zod"] --> Graph[["ONE CONFIRMED GRAPH REVISION"]]
  Examples -->|"Pre-reviewed"| Graph

  subgraph Browser["EXPLORE · LOCAL BROWSER PROCESSING"]
    Audio["Listen<br/>Web Audio · optional speech"]
    Worker["Tactile geometry<br/>Manifold in a Web Worker"]
    Preview["Movable 3D preview<br/>Three.js"]
    STL["STL download<br/>For slicing and 3D printing"]
    Board["Reusable-board guide<br/>Optional SVG outline"]
    Practice["Practice<br/>Original tank and books questions"]
    Worker --> Preview
    Worker --> STL
  end

  Graph --> Audio
  Graph --> Worker
  Graph --> Board
  Graph --> Practice

  classDef default fill:#f7f7f2,stroke:#60766f,color:#142822
  classDef reviewed fill:#073f36,stroke:#073f36,color:#ffffff,stroke-width:2px
  class Graph reviewed
```

One Next.js application uses React and TypeScript. Every output follows the same reviewed data; editing stops playback and invalidates earlier exports. Photo processing stays behind the server boundary. [Technical architecture](docs/architecture.md).

## Current scope

Supports one line or bar series with 2–8 points and zero-based linear scales. Practice is limited to the two original exercises. STL files need a printer-specific slicer before printing.

Physical printing, tactile-reader usability, NVDA, real-phone use and learning outcomes remain unverified. This prototype has no JAMB endorsement. See [validation and limitations](docs/validation.md) for recorded evidence.

[MIT licence](LICENSE) · [Tools, AI assistance and credits](submission/credits.md) · [Project write-up](submission/writeup.md)
