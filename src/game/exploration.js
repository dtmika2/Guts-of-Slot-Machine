/*
  EXPLORATION LOGIC — src/game/exploration.js

  Handles the Explore and Rest actions, including their random outcomes.

  Role:
  - resolveExplore(state): called when the player clicks "Explore".
    1. Rolls loot chance = 30% + lightSource bonus.
    2. On loot: transitions phase to 'loot', rolls a loot item via rollLoot(depth).
    3. On combat: spawns a regular (non-boss) enemy via spawnEnemy(depth, false),
       transitions phase to 'combat'.
    Returns new state with phase and currentEnemy or lootItem set.

  - resolveRest(state): called when the player clicks "Rest".
    1. Heals player for 10% of maxHp, restores 2 mana.
    2. Rolls 20% ambush chance.
    3. On ambush: spawns a regular enemy, transitions to 'combat'.
       The player does NOT get a first turn — enemy acts first (ambush).
    4. No ambush: returns to 'action_select' with healed stats.

  - resolveChestCompartment(state, choice): called after loot is found.
    'open': 50% chance of bonus item (another rollLoot call) OR
            50% chance item is destroyed (reset lootItem to null, return to action_select).
    'leave': equips found item, transitions to action_select.
    Returns new state.

  - This file does NOT handle door combat (boss flow). That lives in state.js
    reducer under the OPEN_DOOR action, which spawns a boss via spawnEnemy(depth, true).
*/
