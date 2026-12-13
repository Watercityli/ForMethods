import { defineConfig } from "@playwright/test";
import { basePath } from "./src/lib/base-path";
const testBaseURL = process.env.TEST_BASE_URL ?? `http://localhost:3005${basePath}`;
const testPort = new URL(testBaseURL).port || "3005";
export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  expect: { timeout: 12000 },
  workers: 1,
  use: {
    baseURL: testBaseURL,
    channel: "chrome",
    headless: true,
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `npm start -- --hostname 127.0.0.1 --port ${testPort}`,
    url: testBaseURL,
    reuseExistingServer: true,
  },
});
