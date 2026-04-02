/*
  GAME STATE — src/game/state.js

  Defines the initial game state and the main reducer function.

  Role:
  - Exports `initialState`: the complete starting state object for a new run.
    Matches the state shape from the GDD:
    {
      player: { hp, maxHp, mana, maxMana, shield, baseDamage, equipment, buffs },
      depth: 0,
      phase: 'action_select',
      combatLog: [],
      currentEnemy: null,
      isBoss: false,
      bossState: {},
      playerDebuffs: [],
      enemyDebuffs: []
    }
  - Exports `gameReducer(state, action)`: handles all state transitions.
    Action types include:
      EXPLORE, OPEN_DOOR, CAST_SPELL, REST, USE_INVISIBILITY,
      ATTACK, BOSS_DECISION, EQUIP_ITEM, DISCARD_ITEM,
      FOUNTAIN_DRINK, FOUNTAIN_SKIP, CHEST_OPEN_COMPARTMENT, CHEST_LEAVE,
      NEXT_TURN, GAME_OVER, RESTART
  - The reducer delegates heavy computation to the helpers in combat.js,
    enemies.js, items.js, bosses.js, and exploration.js.
    It is responsible for state shape — not for game math.
  - Keeping all state in one reducer makes the full game state inspectable
    at any time (useful for debugging).
*/
