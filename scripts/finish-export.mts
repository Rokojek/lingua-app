/**
 * Last step of "npm run build": repairs file names on Windows and writes out/sw.js,
 * which keeps the whole app on the phone.
 */
import { createHash } from "node:crypto";
import {
  globSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";

const OUT = "out";
const BASE = "/lingua-app"; // the same as basePath in next.config.ts

// On Windows Next.js saves "__next.a.b.txt" as "__next.a/b.txt", and then links open
// empty pages. On Linux there is nothing to repair.
const folders = globSync("**/__next.*", { cwd: OUT })
  .map((path) => `${OUT}/${path.replaceAll("\\", "/")}`)
  .filter((path) => statSync(path).isDirectory() && !/__next\..*\//.test(path));
for (const folder of folders) {
  for (const file of globSync("**/*.txt", { cwd: folder })) {
    renameSync(`${folder}/${file}`, `${folder}.${file.replaceAll(/[\\/]/g, ".")}`);
  }
  rmSync(folder, { recursive: true });
}

const files = globSync("**/*", { cwd: OUT })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => statSync(`${OUT}/${file}`).isFile())
  // Next.js uses .txt to change pages faster. Offline it loads the page itself instead.
  .filter((file) => !/\.txt$|^sw\.js$|^404|^_not-found/.test(file))
  .sort();

const hashes = Object.fromEntries(
  files.map((file) => [
    file,
    createHash("sha1")
      .update(readFileSync(`${OUT}/${file}`))
      .digest("hex")
      .slice(0, 10),
  ]),
);
const worker = readFileSync("scripts/service-worker.js", "utf8");
writeFileSync(
  `${OUT}/sw.js`,
  `const BASE = ${JSON.stringify(BASE)};\nconst FILES = ${JSON.stringify(hashes)};\n${worker}`,
);
const megabytes =
  files.reduce((sum, file) => sum + statSync(`${OUT}/${file}`).size, 0) / 1e6;
console.log(`Offline: ${files.length} files, ${megabytes.toFixed(1)} MB`);
