/*
  COMPONENT — src/components/StatBar.jsx

  The persistent player stats bar displayed at the top of the screen at all times.

  Role:
  - Displays the four core player stats: HP / MaxHP, Mana / MaxMana, Shield, Depth.
  - Visually shows HP and Mana as colored bar fills (not just numbers).
    HP bar: red or dark red. Mana bar: deep blue. Shield: gray overlay or separate bar.
  - Depth shown as a number (e.g., "Depth: 3") — this is also the player's score.
  - Shows active player buffs as small icons or text badges:
      - Spell Active (⚡ or glowing sword icon)
      - Invisibility Active (👁 dimmed or ghost icon)
  - Shows active player debuffs (Poison, Dark Magic, Fire, Fear) as small colored dots
    or icons beneath or beside the HP bar.
  - Read-only — displays state, dispatches nothing.
  - Props: { player, depth, playerDebuffs }
*/
