# template-vite-react

Minimal React application scaffolded with Vite, TypeScript, Vitest, and Testing Library. Includes a working component test out of the box.

```sh
pnpm install
pnpm dev
pnpm test
```

## Production bundle size

Run `pnpm install --frozen-lockfile` and `pnpm check:bundle` to rebuild and check the
starter. Use `node scripts/check-bundle.mjs` to inspect an existing build.
The check totals all `.js`, `.mjs`, and `.css` files in `dist/`, including lazy
chunks. It excludes source maps, HTML, and other assets. Each file is compressed
separately with Node's default gzip settings to estimate response body sizes.

| Asset | Raw bytes | Raw limit | Gzip bytes | Gzip limit |
| --- | ---: | ---: | ---: | ---: |
| JavaScript | 218,832 | 230,000 | 67,648 | 71,500 |
| CSS | 1,418 | 2,048 | 640 | 1,024 |

These measurements use the locked dependencies and Node 24.22.3. The check
fails for a missing build, missing JavaScript, or any exceeded limit.
For intentional growth, review the per-file changes, adjust `budgets` in
[scripts/check-bundle.mjs](scripts/check-bundle.mjs), update the table, and
rerun `pnpm check:bundle` and `pnpm test`. The regular `pnpm build` stays
independent of the starter limits.
