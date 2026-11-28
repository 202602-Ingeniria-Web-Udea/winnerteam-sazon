import { defineConfig, devices } from "@playwright/test";
import { config } from "dotenv";

// Credenciales demo y DATABASE_URL (para limpiar usuarios de prueba) desde .env.local.
config({ path: [".env.local", ".env"], quiet: true });

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e/specs",
  // Queda registrado en results.json para el reporte de evidencias.
  metadata: { baseURL },
  outputDir: "./e2e/test-results",
  // Las pruebas comparten base de datos y el límite de peticiones de Groq: se ejecutan en serie.
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 120_000,
  expect: { timeout: 45_000 },
  reporter: [
    ["list"],
    ["html", { outputFolder: "e2e/report", open: "never" }],
    ["json", { outputFile: "e2e/results/results.json" }],
  ],
  use: {
    baseURL,
    locale: "es-CO",
    timezoneId: "America/Bogota",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  globalTeardown: "./e2e/support/global-teardown.ts",
  projects: [
    {
      name: "desktop-chrome",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
      testIgnore: /responsive\.spec\.ts/,
    },
    { name: "mobile-pixel7", use: { ...devices["Pixel 7"] }, testMatch: /responsive\.spec\.ts/ },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "npm run dev", url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
