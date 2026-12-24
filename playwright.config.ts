import { defineConfig, devices } from "@playwright/test";

// The finished app in the same folder as on GitHub Pages. Tests use "./" addresses.
const url = "http://localhost:3101/lingua-app/";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  use: {
    baseURL: url,
    channel: "chrome", // uses the installed Chrome
    serviceWorkers: "block", // only the offline test downloads the whole app
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npm run db:setup && npm run build && npm start",
    env: { DATABASE_URL: "file:./e2e.db" },
    url,
    timeout: 120_000,
  },
});
