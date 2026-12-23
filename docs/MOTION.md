# Motion design

| Scene | Geometry and material | Choreography |
| --- | --- | --- |
| Liquid sculpture | Four hand-shaped spline foils, graphite PBR material and a local reflection environment | A 36-second cycle combines fixed-camera orientation drift and three periodic vertex displacement harmonics. The clock advances by elapsed visible time. |
| Model gateway | HTML provider selectors and an SVG routing diagram over a technical grid | The selected adapter receives a 5.6-second illustrative signal cycle. The selected route and protocol remain visible with static artwork. |
| Execution engine | Five machined axial stages with instanced blades and teeth, a lit lens and key-light shadows | Four inter-stage gaps open in sequence and close in reverse order. Sine easing shapes individual strokes. The camera eases outward on separation, holds during the inspection interval and returns during reassembly. |

The model gateway and the runtime composition each fit one dynamic viewport
(`100dvh`). This applies from 750 × 600 and, on narrower screens, from 640px
tall. Shorter screens use a natural vertical layout. The gateway is not
pinned; its prism and provider cycle run on their own.

GSAP ScrollTrigger maps native scrolling to the runtime assembly. CSS sticky
holds the heading, assembly and stage list together for 145svh of travel. On
short screens only the assembly stage is held. The 1.05-second scrub smooths
changes in scrolling speed. Separation starts at 8%, the last gap settles at
45%, and reassembly begins at 64%. The active stage changes at 23%, 45%, 64%
and 83%, on the mechanical beats. The calculator trace remains an
independent, user-started demonstration.

System reduced motion and the footer’s Display preferences provide static
artwork. The website preference persists within the browser. The live WebGL
scenes fall back to local posters if initialization fails or the context is
lost. The particle study remains available in the development scene preview.

The renderer stops offscreen and while the document is hidden. Compact
geometry reduces subdivisions and blade count. Sustained low frame rates
reduce rendering resolution. Unmounting disconnects observers and releases
WebGL resources, GPU timer queries and the scroll trigger.

## Opening

The first homepage entry of a browsing session shows the Devanagari य on
black, outlined from Tiro Devanagari Hindi (SIL OFL,
`public/fonts/tiro-devanagari-OFL.txt`). It waits for hydration, Inter and the
hero's first rendered frame, or the poster when no live frame is coming, and
for at least 600ms from navigation. An SVG mask then opens the live page
through the letter: a 180ms turn from white to a fading veil and a 1.2s zoom
into the solid ink. The headline rises from 720ms.

The wait for the hero is capped at 6s and ends about 10s after navigation. If
the application scripts never run, the inline script releases the page after
9s. Deep links, back and forward, reloads and later visits skip the opening.
Reduced motion gets a 250ms fade.
