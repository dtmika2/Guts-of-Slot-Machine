/*
  COMPONENT — src/components/CenterPanel.jsx

  The main visual content area in the center of the screen.
  What it displays changes depending on the current game phase.

  Role:
  - 'action_select' phase: Shows an atmospheric dungeon scene illustration
    (stone corridor, torchlight, darkness ahead). Static or subtly animated SVG.
  - 'combat' phase: Delegates to <CombatView> which handles the full combat UI.
  - 'loot' phase: Shows a chest illustration. After item reveal, shows the item
    icon/name and transitions to the <DecisionOverlay> for the hidden compartment gamble.
  - 'fountain' phase: Shows a glowing fountain illustration (post-boss).
    Transitions to <DecisionOverlay> for the drink/don't drink choice.
  - Receives `phase` as a prop and renders the appropriate sub-view.
  - Does not own state. Receives display data and callbacks from App.jsx.

  Props: { phase, currentEnemy, isBoss, lootItem, onAction }
*/
