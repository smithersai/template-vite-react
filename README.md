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

## Production bundle size

Run `pnpm install --frozen-lockfile` and `pnpm check:bundle` to rebuild and check the
starter. Use `node scripts/check-bundle.mjs` to inspect an existing build.
The check totals all `.js`, `.mjs`, and `.css` files in `dist/`, including lazy
chunks. It excludes source maps, HTML, and other assets. Each file is compressed
separately with Node's default gzip settings to estimate response body sizes.

| Asset | Raw bytes | Raw limit | Gzip bytes | Gzip limit |
| --- | ---: | ---: | ---: | ---: |
| JavaScript | 218,887 | 230,000 | 67,665 | 71,500 |
| CSS | 1,542 | 2,048 | 682 | 1,024 |

These measurements use the locked dependencies and Node 26.5.0. The check
fails for a missing build, missing JavaScript, or any exceeded limit.
For intentional growth, review the per-file changes, adjust `budgets` in
[scripts/check-bundle.mjs](scripts/check-bundle.mjs), update the table, and
rerun `pnpm check:bundle` and `pnpm test`. The regular `pnpm build` stays
independent of the starter limits.

## Tested behavior

<!-- smithers:examples -->
- Exactly 230000 raw JavaScript bytes fit. One more byte exceeds the budget. [Test](https://github.com/smithersai/template-vite-react/blob/main/scripts/limits.test.mjs#L15)
- Exactly 2048 raw CSS bytes fit. One more byte exceeds the budget. [Test](https://github.com/smithersai/template-vite-react/blob/main/scripts/limits.test.mjs#L15)
<!-- tests 5d547b16d0455199955d003ace68d82e115805ef88c3bda5a3c239e8860dc3d7 -->
<!-- /smithers:examples -->

[Refresh these examples](https://github.com/smithersai/action/blob/40d0826e9f0fab38e189aa64ab8fa6a25af23303/docs/README.md) after changing the tests.
