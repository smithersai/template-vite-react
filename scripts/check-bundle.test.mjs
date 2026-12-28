// @vitest-environment node
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { afterEach, beforeEach, expect, test } from "vitest";

const script = fileURLToPath(new URL("./check-bundle.mjs", import.meta.url));
let cwd;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "vite-bundle-"));
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

function check() {
  return spawnSync(process.execPath, [script], { cwd, encoding: "utf8" });
}

test("fails when dist is missing", () => {
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("Missing dist. Run pnpm build first.");
});

test("fails when dist contains only a source map", () => {
  mkdirSync(join(cwd, "dist"));
  writeFileSync(join(cwd, "dist/main.js.map"), "{}");
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("No JavaScript found in dist. Run pnpm build first.");
});

test("sums each chunk's own gzip size and skips source maps", () => {
  const dir = join(cwd, "dist/assets");
  mkdirSync(dir, { recursive: true });
  const app = Buffer.from("console.log('✓')");
  const chunk = Buffer.from("export {}");
  writeFileSync(join(cwd, "dist/main.js"), app);
  writeFileSync(join(dir, "lazy.mjs"), chunk);
  writeFileSync(join(dir, "main.js.map"), "x".repeat(250000));
  writeFileSync(join(dir, "main.css"), "body{}");
  const result = check();
  expect(result.status).toBe(0);
  const gzip = gzipSync(app).length + gzipSync(chunk).length;
  expect(result.stdout).toContain(`JS: ${app.length + chunk.length} raw, ${gzip} gzip`);
  expect(result.stdout).toContain("CSS: 6 raw");
});

test("fails when chunks exceed the aggregate budget even if each fits", () => {
  const dir = join(cwd, "dist");
  mkdirSync(dir);
  writeFileSync(join(dir, "main.js"), "a".repeat(120000));
  writeFileSync(join(dir, "lazy.js"), "b".repeat(120000));
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("JS raw");
});

test("enforces the gzip limit independently of raw size", () => {
  const dir = join(cwd, "dist");
  mkdirSync(dir);
  writeFileSync(join(dir, "main.js"), "export {}");
  const css = Array.from({ length: 900 }, (_, i) => i.toString(36).padStart(2, "0")).join("");
  writeFileSync(join(dir, "main.css"), css);
  const result = check();
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("CSS gzip");
  expect(result.stderr).not.toContain("CSS raw");
});
