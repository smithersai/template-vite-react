import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

// Aggregate limits in bytes for the production starter. See README for the baseline.
const budgets = {
  JS: { raw: 230000, gzip: 71500 },
  CSS: { raw: 2048, gzip: 1024 },
};

// lstat inspects the root itself without following links, so dangling links are caught too.
const root = lstatSync("dist", { throwIfNoEntry: false });
if (root?.isSymbolicLink()) {
  console.error("Cannot measure linked build output: dist");
  process.exit(1);
}

if (!root) {
  console.error("Missing dist. Run pnpm build first.");
  process.exit(1);
}

if (!root.isDirectory()) {
  console.error("Expected a directory: dist");
  process.exit(1);
}

const entries = readdirSync("dist", { recursive: true, withFileTypes: true });
for (const entry of entries) {
  if (entry.isSymbolicLink()) {
    console.error(`Cannot measure linked build output: ${join(entry.parentPath, entry.name)}`);
    process.exit(1);
  }
}

const files = entries
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .sort();

for (const [kind, limit] of Object.entries(budgets)) {
  const pattern = kind === "JS" ? /\.m?js$/i : /\.css$/i;
  const assets = files.filter((file) => pattern.test(file));
  let hasJavaScript = false;
  const total = { raw: 0, gzip: 0 };
  for (const file of assets) {
    const bytes = readFileSync(file);
    if (kind === "JS" && bytes.toString("utf8").trim()) hasJavaScript = true;
    const gzip = gzipSync(bytes).length;
    console.log(`${file}: ${bytes.length} raw, ${gzip} gzip bytes`);
    total.raw += bytes.length;
    total.gzip += gzip;
  }
  if (kind === "JS" && !hasJavaScript) {
    console.error("No JavaScript found in dist. Run pnpm build first.");
    process.exitCode = 1;
  }
  console.log(`${kind}: ${total.raw} raw, ${total.gzip} gzip bytes`);
  for (const metric of ["raw", "gzip"]) {
    if (total[metric] > limit[metric]) {
      console.error(`${kind} ${metric} exceeds budget: ${total[metric]} > ${limit[metric]} bytes`);
      process.exitCode = 1;
    }
  }
}
