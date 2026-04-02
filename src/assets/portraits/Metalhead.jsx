/*
  SVG PORTRAIT — src/assets/portraits/Metalhead.jsx

  Pixel-art SVG portrait for the Dead Metalhead Skeleton.

  Role:
  - Exports a React component <MetalheadPortrait> that renders an SVG.
  - The SVG is built as a grid of <rect> elements on a ~48x48 pixel canvas,
    each rect representing one "pixel" in the pixel art.
  - Palette: bone white, dark brown, silver (guitar strings/horns), muted red eyes.
  - Silhouette: a skeleton with a flowing mullet, holding a guitar,
    mid-headbang (head tilted dramatically forward).
  - Boss variant prop: if isBoss={true}, add a subtle glow effect (SVG filter
    or outline) and maybe a slight color shift (e.g., eyes glow brighter).
  - No animation in base version (Phase 4 stretch: idle headbang loop via CSS).

  Props: { isBoss?: boolean, size?: number }
  Default size: 128px (scales the SVG viewBox up from 48x48).
*/
