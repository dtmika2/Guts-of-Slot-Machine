// Depends on: enemies.js, combat.js, combatLog.js, items.js, exploration.js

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
  isAmbush: false,
  lootItem: null,
  lootStep: 'chest',
  exploreSteps: 0,
  exploreStep: 0,
  exploreScenes: [],
  exploreOutcome: null,
  exploreRevealText: '',
  consecutiveRests: 0,
};

function gameReducer(state, action) {
  switch (action.type) {

    case 'EXPLORE':
      return resolveExplore(state);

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
        isAmbush: false,
        consecutiveRests: 0, // opening a door resets the rest ambush growth
      });
    }

    case 'CAST_SPELL':
      if (state.player.mana < 1 || state.player.buffs.spellActive) return state;
      return Object.assign({}, state, {
        player: Object.assign({}, state.player, {
          mana: state.player.mana - 1,
          buffs: Object.assign({}, state.player.buffs, { spellActive: true }),
        }),
      });

    case 'USE_INVISIBILITY':
      if (state.player.mana < 3 || state.player.buffs.invisibilityActive) return state;
      return Object.assign({}, state, {
        player: Object.assign({}, state.player, {
          mana: state.player.mana - 3,
          buffs: Object.assign({}, state.player.buffs, { invisibilityActive: true }),
        }),
      });

    case 'REST':
      return resolveRest(state);

    case 'EXPLORE_STEP':
      if (state.phase !== 'exploring') return state;
      return resolveExploreStep(state);

    case 'EXPLORE_COMMIT':
      if (state.phase !== 'explore_reveal') return state;
      return resolveExploreCommit(state);

    case 'ATTACK':
      if (state.phase !== 'combat') return state;
      return resolveRound(state);

    case 'CHEST_LEAVE':
      return resolveChestLeave(state);

    case 'CHEST_OPEN_COMPARTMENT':
      return resolveChestOpenCompartment(state);

    case 'CHEST_REVEAL_CONTINUE': {
      var revealed = state.lootItem;
      return Object.assign({}, state, {
        lootItem: null,
        lootStep: 'chest',
        phase: 'action_select',
        combatLog: revealed
          ? [{ text: 'The compartment opens. Two items claimed. Greed rewarded, this time.', type: 'combat_end' }]
          : [],
      });
    }

    case 'EQUIP_ITEM': {
      var item = state.lootItem;
      if (!item) return state;
      var newPlayer = applyItem(state.player, item);
      return Object.assign({}, state, {
        player: newPlayer,
        lootItem: null,
        lootStep: 'chest',
        phase: 'action_select',
        combatLog: [{ text: item.name + ' equipped.', type: 'system' }],
      });
    }

    case 'DISCARD_ITEM': {
      var discarded = state.lootItem;
      return Object.assign({}, state, {
        lootItem: null,
        lootStep: 'chest',
        phase: 'action_select',
        combatLog: discarded
          ? [{ text: discarded.name + ' discarded. The dungeon doesn\'t care.', type: 'system' }]
          : [],
      });
    }

    case 'RESTART':
      return Object.assign({}, initialState);

    // Phase 3 stubs
    case 'BOSS_DECISION':
    case 'FOUNTAIN_DRINK':
    case 'FOUNTAIN_SKIP':
    case 'DEPTH_ADVANCE':
      return state;

    default:
      return state;
  }
}
