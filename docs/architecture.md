# Architecture and boundaries

## System overview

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

The current classroom workflow assumes a teacher or facilitator verifies the input and helps introduce the controls. Independent blind use remains unvalidated.

## Implementation

Use [design.md](design.md) for interaction and layout decisions and [performance.md](performance.md) for rendering, scheduling, resource ownership and production budgets. Keep the page shell server-rendered and use small client components for the interactive workspace.

One Next.js App Router application, TypeScript, npm, Zod for runtime validation, Web Audio and browser speech synthesis. Three.js renders the preview. Manifold constructs a single solid in a worker, and the independent binary STL serializer exports it without WebGL. Keep geometry independent of WebGL. Use a server route for one vision provider. This avoids a second service for the hackathon. Record any justified changes here.

## Source layout

| Path | Owns |
|---|---|
| src/app/page.tsx, explore/page.tsx, layout.tsx, globals.css | Page flow, navigation, responsive design |
| src/graph/ | Schema, normalization, review state, transformations |
| src/components/ | Accessible shared controls and graph review |
| src/audio/ | Pitch mapping, speech, playback lifecycle |
| src/app/api/extract/route.ts, src/server/ | Upload checks, provider boundary and normalized draft |
| src/tactile/ | Millimetre layout, geometry, SVG, board steps and export |
| src/practice/ | Practice questions, submission and feedback |
| tests/unit/, tests/e2e/ | Vitest and Playwright suites |
| fixtures/ | Versioned inputs and independent expected results |

## Contract v1

The following is a valid graph after review. Store review status separately so model output cannot self-approve.

~~~json
{
  "version": 1,
  "kind": "line",
  "title": "Water in a tank",
  "x": {"label":"Time","unit":"minutes","min":0,"max":4,"step":1},
  "y": {"label":"Water","unit":"litres","min":0,"max":8,"step":2},
  "points": [{"x":0,"y":2},{"x":1,"y":4},{"x":2,"y":4},{"x":3,"y":8},{"x":4,"y":6}]
}
~~~

For bars, set kind to `bar`, use `x: {"label":"Day","unit":""}` and points such as `{"x":"Mon","y":4}`. Category order is source order. Use the same numeric y structure. Require 2–8 points, unique categories, increasing numeric x, finite zero-based axes, positive tick steps dividing each range into 1–10 intervals and in-range values. Allow zero and flat series. Board instructions require points on tick intersections. Offer the tactile template when an off-grid value cannot be placed precisely. Do not round data silently.

## Data flow

The public homepage is server-rendered at `/`. Its primary link opens `/explore` with photo and manual-entry choices. Reviewed samples are explicit choices, directly addressable through `/explore?example=tank` (or books, flat, uneven). Invalid sample IDs return to the entry screen. Cancelling a new draft restores the entry screen when no graph has been confirmed. The homepage uses the original tank data and its exported STL. A generated render keeps first load light; selecting Rotate sample model loads the STL and the shared viewer, without running CAD or calling a provider. Workspace audio, review, practice and geometry are loaded on the exploration route. Navigation does not send a chart to the provider. Both routes have their own skip target and metadata.

- Input → draft with field warnings → validated and explicitly confirmed graph revision → pure derived views. A curated sample may be pre-reviewed. Manual edits immediately return to draft. Reject stale asynchronous responses by revision ID.
- POST /api/extract accepts one JPEG, PNG or WebP up to 4 MiB in multipart field `image`. Validate actual image decoding, dimensions and type. Cap decoded pixels at 12 million. Strip metadata before transmission. Never fetch arbitrary URLs. Inform the user before sending anything externally. Use server-only credentials, timeouts and no raw payload logging or persistence.
- Return JSON `{draft, warnings}` with nullable uncertain fields and field-specific messages. Validate at the boundary. Distinguish invalid input, unsupported chart, unavailable service and timeout. Retain manual entry and sample choices. Treat text in photos as untrusted data.
- Map higher y to higher pitch with a shared fixed axis range. Compute normalized position as (value − min) / (max − min). For pitch use 220 × 2 raised to that fraction in Hz. Use discrete tones for bars and linear pitch transitions between line points proportional to x distance. Exact speech always uses original values.
- Physical layout uses x left to right, y bottom to top. Invert y once for SVG screen coordinates. Place categories at equal slot centres. A bar's length shows quantity. Raised relief height is independent of quantity. Mesh, SVG, text key and board steps derive from the same revision.
