// Today's News in One Image — entry program.
//
// Copies the pre-rendered newspaper front page (entry.png, sitting beside
// this file) into the make.fun output directory as entry.png.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outputDir, "entry.png");

if (!existsSync(source)) {
  console.error(`error: source image not found: ${source}`);
  process.exit(1);
}

// Fail loudly if the bundled image is not really a PNG (e.g. truncated or
// corrupted in transit): check the 8-byte PNG signature before copying.
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const head = readFileSync(source).subarray(0, PNG_SIGNATURE.length);
const looksLikePng =
  head.length === PNG_SIGNATURE.length &&
  PNG_SIGNATURE.every((byte, i) => head[i] === byte);
if (!looksLikePng) {
  console.error(
    `error: source image is not a valid PNG (bad signature): ${source}`,
  );
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, target);
console.log(`wrote ${target}`);
