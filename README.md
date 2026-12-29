# React counter with Vite and TypeScript

Use Node.js 24.15 or later on the 24.x line, or Node.js 26, with pnpm 10. From the project root, run

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm dev
```

Open the local URL Vite prints. The counter starts at **Count: 0**. Press Tab to focus the button, then Enter or Space to add one. Refresh the page to reset it. Stop the server with Ctrl+C.

If installation reports an unsupported Node.js engine, check `node --version` in the same terminal. The test environment uses jsdom, which requires a recent Node.js patch release.

## Make a change

Edit [App.tsx](src/App.tsx) to change the counter and [App.css](src/App.css) to adjust the light and dark themes. The button respects reduced motion. Keep a visible focus ring when changing the accent color.

Run `pnpm test` to check the counter with Vitest and Testing Library. Run `pnpm build` to type-check the project and write a production build to `dist/`. Use `pnpm preview` to serve that build locally.

### Check button presses in Chromium

After installing the starter, run these commands from the project root.
The first two install the separate browser test tools and headless Chromium.

```sh
pnpm --dir tests/browser install --frozen-lockfile
pnpm --dir tests/browser exec playwright-core install chromium --only-shell
pnpm build
pnpm --dir tests/browser test
```

The check starts and stops a local preview. Tab should focus the button, and Enter and Space should each add one. Holding a click one pixel inside either side and releasing without moving should also add one. After style changes, rerun the last two commands.

## Production bundle size

Run `pnpm install --frozen-lockfile` once. Both `pnpm build` and
`pnpm check:bundle` rebuild the starter and run two checks. To inspect an
existing build, use Node 24 or later and run both commands from this folder.

```sh
node scripts/check-bundle.mjs
node --experimental-vm-modules bench/frontend.mjs
```

The first check measures JavaScript and CSS separately.
The check totals all `.js`, `.mjs`, and `.css` files in `dist/`, including lazy
chunks. It excludes source maps, HTML, and other assets. Each file is compressed
separately with Node's default gzip settings to estimate response body sizes.

| Asset | Raw bytes | Raw limit | Gzip bytes | Gzip limit |
| --- | ---: | ---: | ---: | ---: |
| JavaScript | 218,887 | 230,000 | 67,630 | 71,500 |
| CSS | 1,657 | 2,048 | 704 | 1,024 |

These measurements use the locked dependencies and Node 26.5.0. Both checks
require at least one JavaScript file with non-whitespace content.

The [frontend budget](bench/frontend.md) combines JavaScript, CSS, HTML and
WebAssembly. It allows 238,592 raw bytes, 74,240 gzip bytes and 53 ms of CPU
time for JavaScript compilation.

For intentional growth, review the per-file changes. Update the affected
limits and measurements in [the asset check](scripts/check-bundle.mjs) and
the table above, or in [the frontend check](bench/frontend.mjs) and its
guide. Rerun `pnpm check:bundle` and `pnpm test`.

## Tested behavior

<!-- smithers:examples -->
- Exactly 230000 raw JavaScript bytes fit. One more byte exceeds the budget. [Test](https://github.com/smithersai/template-vite-react/blob/main/scripts/limits.test.mjs#L15)
- Exactly 2048 raw CSS bytes fit. One more byte exceeds the budget. [Test](https://github.com/smithersai/template-vite-react/blob/main/scripts/limits.test.mjs#L15)
<!-- tests 5d547b16d0455199955d003ace68d82e115805ef88c3bda5a3c239e8860dc3d7 -->
<!-- /smithers:examples -->

[Refresh these examples](https://github.com/smithersai/action/blob/40d0826e9f0fab38e189aa64ab8fa6a25af23303/docs/README.md) after changing the tests.
