import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

async function generateHomeModel() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1000, height: 900 },
    });
    await page.route("**/api/extract", (route) => route.abort());
    await page.goto(
      process.env.MODEL_PREVIEW_URL ||
        "http://127.0.0.1:3199/explore?example=tank",
    );
    await page.getByRole("button", { name: "Tactile", exact: true }).click();
    await page
      .getByRole("button", { name: "Generate STL", exact: true })
      .click();
    const downloadLink = page.getByText("Download STL", { exact: true });
    await downloadLink.waitFor({ timeout: 60000 });
    mkdirSync("public/examples", { recursive: true });
    const downloading = page.waitForEvent("download");
    await downloadLink.click();
    await (await downloading).saveAs("public/examples/tank.stl");
    const canvas = page.getByRole("img", {
      name: "Interactive raised graph model",
    });
    await canvas.waitFor();
    await page.locator(".model-preview").evaluate((element) => {
      element.style.width = "360px";
    });
    await page.waitForFunction(
      () =>
        document.querySelector(".model-preview canvas")?.getBoundingClientRect()
          .width === 360,
    );
    const bounds = await canvas.boundingBox();
    await page.screenshot({
      path: "public/examples/tank-preview.png",
      clip: {
        x: Math.floor(bounds.x),
        y: Math.floor(bounds.y),
        width: 360,
        height: 280,
      },
    });
    console.log(
      "Saved the generated tank STL and its 360 × 280 WebGL render. No model-service request was made.",
    );
  } finally {
    await browser.close();
  }
}

generateHomeModel().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
