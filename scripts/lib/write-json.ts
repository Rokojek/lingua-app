import { writeFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";

export async function writeJson(file: string, data: unknown) {
  const config = await resolveConfig(file);
  writeFileSync(file, await format(JSON.stringify(data), { ...config, parser: "json" }));
}
