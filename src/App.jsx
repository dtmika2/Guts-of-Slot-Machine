/*
  ROOT COMPONENT — src/App.jsx

  This is the single top-level React component and the main hub of the game.

  Role:
  - Owns ALL global game state via useReducer (or useState for simpler cases).
    State shape is defined in src/game/state.js and imported here.
  - Renders the correct sub-view based on `phase`:
      'action_select' → <StatBar> + <CenterPanel> + <ActionButtons>
      'combat'        → <StatBar> + <CombatView>
      'loot'          → <StatBar> + <CenterPanel (chest)> + <DecisionOverlay (chest gamble)>
      'fountain'      → <StatBar> + <CenterPanel (fountain)> + <DecisionOverlay (drink?)>
      'game_over'     → <DeathScreen>
  - Dispatches all game actions (explore, attack, open door, rest, etc.)
    down to child components as callbacks or via context.
  - Phase transitions happen here: after combat ends, after loot is resolved, etc.
  - No raw game math here — that lives in src/game/combat.js and siblings.
    App.jsx calls those helpers and updates state with the results.

  Build Phase 1 target:
  - Layout skeleton, StatBar, one enemy combat loop, death screen.
*/
