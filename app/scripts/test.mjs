import fs from "node:fs";

// The harness can start in "c:\..." while shells say "C:\...". Vitest then loads React
// from two paths and fails with "Invalid hook call" (learnings: #vitest #windows).
process.chdir(fs.realpathSync.native(process.cwd()));

const { startVitest } = await import("vitest/node");
const vitest = await startVitest("test", process.argv.slice(2), { watch: false });
await vitest?.close();
