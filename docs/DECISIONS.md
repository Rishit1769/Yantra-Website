# Design decisions

- Preserve the dark palette, coral signal color, Inter and the drawn brand symbol. Give the hero, network, lifecycle trace and integration list
  distinct compositions.
- Use a procedural WebGL scene for the hero and a CSS composition for reduced
  motion or unavailable WebGL. The Devanagari opening is described in [motion design](MOTION.md).
- Maintain static export. Use client islands for WebGL and the two interactive
  diagrams. Preserve native links and scroll.
- Describe preview capabilities according to evidence. Link platform
  documentation and the project release page for distribution.
- Use the existing webpack production build command and Playwright browser
  coverage. Store capture outputs outside the tracked source tree.
