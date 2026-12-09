import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

// PW_CHROMIUM points at any Chromium-based binary; else the Windows cache's Chromium 1248 when present (no download here).
// Otherwise Playwright's own Chromium (`npx playwright install chromium`, as on CI); PW_CHANNEL=msedge opts into Edge.
const cached = join(homedir(), "AppData", "Local", "ms-playwright", "chromium-1248", "chrome-win64", "chrome.exe");
const executablePath = process.env.PW_CHROMIUM ?? (existsSync(cached) ? cached : undefined);
const channel = executablePath ? undefined : process.env.PW_CHANNEL;

const sizes = {
  "390": { width: 390, height: 844 },
  "768": { width: 768, height: 1024 },
  "1024": { width: 1024, height: 768 },
  "1440": { width: 1440, height: 900 },
};
const project = (name: string, w: keyof typeof sizes, extra: object, testMatch?: RegExp, testIgnore?: RegExp) => ({
  name: `${name}-${w}`,
  testMatch,
  testIgnore,
  // Phones and tablets draw overlay scrollbars; desktop Chrome here would take 15px of a 390 viewport. Overlay scrollbars for 390 and 768 only (with scrollbar-gutter: stable a classic bar costs 15px even when hidden): 1024 and 1440 keep the classic bar a Windows desktop has.
  use: {
    ...devices["Desktop Chrome"],
    ...(channel ? { channel } : {}),
    launchOptions: { ...(executablePath ? { executablePath } : {}), args: w === "390" || w === "768" ? ["--enable-features=OverlayScrollbar"] : [] },
    viewport: sizes[w],
    hasTouch: false,
    isMobile: false,
    ...extra,
  },
});

export default defineConfig({
  testDir: "e2e",
  // The scroll specs read layout positions and hero progress under load; two workers keep the single preview server and the scene raster calm.
  workers: 2,
  reporter: "list",
  webServer: {
    // Build first so the preview never serves a stale dist/.
    command: "npm run build && npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
  use: { baseURL: "http://localhost:4173" },
  projects: [
    ...(["390", "768", "1024", "1440"] as const).map((w) => project("default", w, {}, undefined, /(reduced|no-js)\.spec/)),
    ...(["390", "1440"] as const).map((w) => project("reduced", w, { reducedMotion: "reduce" }, /reduced\.spec/)),
    ...(["390", "1440"] as const).map((w) => project("no-js", w, { javaScriptEnabled: false }, /no-js\.spec/)),
  ],
});
