import type { NextConfig } from "next";
const projectRoot = process.cwd();
const config: NextConfig = {
  turbopack: { root: projectRoot },
  outputFileTracingRoot: projectRoot,
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};
export default config;
