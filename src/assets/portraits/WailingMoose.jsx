/*
  SVG PORTRAIT — src/assets/portraits/WailingMoose.jsx

  Pixel-art SVG portrait for The Wailing Moose.

  Role:
  - Exports a React component <WailingMoosePortrait> that renders an SVG.
  - Grid of <rect> elements on a ~48x48 pixel canvas.
  - Palette: dark brown fur, large tan antlers, watery blue eyes (it is crying),
    dark dungeon background shadow.
  - Silhouette: a moose face/upper body, clearly enormous and miserable.
    Tears visible. Antlers extend near the top of the canvas.
  - Limb state: when isBoss={true}, the portrait should indicate which limbs
    are destroyed. Could show 4 small limb icons below/beside the portrait,
    graying out as they are destroyed (receives limbsDestroyed array as prop).
  - Prop: { isBoss?: boolean, limbsDestroyed?: string[], size?: number }
*/
