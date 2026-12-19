import { test, expect } from "@playwright/test";
test("keyboard controls pause, resume, step, repeat and stop", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Play graph")).toBeEnabled();
  await button("Play graph").press("Enter", { timeout: 4000 });
  await expect(page.locator("output")).toContainText("4 litres");
  await button("Pause").press("Space");
  await expect(button("Resume")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button("Pause")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("output")).toContainText("Point 3");
  await button("Repeat").press("Enter");
  await button("Stop").press("Enter");
  await expect(button("Play graph")).toBeVisible();
});
test("twenty play and stop cycles release nodes and cancel the guide", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start;
    const disconnect = OscillatorNode.prototype.disconnect;
    const active = new Set<OscillatorNode>();
    Object.assign(window, { active });
    OscillatorNode.prototype.start = function (time) {
      active.add(this);
      start.call(this, time);
    };
    OscillatorNode.prototype.disconnect = function () {
      active.delete(this);
      Reflect.apply(disconnect, this, []);
    };
  });
  await page.goto("/explore?example=tank");
  for (let cycle = 0; cycle < 20; cycle++) {
    await page.getByText("Play graph").click();
    await expect
      .poll(() => page.evaluate(() => Reflect.get(window, "active").size))
      .toBe(1);
    await page.getByText("Stop", { exact: true }).click();
    expect(await page.evaluate(() => Reflect.get(window, "active").size)).toBe(
      0,
    );
    await expect(page.locator("[data-guide]")).toHaveCount(0);
  }
});
test("no speech, reduced motion and all examples", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "speechSynthesis", { value: undefined }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/explore?example=tank");
  await page.getByText("Options", { exact: true }).click();
  await expect(page.getByRole("button", { name: /Speech/ })).toBeDisabled();
  for (const [name, last] of [
    ["Water in a tank", "6 litres"],
    ["Books borrowed by day", "Thu"],
    ["Steady water level", "2 minutes"],
    ["Uneven readings", "4 minutes"],
  ]) {
    await page.getByText("Change graph", { exact: true }).first().click();
    await page.getByRole("dialog").getByText(name).click();
    await page.getByText("Options", { exact: true }).click();
    await page.getByLabel("Speed").selectOption("2");
    await page.getByText("Play graph").click();
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
    await expect(page.getByText("Play graph")).toBeVisible();
    await expect(page.locator("output")).toContainText(last);
  }
});
test("rendered Web Audio follows the tank and guide", async ({ page }) => {
  await page.addInitScript(() => {
    const connect = GainNode.prototype.connect;
    Object.defineProperty(GainNode.prototype, "connect", {
      value: function (destination: AudioNode) {
        const analyser = this.context.createAnalyser();
        analyser.fftSize = 8192;
        analyser.smoothingTimeConstant = 0;
        Reflect.apply(connect, this, [analyser]);
        Object.assign(window, { analyser });
        return Reflect.apply(connect, this, [destination]);
      },
    });
  });
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Play graph" }).click();
  const frequencies = await page.evaluate(async () => {
    const analyser: AnalyserNode = Reflect.get(window, "analyser");
    const spectrum = new Float32Array(analyser.frequencyBinCount);
    const readings: number[] = [];
    for (const time of [0.24, 1.25, 2.22, 3.22, 4.23]) {
      while (analyser.context.currentTime < time)
        await new Promise(requestAnimationFrame);
      analyser.getFloatFrequencyData(spectrum);
      readings.push(
        (spectrum.indexOf(Math.max(...spectrum)) *
          analyser.context.sampleRate) /
          analyser.fftSize,
      );
      if (!document.querySelector("[data-guide]")?.getAttribute("transform"))
        throw Error("Missing guide");
    }
    return readings;
  });
  for (const [index, frequency] of [270, 311, 325, 430, 370].entries())
    expect(Math.abs(frequencies[index] - frequency)).toBeLessThan(20);
});
test("manual speech cancels on stop and edit", async ({ page }) => {
  await page.addInitScript(() => {
    const messages: string[] = [];
    Object.assign(window, { messages });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speak: (request: SpeechSynthesisUtterance) =>
          messages.push(request.text),
        cancel: () => messages.push("cancel"),
      },
    });
  });
  await page.goto("/explore?example=tank");
  await page.getByText("Options", { exact: true }).click();
  await page.getByRole("button", { name: "Speech off" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Stop" }).click();
  await page.getByRole("button", { name: "Repeat" }).click();
  await page.getByText("View data").click();
  await page.getByText("Edit values").click();
  const value = "Point 2 of 5. 1 minute, 4 litres";
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, "messages")))
    .toEqual([value, "cancel", value, "cancel"]);
});
test("rapid transport input and page exit stop the guide", async ({ page }) => {
  await page.goto("/explore?example=tank");
  const play = page.locator(".play");
  await play.click();
  for (let i = 0; i < 4; i++) await play.press("Space");
  await expect(page.locator("[data-guide]")).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
  await expect(page.locator("[data-guide]")).toHaveCount(0);
  await expect(play).toHaveAccessibleName("Play graph");
});
test("play waits for initialization while data stays readable", async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/explore?example=tank");
  await expect(page.locator(".play")).toBeDisabled({ timeout: 1000 });
  await page.getByText("View data").click();
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await page.close();
});
test("a delayed suspend event during resume is not an interruption", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const resume = AudioContext.prototype.resume;
    let calls = 0;
    AudioContext.prototype.resume = async function () {
      if (++calls === 2) {
        await this.suspend();
        this.dispatchEvent(new Event("statechange"));
      }
      return resume.call(this);
    };
  });
  await page.goto("/explore?example=tank");
  const transport = page.locator(".play");
  await transport.click();
  await transport.click();
  await expect(transport).toHaveAccessibleName("Resume");
  await transport.click();
  await expect(page.locator("output")).toContainText("4 litres");
  await expect(page.locator("main [role=alert]")).toHaveCount(0);
});
