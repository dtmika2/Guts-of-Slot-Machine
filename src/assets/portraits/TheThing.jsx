/*
  SVG PORTRAIT — src/assets/portraits/TheThing.jsx

  Pixel-art SVG portrait for The Thing Behind The Wall.

  Role:
  - Exports a React component <TheThingPortrait> that renders an SVG.
  - Grid of <rect> elements on a ~48x48 pixel canvas.
  - Palette: very dark — near-black background, dark gray shapes, one or two
    faint glowing eyes (white or pale yellow). Almost invisible by design.
  - Silhouette: deliberately vague and unsettling. The "thing" is barely visible —
    just a shadowy mass and two points of light that might be eyes. Or might not be.
  - This is intentionally the least readable portrait: the player can't see it clearly.
  - Boss variant: same obscured look. If hpBarRevealed=true (player used Look x3),
    add a faint red outline hinting at the creature's actual shape.
  - Do NOT reveal a clear silhouette even in the boss variant. Keep it ambiguous.
  - Prop: { isBoss?: boolean, hpBarRevealed?: boolean, size?: number }
*/
