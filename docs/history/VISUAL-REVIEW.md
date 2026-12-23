Historical record. Current documentation is in the parent folder.

# Figma and rendering review

## Reference audit

| Figma frame | Frame / artwork node | Source inspected | Website placement |
| --- | --- | --- | --- |
| Liquid Computational Sculpture | `1:305` / `1:308` | Cached Figma MCP layer metadata, live Figma hero, and the selected artwork layer's 512 × 286 raster image fill | Full-bleed homepage hero |
| Particle Simulation | `1:2` / `1:5` | Cached Figma MCP design context, frame screenshot, and original 512 × 286 raster asset | Model gateway |
| Mechanical Execution Engine | `1:628` / `1:633` | Cached Figma MCP layer metadata and live Figma hero | Runtime execution chapter |

The live MCP file session opened, but fresh metadata, design-context, and
screenshot calls returned the Starter-plan rate limit. The existing cache
supplied the frame IDs, Concept B context and artwork, final homepage exports,
and interior design context. Concepts A and C were inspected on the live
canvas. Full MCP exports and standalone source artwork files for those two
concepts remain unavailable. The audit found no verified, reusable 3D model.
The reference source is the YANTRA Figma file, whose link the owner holds.

The website uses the Figma Manrope family, `#0e0e0e` near-black,
`#e5e2e1` foreground, `#c4c7cd` secondary text, and `#ff5541`
red-orange. The 64 px header and 48 px desktop page gutters at 1280 px
follow the concept frame. Supporting controls and content are sized to
fit the website's actual copy and keyboard interactions.

## Asset feasibility and iteration

- **Liquid.** A hand-shaped spline mesh provides editable silhouettes,
  section width and twist, controlled vertex deformation, occlusion, and
  reflections. The first render read too dark across the broad folds.
  A wider studio panel and a key light brought back the graphite faces.
  The reconstruction is more open near the middle and has smaller,
  sharper specular hotspots than the Figma artwork. A sculpted mesh would
  give finer control over fused seams and the negative spaces if closer
  matching of the raster silhouette is required.
- **Particles.** Seeded GPU trajectories preserve continuous advection
  without moving point buffers on the CPU. The early render read as one
  wave. The subsequent passes tightened the convergence, reduced in-lane
  scatter, increased particle density, and strengthened the silver and
  red-orange concentrations. The Figma plate still has more filament-level
  filigree, optical defocus, and local highlights.
- **Engine.** Separately modeled stages can rotate and separate without
  deforming machined profiles. The initial renderer was already partway
  into its exploded sequence on entry. Retiming the trigger restored the
  assembled entry, mid-section separation, and end reassembly. Additional
  braces, bevel highlights, and the key-light shadow pass improved depth.
  The Figma engine is bulkier and shows more irregular surface details.
  The site's core also has more amber in its brightest specular range.

The final desktop and mobile Figma exports have empty hero artwork areas in
the cached snapshots. The review uses those exports for typography, gutters,
navigation, and control placement, and the named concepts for the artwork.
The deployed composition would use Concept A behind the hero, with B and C
moved into the gateway and runtime chapters. The product and docs routes
retain their purpose and use the updated shared palette. The route suite
covers desktop, tablet, and mobile widths, keyboard navigation, reduced motion,
non-WebGL fallback, disabled JavaScript, links, and axe WCAG 2.1 AA rules.

## Artifacts

The local review package contains:

- `comparisons/` with Concept B and both final-homepage snapshots beside the
  corresponding site renders. Figma appears on the left.
- `scenes/` with isolated desktop, compact, and scroll-state captures, an
  engine reassembly capture, three WebM recordings, and render profiles.
- `routes/` with Playwright full-page captures for all four public routes at
  three widths.
- `site/` with live viewport captures, an integrated desktop motion
  recording, and browser frame pacing and startup observations.

The source comparisons are private review material outside the static export.
No standalone screenshot export for Concept A or C was obtained through MCP.

## Performance methodology

The isolated scene measurements use Chromium with ANGLE Metal on an Apple M5
Pro. Mobile measurements emulate layout and touch on the same computer. The
development-only WebGL timer query reports a completed GPU sample and the
CPU number is the mean time for scene update and driver submission in the
sampling window. Browser frame pacing includes compositor and scheduling
effects. GPU timer samples are not percentile estimates. The integrated
local run measured about 60 FPS with 16.7–16.8 ms p95 frame intervals. The
software-renderer trial was slower and triggered the adaptive quality path.
Physical mobile hardware was outside this run.

| Final isolated scene | Desktop FPS | Mean CPU submit | GPU sample | Compact FPS | Compact GPU sample |
| --- | ---: | ---: | ---: | ---: | ---: |
| Liquid | 60.0 | 0.36 ms | 0.94 ms | 60.0 | 0.21 ms |
| Particles | 58.7 | 0.83 ms | 1.17 ms | 60.0 | 0.19 ms |
| Engine | 60.0 | 0.69 ms | 1.06 ms | 60.0 | 0.38 ms |

The desktop engine issued 63 draws and about 91,000 triangles across the
shadow and color passes. The particle stream issued one draw for 94,080
points on desktop and 40,981 in the compact tier. Playwright passed all 23
tests. ESLint, TypeScript, and the production static build also passed.
