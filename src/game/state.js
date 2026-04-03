// Depends on: enemies.js, combat.js, combatLog.js, items.js, exploration.js, bossFight.js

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
  pendingPhase: null,
  combatLog: [],
  currentEnemy: null,
  defeatedEnemy: null,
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
        defeatedEnemy: null,
        isBoss: true,
        bossState: initBossState(bossEnemy.id),
        combatLog: [logEntry('combat_start', { enemy: bossEnemy.name, enemyId: bossEnemy.id })],
        playerDebuffs: [],
        enemyDebuffs: [],
        isAmbush: false,
        consecutiveRests: 0,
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

    case 'ATTACK': {
      if (state.phase !== 'combat') return state;
      var attackResult = resolveRound(state);
      // Imp: reset win/loss streak and lock out overlay when player walks away
      if (state.isBoss && state.currentEnemy && state.currentEnemy.id === 'imp'
          && attackResult.phase === 'combat' && attackResult.currentEnemy) {
        attackResult = Object.assign({}, attackResult, {
          bossState: Object.assign({}, attackResult.bossState, { streak: 0, fightOnly: true }),
        });
      }
      // Demon: once the player refuses to sign and attacks, suppress the overlay for
      // the rest of the fight so it becomes standard combat.
      if (state.isBoss && state.currentEnemy && state.currentEnemy.id === 'demon'
          && !state.bossState.mustFight
          && attackResult.phase === 'combat' && attackResult.currentEnemy) {
        attackResult = Object.assign({}, attackResult, {
          bossState: Object.assign({}, attackResult.bossState, { mustFight: true }),
        });
      }
      return attackResult;
    }

    case 'COMBAT_WIN_CONTINUE':
      if (state.phase !== 'combat_win') return state;
      return Object.assign({}, state, {
        phase: state.pendingPhase || 'action_select',
        pendingPhase: null,
        defeatedEnemy: null,
      });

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

    // --- Boss mechanics ---

    case 'BOSS_METALHEAD_PLAY':
      if (state.phase !== 'combat') return state;
      return resolveMetalheadPlay(state);

    case 'BOSS_METALHEAD_REFUSE':
      if (state.phase !== 'combat') return state;
      return resolveMetalheadRefuse(state);

    case 'BOSS_DEMON_SIGN':
      if (state.phase !== 'combat') return state;
      return resolveDemonSign(state);

    case 'BOSS_IMP_FLIP':
      if (state.phase !== 'combat') return state;
      return resolveImpFlip(state);

    case 'BOSS_MOOSE_LIMB':
      if (state.phase !== 'combat') return state;
      return resolveMooseLimb(state);

    case 'BOSS_THING_LOOK':
      if (state.phase !== 'combat') return state;
      return resolveThingLook(state);

    // --- Fountain ---

    case 'FOUNTAIN_DRINK': {
      if (state.phase !== 'fountain') return state;
      var healAmt = Math.max(1, Math.floor(state.player.maxHp * 0.20));
      if (Math.random() < 0.15) {
        var drainedMana = Math.max(0, state.player.mana - 5);
        return Object.assign({}, state, {
          player: Object.assign({}, state.player, { mana: drainedMana }),
          phase: 'action_select',
          combatLog: [{ text: 'Something sour. The fountain siphons 5 mana instead of healing. It takes, not gives.', type: 'death' }],
        });
      }
      var newHp = Math.min(state.player.maxHp, state.player.hp + healAmt);
      return Object.assign({}, state, {
        player: Object.assign({}, state.player, { hp: newHp }),
        phase: 'action_select',
        combatLog: [{ text: 'The water is cold and strange. +' + (newHp - state.player.hp) + ' HP. You feel almost hopeful.', type: 'system' }],
      });
    }

    case 'FOUNTAIN_SKIP':
      if (state.phase !== 'fountain') return state;
      return Object.assign({}, state, {
        phase: 'action_select',
        combatLog: [{ text: 'You leave the fountain untouched. Discipline is its own reward. Probably.', type: 'system' }],
      });

    case 'RESTART':
      return Object.assign({}, initialState);

    default:
      return state;
  }
}
