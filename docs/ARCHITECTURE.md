# Website architecture

Next.js App Router exports four public routes and a not-found page to static HTML. Serve `out/`
with directory indexes for the trailing-slash routes. Content, navigation,
the initial diagram and trace states, and graphics fallbacks are present in
the server output. The site has no application API, runtime credentials,
or remote fonts.

| Route | Purpose | Figma reference |
| --- | --- | --- |
| `/` | Product overview, provider independence, agent runtime, integrations, controls, and distribution | Final desktop `1:1989` and mobile `1:1162`, with concepts A `1:305`, B `1:2`, and C `1:628` |
| `/product/` | Execution lifecycle, adapter selection, and security boundaries | Runtime Architecture `1:1599` |
| `/developers/` | Source quickstart, adapter registration, and Python SDK | Developers `1:1792` |
| `/documentation/` | Installation, configuration, providers, integrations, security, and troubleshooting | Documentation `1:1409` |

`components/site.tsx` owns the shared shell and server-rendered components.
`components/product-content.ts` supplies shared product data.
`components/experiences.tsx` handles provider selection and the illustrative
calculator trace. The mobile navigation uses a native disclosure.

`components/scene-visual.tsx` lazy-loads each scene factory and the shared
Three.js renderer when the viewport approaches the artwork. Only interactive
surfaces load graphics code. Each scene has its own observer, animation loop,
and cleanup. The site serves local artwork and Inter, with design tokens in
`app/globals.css`.

The lightweight `/scene-preview/?scene=liquid` development route isolates any
of the three environments for inspection. Its page extension is recognized
only by the development configuration. The other scene keys are `particles`
and `engine`.

See [motion design](MOTION.md), [product verification](PRODUCT-VERIFICATION.md),
and [visual review and profiling](history/VISUAL-REVIEW.md).

## Commands and snippets

Publish commands and snippets through `CodeBlock` or `InlineCommand` in
`components/code-block.tsx`. Both add the copy control. Mark sample output with
`data-output`. `tests/commands.spec.ts` fails on any other `pre` or `code`.

## Brand

The visual brand is यंत्र, and य alone is its symbol. Use `Wordmark`,
`BrandSymbol` and `BrandName` from `components/brand/brand.tsx`. YANTRA stays
the technical identifier in commands, code, URLs and search metadata. Set
`SITE_URL` when building for deployment so the social preview image is linked.
