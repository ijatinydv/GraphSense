# Original reference cases

Create fixtures as part of P01. Store chart values in JSON. Create original images in P03 independently of the extractor. Keep genuine student uploads out of Git.

| ID | Input and ground truth | Expected behaviour |
|---|---|---|
| tank | Full JSON in docs/architecture.md | Rise, hold, rise, fall. At minute 3 hear 8 litres. |
| books | Books borrowed by day, Mon 4, Tue 0, Wed 6, Thu 2. Y range 0–8 step 2 | Four slots. Tuesday remains present and zero. |
| flat | X 0,1,2 and Y 4,4,4. X range 0–2 step 1, Y range 0–8 step 2 | Constant tone without division by zero. |
| uneven | X 0,1,4 and Y 2,3,6. Same axes as tank | Unequal x spacing. Off-grid 3 litres blocks exact board placement. |
| invalid | Duplicate x, reversed point order, missing label, NaN, y outside range or zero step, each separately | Specific actionable validation error. |
| blurred | Unreadable tick value on a cropped example | Review required. No silent inferred confirmation. |
| unsupported | Two lines, pie chart or unrelated image | Explain supported scope and offer manual entry. |

Expected values are independent test oracles. Never send them to the vision model or hardcode a response for filenames.
