/*
  COMBAT LOG FLAVOR TEXT — src/game/combatLog.js

  Generates combat log messages with dark humor flavor text.

  Role:
  - Exports logEntry(type, context): returns a { text, type } object for the
    combat log. Picks randomly from a pool of pre-written lines per event type.
    Context object carries variables like enemyName, damage, debuffName, etc.

  Event types and example lines (full bank lives in docs/flavor-text.md):
  - 'player_hit':    "You hit the {enemy} for {damage}. It's unimpressed."
  - 'enemy_hit':     "The {enemy} strikes you for {damage}. That'll leave a mark."
  - 'player_dodge':  "You dodge. Barely. Mostly by falling over."
  - 'enemy_dodge':   "The {enemy} sidesteps. Smug about it."
  - 'poison_tick':   "Poison reminds you it exists. -{damage} HP."
  - 'fear_active':   "Fear grips you. Your attacks feel weak and sad."
  - 'boss_event':    Boss-specific lines defined per boss ID (see bosses.js entries).
  - 'death':         "You have died. The dungeon takes notes."
  - 'combat_start':  "The {enemy} notices you. This is unfortunate."
  - 'combat_end':    "The {enemy} collapses. You feel briefly victorious."

  - All string interpolation is simple template literal substitution.
  - This file is the only place that references docs/flavor-text.md content.
    When adding new lines during Phase 4, edit the arrays in this file.
*/
