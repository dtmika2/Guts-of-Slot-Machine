/*
  COMPONENT — src/components/CombatLog.jsx

  A scrolling text box that narrates each round of combat.

  Role:
  - Renders the `combatLog` array as a list of lines, newest at the bottom.
  - Auto-scrolls to the latest entry after each update.
  - Each log entry has a type (e.g., 'damage', 'debuff', 'miss', 'boss_event',
    'system') that determines text color or prefix icon:
      - 'damage' dealt: white or light gray
      - 'damage' taken: red/dark red
      - 'debuff': purple or poison green depending on type
      - 'boss_event': yellow or gold
      - 'system': muted/italic (e.g., "Combat begins.", "The enemy is defeated.")
  - Text comes from the flavor text bank in docs/flavor-text.md,
    randomized from a pool per event type. Logic for picking the right line
    lives in src/game/combatLog.js (not this file).
  - This component is purely presentational: receives `combatLog` array as a prop.

  Props: { combatLog }
  Where each entry is: { text: string, type: string }
*/
