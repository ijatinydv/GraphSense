import type { Page, TestInfo, CDPSession } from "@playwright/test";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { cpus } from "node:os";
import { execFileSync } from "node:child_process";

export async function instrument(page: Page) {
  await page.addInitScript(() => {
    const state = {
      lcp: 0,
      cls: 0,
      sessionShift: 0,
      sessionStart: 0,
      lastShift: 0,
      longTasks: [] as Array<{ start: number; duration: number }>,
      events: {} as Record<number, number>,
      frames: new Set<number>(),
      nodes: new Set<OscillatorNode>(),
      workers: new Set<Worker>(),
      buffers: new Set<WebGLBuffer>(),
      draws: 0,
    };
    Object.assign(window, { graphSenseMetrics: state });
    for (const type of [
      "largest-contentful-paint",
      "layout-shift",
      "longtask",
      "event",
    ]) {
      if (!PerformanceObserver.supportedEntryTypes.includes(type))
        throw Error("Missing performance entry type " + type);
    }
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) state.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<
        PerformanceEntry & { value: number; hadRecentInput: boolean }
      >) {
        if (entry.hadRecentInput) continue;
        if (
          state.lastShift === 0 ||
          entry.startTime - state.lastShift > 1000 ||
          entry.startTime - state.sessionStart > 5000
        ) {
          state.sessionShift = 0;
          state.sessionStart = entry.startTime;
        }
        state.sessionShift += entry.value;
        state.lastShift = entry.startTime;
        state.cls = Math.max(state.cls, state.sessionShift);
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        state.longTasks.push({
          start: entry.startTime,
          duration: entry.duration,
        });
    }).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<
        PerformanceEntry & { interactionId: number }
      >) {
        if (entry.interactionId)
          state.events[entry.interactionId] = Math.max(
            state.events[entry.interactionId] ?? 0,
            entry.duration,
          );
      }
    }).observe({
      type: "event",
      durationThreshold: 16,
      buffered: true,
    } as PerformanceObserverInit & { durationThreshold: number });
    const request = window.requestAnimationFrame.bind(window),
      cancel = window.cancelAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => {
      const id = request((time) => {
        state.frames.delete(id);
        callback(time);
      });
      state.frames.add(id);
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      state.frames.delete(id);
      cancel(id);
    };
    const start = OscillatorNode.prototype.start,
      disconnect = OscillatorNode.prototype.disconnect;
    OscillatorNode.prototype.start = function (time) {
      state.nodes.add(this);
      return start.call(this, time);
    };
    OscillatorNode.prototype.disconnect = function () {
      state.nodes.delete(this);
      return Reflect.apply(disconnect, this, []);
    };
    const NativeWorker = window.Worker;
    window.Worker = new Proxy(NativeWorker, {
      construct(Target, args) {
        const worker = Reflect.construct(Target, args) as Worker;
        state.workers.add(worker);
        const terminate = worker.terminate.bind(worker);
        worker.terminate = () => {
          state.workers.delete(worker);
          terminate();
        };
        return worker;
      },
    });
    for (const prototype of [
      WebGLRenderingContext.prototype,
      WebGL2RenderingContext.prototype,
    ]) {
      const create = prototype.createBuffer,
        remove = prototype.deleteBuffer,
        draw = prototype.drawElements;
      prototype.createBuffer = function () {
        const buffer = create.call(this);
        if (buffer) state.buffers.add(buffer);
        return buffer;
      };
      prototype.deleteBuffer = function (buffer) {
        if (buffer) state.buffers.delete(buffer);
        remove.call(this, buffer);
      };
      prototype.drawElements = function (...args) {
        state.draws++;
        draw.apply(this, args);
      };
    }
  });
}
export async function counts(page: Page) {
  return page.evaluate(() => {
    const state = Reflect.get(window, "graphSenseMetrics");
    return {
      frames: state.frames.size,
      nodes: state.nodes.size,
      workers: state.workers.size,
      buffers: state.buffers.size,
      draws: state.draws,
    };
  });
}
export function saveReport(name: string, value: unknown, testInfo: TestInfo) {
  mkdirSync("scratch/performance", { recursive: true });
  const body = JSON.stringify(value, null, 2);
  writeFileSync("scratch/performance/" + name + ".json", body + "\n");
  console.log(name, body);
  return testInfo.attach(name + ".json", {
    body,
    contentType: "application/json",
  });
}
export async function saveTrace(
  name: string,
  body: string,
  testInfo: TestInfo,
) {
  mkdirSync("scratch/performance", { recursive: true });
  const file = "scratch/performance/" + name + ".json";
  writeFileSync(file, body);
  await testInfo.attach(name, { path: file, contentType: "application/json" });
}
export function environment(browser: string) {
  return {
    date: new Date().toISOString(),
    cpu: cpus()[0].model,
    browser,
    node: process.version,
    commit: execFileSync("git", ["rev-parse", "HEAD"]).toString().trim(),
    build: readFileSync(".next/BUILD_ID", "utf8").trim(),
  };
}
export async function trace(client: CDPSession) {
  const events: unknown[] = [];
  client.on("Tracing.dataCollected", ({ value }) => events.push(...value));
  await client.send("Tracing.start", {
    categories: "devtools.timeline,blink.user_timing",
    transferMode: "ReportEvents",
  });
  return async () => {
    const complete = new Promise<void>((resolve) =>
      client.once("Tracing.tracingComplete", () => resolve()),
    );
    await client.send("Tracing.end");
    await complete;
    return JSON.stringify({ traceEvents: events });
  };
}
