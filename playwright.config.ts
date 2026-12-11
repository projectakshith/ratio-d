import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:9016";
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL,
    serviceWorkers: "block",
    trace: "retain-on-failure",
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", testIgnore: "**/academic-viewports.spec.ts", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "bun --bun next dev --turbopack --hostname 127.0.0.1 --port 9016",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
