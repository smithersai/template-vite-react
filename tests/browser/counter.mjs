import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { preview } from "vite";

const server = await preview({
  root: fileURLToPath(new URL("../../", import.meta.url)),
  preview: { host: "127.0.0.1", port: 0, strictPort: true },
});

try {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ reducedMotion: "no-preference" });
    await page.goto(server.resolvedUrls.local[0]);
    const button = page.getByRole("button");
    const count = () => button.locator("[aria-live]").innerText();
    assert.equal(await count(), "Count: 0");
    await page.keyboard.press("Tab");
    assert.ok(await button.evaluate((el) => el.matches(":focus-visible")));
    await page.keyboard.press("Enter");
    assert.equal(await count(), "Count: 1");
    await page.keyboard.press("Space");
    assert.equal(await count(), "Count: 2");
    assert.ok(await button.evaluate((el) => el.matches(":focus-visible")));

    // Start each click at rest and hold through the pressed-state transition.
    const counts = [];
    for (const side of ["left", "right"]) {
      await page.reload();
      assert.equal(await count(), "Count: 0");
      const { x, y, width, height } = await button.boundingBox();
      const edge = side === "left" ? x + 1 : x + width - 1;
      await page.mouse.click(edge, y + height / 2, { delay: 250 });
      counts.push(await count());
    }
    assert.deepEqual(counts, ["Count: 1", "Count: 1"], "left and right edges");
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
