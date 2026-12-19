# GraphSense design specification

## Direction

The owner's homepage addition introduces a public entry at `/`, with the learning workspace directly accessible at `/explore`. Use the existing paper, ink, teal, DM Sans and Georgia palette. The homepage has an editorial hero, the original tank chart and its actual generated model, a three-step explanation and direct workspace links. Keep it server-rendered, keyboard accessible, responsive and free of autoplay or initial heavy preview dependencies. The model card uses a render of the exported STL, with interactive rotation on explicit activation. The owner’s graph-first refinement makes `/explore` an entry screen with photo upload and manual entry first, followed by examples in a disclosure. The sample-first workspace rules below apply after an example is explicitly selected, including direct links such as `/explore?example=tank`.

Treat the screen like a maths workbook with an audio player. Warm paper, dark ink, one deep teal accent, an editorial heading and generous space for the graph. Open on a usable exercise. The first memorable moment is hearing the line rise while a matching marker moves across it.

Borrow point navigation and speed controls from [Desmos Audio Trace](https://help.desmos.com/hc/en-us/articles/37064105800333-Audio-Trace) and the choice of sound or tactile output from [Highcharts](https://www.highcharts.com/accessibility/). Keep the active graph and selected point when switching modes. Use original layouts, icons and examples.

### First visit at normal text size

1. A slim header holds a small original mark of five vertical strokes matching the tank sample, the GraphSense wordmark and a **Change graph** button. The mark is decorative. The button opens a native dialog with Examples, Enter values and Upload photo. Show only implemented choices.
2. The main heading is **Water in a tank**. Above it, a quiet line reads **Example 01 · Line graph**. Place **View data** alongside the heading or on the next line. It reveals the actual accessible table and Edit values action. No introductory page.
3. Show **Listen**, **Tactile** and **Practice** as plain text controls with a bold underlined current item. Use native buttons with aria-pressed and one labelled content region. Keep focus on the selected control and stop playback on change. Introduce each mode only when functional.
4. One white figure contains **Water (litres)** above the plot and **Time (minutes)** below. Use a 3 px teal line, faint horizontal guides, darker axes, outlined point circles and a solid selected point with a contrasting outer ring. No decorative area fill or smoothed curves. Bar charts retain an outlined baseline marker for zero. Every chart has an adjacent text equivalent.
5. Attach a deep teal player directly below the figure. In reading order show **Play graph**, previous and next, **Point 1 of 5**, **0 minutes · 2 litres**, then speed and speech controls. The large white play button has a teal icon and text. Give every icon button a visible or accessible name. Show Pause, Resume and Stop when relevant. Keep the main controls in place as their labels change.
6. During playback, a vertical guide and ring follow the scheduled sound. Update the numeric readout at actual points. Keep the last point selected on completion. On manual steps, announce the position and value once. Do not flood a live region on animation frames. Space plays or pauses within the player, arrows step, Enter activates the focused control. Never capture keys in inputs or replace native button behaviour.

### Visual tokens

| Role | Decision |
|---|---|
| Paper / figure / ink | #F7F7F2 / #FFFFFF / #142822 |
| Supporting text / accent | #495F58 / #006653 on light surfaces |
| Player / player text | #073F36 / #FFFFFF |
| Dividers / essential boundaries | #D7E0DA for decoration, #60766F for controls and axes |
| Focus | 3 px solid #006653 on light, white on dark, 3 px offset. Use a two-tone outline across mixed surfaces. |
| Errors | #962D25 with an icon, field name and correction text |
| Type | Georgia, serif for exercise headings. Locally bundled DM Sans Latin variable with Segoe UI, sans-serif fallback for everything else. Keep the font licence. Use tabular numbers. |
| Size | Heading 2–3 rem, body and controls 1 rem, supporting labels at least 0.875 rem. Line height 1.5 for text, 1.12 for headings. Respect browser font settings. |
| Spacing | 4, 8, 12, 16, 24, 32, 48 px. Group related actions closely. 8 px button corners, 12 px figure corners, 1 px borders. |

Avoid promotional copy, sparkle icons, gradients, floating panels, decorative motion, fake waveform data and repeated cards. Say **Check the values** and **We couldn't read the vertical scale. Enter the step size.** Use familiar maths terms and sentence case. Avoid assistant chat or a progress percentage without real progress data.

## Responsive rules

Use normal document flow, logical properties, min-width zero on flexible children and content-driven wrapping. Centre one workspace up to 1080 CSS px wide. Use viewport width for broad layout and available component width for the player. Avoid fixed page heights, fixed bottom bars and overflow hiding on the page. Respect safe areas.

| Width in CSS px | Arrangement |
|---|---|
| 960 and up | 32 px or wider side gutters. Header about 64 px tall. Title and data action share a row. Player fits a single row if space allows. In review only, place photo and form side by side. |
| 600–959 | 24 px gutters. Use two player rows when necessary. Stack photo above form if fields would become cramped. |
| 320–599 | 16 px gutters, 12 at 320. Keep header compact. Wrap heading and actions. Plot spans available width. Transport and current value first, then speed and speech. Move secondary options into a labelled disclosure if needed. Keep all three modes reachable without a horizontal carousel. |

At 360 × 640, 390 × 844, 1280 × 720 and 1366 × 768, the default tank heading, axes, plot, play and previous/next controls and exact readout should fit the first screen at 100% zoom. Size the plotting area from remaining space, initially around 180–230 px on short phones and 260–360 px on laptops. Compact empty space before shrinking the graph. Preserve readable labels and at least 44 × 44 CSS px action targets. At large text sizes, landscape, or with the on-screen keyboard, allow vertical scrolling. Never clip controls to fit.

- Render the plot with responsive SVG. Recompute scales on container resize. Keep type legible, strokes unscaled and endpoint markers inside the padded view. Snap taps to the nearest x position. Offer buttons for every pointer action. Do not disable pinch zoom.
- Measure tick labels. Thin intermediate numeric ticks only if necessary, preserving endpoints and reporting the full scale in text. Use numbered category keys plus a visible wrapping legend for long labels. Keep all eight values available in the table.
- On narrow screens, use labelled row groups for editing. Wrap long text, preserve units, scroll focused fields into view and return focus to the trigger when dialogs close. Never duplicate focusable desktop and mobile controls.

## Other states

| State | User experience |
|---|---|
| Photo review | Static image, editable rows, warnings beside fields and an error summary linking to each issue. Keep Cancel available while reading. Preserve draft on failure. Offer Retake and Enter values. |
| Tactile | Lead with the 3D printable graph and STL download. Explain slicing and physical orientation. Open the 3D preview automatically after generation and keep STL download and the coordinate key usable without WebGL. Place the craft outline in an optional disclosure. Show the current board step in large type with repeat and step controls. |
| Practice | Keep the same player and graph. Place the question and answer form in reading order. No coaching or answer hints before submission. Announce feedback once. |
| Reduced motion and forced colours | Disable transitions and continuous guide motion when reduced motion is requested. Step the ring discretely. Preserve text, outlines, selected shape and system focus colours in forced colours. |

Use [WCAG reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and test the full matrix in [verification](verification.md). A single attractive desktop screenshot cannot establish completion.
