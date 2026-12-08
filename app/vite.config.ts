import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { searchForWorkspaceRoot } from "vite";
import { defineConfig } from "vitest/config";

const designAssets = fileURLToPath(new URL("../design-system/assets", import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@design": designAssets } },
  build: { manifest: true },
  server: {
    // Only design-system/assets leaves app/, so --host can't serve docs/ or .claude/.
    fs: { allow: [searchForWorkspaceRoot(process.cwd()), designAssets] },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
