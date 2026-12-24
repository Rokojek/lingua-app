import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { createGunzip } from "node:zlib";

/** Reads a file line by line, so even a 1 GB file never has to fit in memory. */
export function readLines(file: string) {
  const stream = createReadStream(file);
  return createInterface({
    input: file.endsWith(".gz") ? stream.pipe(createGunzip()) : stream,
    crlfDelay: Infinity,
  });
}
