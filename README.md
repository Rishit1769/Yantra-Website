# YANTRA Website

The website for YANTRA (यंत्र), a model-agnostic agent harness. It is a static
site: no server code, API, database, analytics or runtime credentials.

**Stack:** Next.js 16 App Router with static export, React 19, TypeScript,
Three.js, GSAP and Playwright.

## Local development

Use Node.js 24 and pnpm 12.23.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Production build

```sh
SITE_URL=https://your-domain.example pnpm build
pnpm start
```

`pnpm build` writes the site to `out/`. `pnpm start` serves it locally on port
3181 (set `PORT` to change it) and is meant for checking a build.

`SITE_URL` is the only environment variable. See `.env.example`. Without it the
build has no canonical links, an empty sitemap and no social preview image.

## Testing

```sh
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
```

`pnpm test` builds the export and tests it. Set `YANTRA_SCREENSHOTS` to a
directory to keep screenshots, or `YANTRA_TEST_URL` to test a running server.

## Deployment

Upload `out/` to any static host that serves HTTPS and:

- serves `index.html` for directory paths, and `404.html` for unknown ones;
- caches `/_next/static/` for a year as immutable and revalidates everything else;
- compresses text responses;
- sends `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin` and a
  `Content-Security-Policy`. Next.js and the opening use inline scripts, so a
  policy needs `'unsafe-inline'` or per-build hashes in `script-src`, and
  `frame-ancestors 'none'` is safe to add.

To roll back, redeploy the previous build.

## Maintenance

- Check product claims, commands and links against the
  [core repository](https://github.com/Rishit1769/Yantra) before each release.
  Record the result in [product verification](docs/PRODUCT-VERIFICATION.md).
- Run `pnpm audit`.
- Publish commands through `CodeBlock` or `InlineCommand`, and the brand through
  `components/brand/brand.tsx`.

See [architecture](docs/ARCHITECTURE.md), [motion](docs/MOTION.md),
[decisions](docs/DECISIONS.md) and [history](docs/history/).

## Visual capture and profiling

With `pnpm start` running, in a second terminal:

```sh
YANTRA_RECORD=1 node scripts/capture.mjs <output-directory>
```

The isolated scenes are a development-only route. With `pnpm dev --port 3181`
running:

```sh
YANTRA_RECORD=1 node scripts/capture-scenes.mjs <output-directory>
```

On a Mac, `YANTRA_GPU=metal` selects the hardware renderer.
