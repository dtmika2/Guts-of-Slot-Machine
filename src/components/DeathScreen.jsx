/*
  COMPONENT — src/components/DeathScreen.jsx

  The game over screen displayed when the player's HP reaches 0.

  Role:
  - Replaces the entire game UI when phase === 'game_over'.
  - Displays a dramatic death message (dark humor tone, varies randomly).
  - Shows the player's final score: Depth reached.
  - Shows a summary of the run:
      - Items equipped at time of death
      - How many bosses defeated (doors opened = depth)
      - Cause of death (last enemy name and what killed them)
  - Shows a "Try Again" button which resets ALL state back to the initial
    state defined in src/game/state.js. No localStorage — the run is gone.
  - Optionally shows a "highest depth" in-session record (stored in component
    state or a ref, NOT persisted between page loads).
  - The visual style should feel like a tombstone epitaph or dungeon sign.

  Props: { depth, player, causeOfDeath, onRestart }
*/
