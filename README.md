# यंत्र · YANTRA Website

The website for [YANTRA](https://github.com/Rishit1769/Yantra), a
model-agnostic agent harness. यंत्र is the visual brand; YANTRA is the name
used in commands, code and URLs.

![The homepage: "Intelligence in Motion" beside a dark, red-lit sculpture](docs/homepage.jpg)

This repository holds the website only. The harness itself lives in the
[core repository](https://github.com/Rishit1769/Yantra).

## What's in the site

| Route | Content |
| --- | --- |
| `/` | Overview, model gateway, agent runtime, integrations, controls and setup |
| `/product/` | Execution lifecycle, adapter selection and security limits |
| `/developers/` | Source quickstart, adapter registration and Python SDK |
| `/documentation/` | Installation, configuration, providers, integrations and troubleshooting |

- A first-visit opening in which the page appears through the letter य.
- Three.js scenes for the hero, model gateway and runtime assembly, with still
  images where WebGL is unavailable.
- Commands and code with copy buttons.
- Reduced-motion support.

It is a static site: no server code, API, database, analytics or runtime
credentials.

## Stack

Next.js 16 (App Router, static export), React 19, TypeScript, Three.js with
React Three Fiber, GSAP and Playwright.

## Getting started

You need Node.js 24 or newer and pnpm 12.23.0.

```sh
git clone https://github.com/Rishit1769/Yantra-Website.git
cd Yantra-Website
pnpm install --frozen-lockfile
pnpm dev
```

The development server runs at <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Export the site to `out/` |
| `pnpm start` | Serve `out/` locally on port 3181 (`PORT` changes it) |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Check types |
| `pnpm test` | Build, then run the browser tests against the build |

Before the first test run, install the browser:

```sh
pnpm exec playwright install chromium
```

Set `YANTRA_SCREENSHOTS` to a directory to keep screenshots from a test run, or
`YANTRA_TEST_URL` to test a server that is already running.

## Project layout

```text
app/          Routes, metadata, icons and design tokens (globals.css)
components/   Page components
  brand/      The यंत्र wordmark and य symbol
  opening/    The first-visit opening
  scenes/     Three.js scenes
public/       Fonts, images and brand files
scripts/      Static server and capture tools
tests/        Playwright tests
docs/         Architecture, motion, decisions and verification notes
```

## Configuration

`SITE_URL` is the only setting: the live address, without a trailing slash, read
at build time. It adds canonical links, the sitemap and the social preview
image. See [`.env.example`](.env.example).

## Deployment

```sh
SITE_URL=https://your-domain.example pnpm build
```

Upload `out/` to a static host that serves HTTPS and:

- serves `index.html` for directory paths, and `404.html` for unknown ones;
- caches `/_next/static/` for a year as immutable and revalidates everything else;
- compresses text responses;
- sends `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin` and a
  `Content-Security-Policy`. Next.js and the opening use inline scripts, so the
  policy needs `'unsafe-inline'` or per-build hashes in `script-src`.
  `frame-ancestors 'none'` is safe to add.

To roll back, redeploy the previous build.

## Maintenance

- Before each release, check product claims, commands and links against the core
  repository and record the result in
  [product verification](docs/PRODUCT-VERIFICATION.md).
- Run `pnpm audit`.
- Publish commands through `CodeBlock` or `InlineCommand`, and the brand through
  `components/brand/brand.tsx`.

## Capture and profiling

With `pnpm start` running, in a second terminal:

```sh
YANTRA_RECORD=1 node scripts/capture.mjs <output-directory>
```

The single-scene preview is a development-only route. With
`pnpm dev --port 3181` running:

```sh
YANTRA_RECORD=1 node scripts/capture-scenes.mjs <output-directory>
```

On a Mac, `YANTRA_GPU=metal` selects the hardware renderer.

## Further reading

[Architecture](docs/ARCHITECTURE.md) · [Motion](docs/MOTION.md) ·
[Decisions](docs/DECISIONS.md) · [Product verification](docs/PRODUCT-VERIFICATION.md) ·
[History](docs/history/)

## Credits

The bundled Doto, IBM Plex Mono, Inter and Tiro Devanagari Hindi fonts are under
the SIL Open Font License; their license files are in
[`public/fonts`](public/fonts).
