// Depends on: enemies.js (spawnEnemy), combat.js (resolveRound), combatLog.js (logEntry)

var initialState = {
  player: {
    hp: 30, maxHp: 30,
    mana: 10, maxMana: 10,
    shield: 0,
    baseDamage: 5,
    equipment: {
      weapon: null, gloves: null, shield: null,
      talisman: null, shoes: null, weaponBuff: null, lightSource: null,
    },
    buffs: { spellActive: false, invisibilityActive: false },
  },
  depth: 0,
  phase: 'action_select',
  combatLog: [],
  currentEnemy: null,
  isBoss: false,
  bossState: {},
  playerDebuffs: [],
  enemyDebuffs: [],
};

function gameReducer(state, action) {
  switch (action.type) {

    case 'EXPLORE': {
      // Phase 1: always combat. Phase 2 adds loot chance.
      var enemy = spawnEnemy(state.depth, false);
      return Object.assign({}, state, {
        phase: 'combat',
        currentEnemy: enemy,
        isBoss: false,
        bossState: {},
        combatLog: [logEntry('combat_start', { enemy: enemy.name })],
        playerDebuffs: [],
        enemyDebuffs: [],
      });
    }

    case 'OPEN_DOOR': {
      var bossEnemy = spawnEnemy(state.depth, true);
      return Object.assign({}, state, {
        phase: 'combat',
        currentEnemy: bossEnemy,
        isBoss: true,
        bossState: {},
        combatLog: [logEntry('combat_start', { enemy: bossEnemy.name })],
        playerDebuffs: [],
        enemyDebuffs: [],
      });
    }

    case 'CAST_SPELL': {
      if (state.player.mana < 1 || state.player.buffs.spellActive) return state;
      return Object.assign({}, state, {
        player: Object.assign({}, state.player, {
          mana: state.player.mana - 1,
          buffs: Object.assign({}, state.player.buffs, { spellActive: true }),
        }),
      });
    }

    case 'USE_INVISIBILITY': {
      if (state.player.mana < 3 || state.player.buffs.invisibilityActive) return state;
      return Object.assign({}, state, {
        player: Object.assign({}, state.player, {
          mana: state.player.mana - 3,
          buffs: Object.assign({}, state.player.buffs, { invisibilityActive: true }),
        }),
      });
    }

    case 'REST': {
      var healAmt = Math.max(1, Math.floor(state.player.maxHp * 0.1));
      var newHp   = Math.min(state.player.maxHp, state.player.hp + healAmt);
      var newMana = Math.min(state.player.maxMana, state.player.mana + 2);
      var entry = logEntry('rest', { hp: newHp - state.player.hp, mana: newMana - state.player.mana });
      // Phase 2: add 20% ambush check here.
      return Object.assign({}, state, {
        player: Object.assign({}, state.player, { hp: newHp, mana: newMana }),
        combatLog: [entry],
      });
    }

    case 'ATTACK': {
      if (state.phase !== 'combat') return state;
      return resolveRound(state);
    }

    case 'RESTART':
      return Object.assign({}, initialState);

    // Phase 2-3 stubs
    case 'BOSS_DECISION':
    case 'EQUIP_ITEM':
    case 'DISCARD_ITEM':
    case 'FOUNTAIN_DRINK':
    case 'FOUNTAIN_SKIP':
    case 'CHEST_OPEN_COMPARTMENT':
    case 'CHEST_LEAVE':
    case 'DEPTH_ADVANCE':
      return state;

    default:
      return state;
  }
}
