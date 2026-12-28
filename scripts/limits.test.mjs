// @vitest-environment node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Run the same limit checks in the application suite and the standalone docs job.
const { test } = process.env.VITEST ? await import("vitest") : await import("node:test");
const script = fileURLToPath(new URL("./check-bundle.mjs", import.meta.url));
const guide = readFileSync(new URL("../README.md", import.meta.url), "utf8");

for (const [asset, extension, limit] of [["JavaScript", "js", 230000], ["CSS", "css", 2048]]) {
  test(`Docs: Exactly ${limit} raw ${asset} bytes fit. One more byte exceeds the budget.`, () => {
    const row = guide.split("\n").find(line => line.startsWith(`| ${asset} |`));
    assert.ok(row, asset);
    assert.equal(Number(row.split("|")[3].replaceAll(",", "")), limit);
    const cwd = mkdtempSync(join(tmpdir(), "starter-size-"));
    try {
      mkdirSync(join(cwd, "dist"));
      writeFileSync(join(cwd, "dist/main.js"), "export {}");
      const check = size => {
        writeFileSync(join(cwd, "dist/main." + extension), "x".repeat(size));
        return spawnSync(process.execPath, [script], { cwd, encoding: "utf8" });
      };
      const fits = check(limit);
      assert.equal(fits.status, 0, fits.stderr);
      const over = check(limit + 1);
      assert.equal(over.status, 1);
      assert.ok(over.stderr.includes(`raw exceeds budget: ${limit + 1} > ${limit} bytes`));
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
}
