Historical record. Current documentation is in the parent folder.

# Overhaul validation

## Visual review

The live Figma MCP opened a file session, then reported the Starter-plan
tool limit when asked for screenshots. The review used saved MCP exports for
the final desktop and mobile frames and saved design contexts for Product,
Developers and Documentation. The final hero exports have an empty media
layer, so the three-sphere arrangement and surface appearance are site design
decisions. Final screenshots are available at 1680, 1440, 820 and 390 CSS
pixels, with additional route coverage at 1280, 768 and 390 CSS pixels.

Three refinement passes followed the initial browser build.

| Pass | Observation | Change |
| --- | --- | --- |
| 1 | Tight display tracking crowded the desktop headings. The upper satellite overlapped too heavily. The documentation code column overflowed at 390 px. The runtime trace read as a separate block. | Opened the tracking, adjusted the lights and sphere placement, allowed the mobile grid track to shrink, and set the desktop runtime heading and console side by side. |
| 2 | Texture mapping showed pole seams and the mobile calls to action had uneven widths. The gateway pulse ran offscreen and playback paused without a resume state. | Added derivative-filtered object-space roughness bands and aligned the compact hero and touch controls. The gateway now pauses offscreen, and execution playback can resume from the current stage. |
| 3 | Desktop software rendering occasionally missed a frame. The security section read like another introductory text block and platform documentation was hard to find. | Reduced environment map cost and used measured frame intervals to adapt resolution earlier. Composed security as a policy list and brought macOS and Windows documentation links into distribution. |

## Browser, accessibility and production

All 22 Playwright tests passed against the production export. Coverage
includes the four routes at three sizes, image decoding, overflow, keyboard
navigation, provider selection, execution playback, internal routes and anchors,
reduced motion, WebGL failure and HTML with JavaScript disabled. Automated
axe checks reported zero violations in the four route snapshots using WCAG
2.0 and 2.1 A/AA rules. Browser captures show the live WebGL scene using
Chromium's SwiftShader. A desktop WebM records the hero interaction, native
scroll, provider selection and execution playback.

`pnpm lint`, `pnpm typecheck` and `pnpm build` passed. The Next.js 16.5.3
webpack production build exported the four routes and the not-found page as
static pages. The build is in `out/`. The local preview ran at
`http://127.0.0.1:3181`.

## Performance profile

Headless Chromium 161 on macOS used software WebGL via ANGLE/SwiftShader.
Values come from a three-second requestAnimationFrame sample after the sphere
scene drew its first frame. Paint and long-task values are local-load entries.
The desktop run also recorded video. Tablet and phone rows are touch emulation.

| Viewport | Average frame rate | p95 frame interval | Final render DPR | Longest observed startup task |
| --- | ---: | ---: | ---: | ---: |
| 1680 × 1050 | 58.3 fps | 16.8 ms | 0.80 | 726 ms |
| 1440 × 900 | 60.0 fps | 16.7 ms | 0.80 | 454 ms |
| 820 × 1180 | 60.0 fps | 16.8 ms | 0.92 | 453 ms |
| 390 × 844 | 60.0 fps | 16.8 ms | 0.92 | 453 ms |

Local first and largest reported content paint were 36–44 ms. The local
uncompressed HTTP server delivered about 1.17 MB of JavaScript on home
including the lazy WebGL and scroll code. The CSS composition is visible
during WebGL initialization. These timings describe this local environment.

## Remaining issues

- Compare the sphere count, finish and placement with the original artwork
  when the live Figma frames or media asset become available.
- Profile WebGL startup, frame pacing and context restoration on physical
  mobile devices and Safari. The headless software-renderer startup task is
  still visible in the profile.
- Run manual screen-reader checks on physical devices. Automated axe and
  keyboard tests cover the current browser snapshots.
- The Devanagari opening is implemented; see [motion design](../MOTION.md). Public package and desktop binary
  availability are unconfirmed. See [product verification](../PRODUCT-VERIFICATION.md).

## Working tree

The work is local on `main`, based on `9660ba1` (`first commit`).
The checkout already held an untracked website implementation at the start.
The README is modified and the implementation, configuration and reports are
untracked. No commit, push or deployment was made.

## Cinematic overhaul

Three individually profiled WebGL environments replaced the sphere artwork.
The homepage now uses the liquid sculpture, gateway particle stream, and
runtime assembly in a single scroll sequence. The development preview enabled
direct geometry, material, and motion inspection before site integration.
The latest checks passed lint, type checking, the four-route static export,
and 23 browser tests, including keyboard navigation and axe checks.

See [Visual review](VISUAL-REVIEW.md) for reference provenance, the Figma MCP
rate-limit gap, comparisons, measured frame pacing, and the visual differences
remaining after the refinement passes.
