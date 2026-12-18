import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3197";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 2,
  use: { baseURL },
  webServer: {
    env: { NOVITA_API_KEY: "" },
    command:
      "npm run " +
      (process.env.PRODUCTION ? "start" : "dev") +
      " -- -H 127.0.0.1 -p 3197",
    url: baseURL,
    timeout: 120000,
  },
});
