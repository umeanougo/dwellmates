import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3187";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  timeout: 45000,
  expect: { timeout: 10000 },
  use: {
    actionTimeout: 10000,
    baseURL,
    channel: process.env.DWELL_CHROMIUM === "1" ? undefined : "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --port 3187",
    url: baseURL,
    env: {
      DWELL_TEST: "1",
      DWELLMATES_DEMO: "1",
      DWELL_BUILD_DIR: ".next-test",
      DWELL_RUN: String(Date.now()),
    },
    timeout: 90000,
  },
});
