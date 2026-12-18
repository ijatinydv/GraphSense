import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/diagnostics/tank.live.ts"],
    retry: 0,
    reporters: ["verbose"],
  },
});
