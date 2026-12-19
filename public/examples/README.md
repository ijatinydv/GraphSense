# Generated tank model

`tank.stl` is an export of the original `fixtures/tank.json` through the application’s solid geometry and STL pipeline. `tank-preview.png` is a local WebGL render of that model. These are original product assets, not a photograph of a physical print.

The homepage initially displays the render. Selecting **Rotate sample model** loads the same STL in the shared interactive viewer. CAD generation and WebGL are not required for the initial page.

To regenerate, build the app and start a local production server on port 3199 with `NOVITA_API_KEY` empty, following [the performance server instructions](../../tests/README.md). Then run `npm run generate:home-model`. `MODEL_PREVIEW_URL` can override the local tank URL. The generator blocks extraction requests and makes no model-provider call.

The unit check in `tests/unit/homeModel.test.ts` compares the committed STL byte for byte with a fresh tank export, so changed fixtures or geometry require regeneration. Physical printing and tactile-reader use remain unverified.
