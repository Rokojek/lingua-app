import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("uses the same folder in the build, the offline files and the local server", () => {
  for (const file of [
    "next.config.ts",
    "scripts/finish-export.mts",
    "scripts/serve.mts",
  ]) {
    expect(readFileSync(file, "utf8")).toContain('"/lingua-app"');
  }
});
