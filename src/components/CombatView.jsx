/*
  COMPONENT — src/components/CombatView.jsx

  The full combat interface. Displayed during the 'combat' phase.

  Role:
  - Shows the enemy's SVG pixel-art portrait (imported from src/assets/portraits/).
  - Shows the enemy's HP bar — visible for all enemies EXCEPT The Thing Behind The
    Wall boss (unless the player has used "Look at it" 3 times).
  - Shows the enemy's name, active debuffs, and current damage value.
  - Shows a scrolling <CombatLog> of round-by-round events (imported separately).
  - For regular enemies: renders a single large "Attack" button.
    Clicking it triggers one full combat round (player attacks, then enemy attacks).
  - For boss encounters: the "Attack" button is replaced by the boss-specific
    <DecisionOverlay> during the decision phase of each round.
    Once a decision is made, combat resolves and the overlay closes.
  - Handles the visual flow of Invisibility (bonus turn shown first) and
    Cast Spell (damage multiplier shown in the log).
  - Dispatches 'attack' and boss decision actions up to App.jsx.

  Props: { enemy, isBoss, bossState, playerDebuffs, enemyDebuffs, combatLog,
           player, onAttack, onBossDecision }
*/
