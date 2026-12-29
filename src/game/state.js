// Depends on: balance.js, enemies.js, combat.js, combatLog.js, items.js, exploration.js, bossFight.js

var DOOR_IMGS = [
  'Assets/Opened Doors/Door.png',   'Assets/Opened Doors/Door 1.png',
  'Assets/Opened Doors/Door 2.png', 'Assets/Opened Doors/Door 3.png',
  'Assets/Opened Doors/Door 4.png',
];
var FOUNTAIN_IMGS = [
  'Assets/Fountains/Fountain.png',   'Assets/Fountains/Fountain 1.png',
  'Assets/Fountains/Fountain 2.png', 'Assets/Fountains/Fountain 3.png',
  'Assets/Fountains/Fountain 4.png',
];
function pickDoorImage()     { return DOOR_IMGS[Math.floor(Math.random() * DOOR_IMGS.length)]; }
function pickFountainImage() { return FOUNTAIN_IMGS[Math.floor(Math.random() * FOUNTAIN_IMGS.length)]; }

var initialState = {
  player: {
    hp: 30, maxHp: 30,
    mana: 10, maxMana: 10,
    shield: 0,
    baseDamage: 5,
    talismanProgress: 0,
    equipment: {
      weapon: null, gloves: null, shield: null,
      talisman: null, shoes: null, weaponBuff: null, lightSource: null,
    },
    buffs: { spellActive: false, invisibilityActive: false },
  },
  depth: 0,
  combatRound: 0,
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
  lootedItems: [],
  lootRevealTrap: false,
  exploreSteps: 0,
  exploreStep: 0,
  exploreScenes: [],
  exploreCorridorImages: [],
  exploreOutcome: null,
  exploreRevealText: '',
  currentChestImage: null,
  consecutiveRests: 0,
  lootModifier: 0,        // see getExploreOdds; resets at each new depth
  peacefulWin: false,     // the last doorman stepped aside instead of dying
  coins: 0,
  lastCoinsEarned: 0,     // from the last fight or chest, before a trap takes its share
  chestCoins: 0,          // still in the open chest; the player gets them on leaving it
  combatSource: 'explore',
  witnessEffects: {
    ironGiant: false,
    slimyLawyer: false,
    knowableLich: false,
    terribleBodybuilder: false,
    bigHeadedBoy: false,
  },
  witnessesEncountered: [],
  pendingWitness: null,
  bodybuilderNextRestPenalty: false,
  pendingBossEnemy: null,
  doorImage: null,
  fountainImage: null,
};

function getFountainHealPct(depth) {
  return Math.max(0.12, 0.20 - 0.02 * Math.floor(depth / 5));
}

function gameReducer(state, action) {
  switch (action.type) {

    case 'EXPLORE':
      return resolveExplore(state);

    case 'OPEN_DOOR': {
      var bossEnemy = spawnEnemy(state.depth, true);
      return Object.assign({}, state, {
        phase: 'opening_door',
        pendingBossEnemy: bossEnemy,
        doorImage: pickDoorImage(),
      });
    }

    case 'ENTER_DOOR': {
      if (state.phase !== 'opening_door') return state;
      var e = state.pendingBossEnemy;
      return Object.assign({}, state, {
        phase: 'combat',
        player: readyShield(state.player),
        currentEnemy: e,
        pendingBossEnemy: null,
        doorImage: null,
        defeatedEnemy: null,
        isBoss: true,
        bossState: initBossState(e.id, state.player),
        combatLog: [logEntry('combat_start', { enemy: e.name, enemyId: e.id })],
        playerDebuffs: [],
        enemyDebuffs: [],
        isAmbush: false,
        combatRound: 0,
        consecutiveRests: 0,
        bodybuilderNextRestPenalty: false,
        combatSource: 'boss',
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

    case 'USE_INVISIBILITY': {
      var invisiCost = (state.witnessEffects && state.witnessEffects.bigHeadedBoy) ? 1 : 3;
      if (state.player.mana < invisiCost || state.player.buffs.invisibilityActive) return state;
      return Object.assign({}, state, {
        player: Object.assign({}, state.player, {
          mana: state.player.mana - invisiCost,
          buffs: Object.assign({}, state.player.buffs, { invisibilityActive: true }),
        }),
      });
    }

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
      var attackResult = refreshDemand(resolveRound(state, { wear: true }));
      // Imp: reset win/loss streak when player opts for a normal attack instead of flipping
      if (state.isBoss && state.currentEnemy && state.currentEnemy.id === 'imp'
          && attackResult.phase === 'combat' && attackResult.currentEnemy) {
        attackResult = Object.assign({}, attackResult, {
          bossState: Object.assign({}, attackResult.bossState, { streak: 0 }),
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
        fountainImage: state.pendingPhase === 'fountain' ? pickFountainImage() : state.fountainImage,
      });

    case 'CHEST_LEAVE':
      return resolveChestLeave(state);

    case 'CHEST_OPEN_COMPARTMENT':
      return resolveChestOpenCompartment(state);

    case 'CHEST_REVEAL_CONTINUE':
      return processLootedItems(Object.assign({}, _takeChestCoins(state), { lootItem: null }));

    case 'EQUIP_ITEM': {
      var item = state.lootItem;
      if (!item) return state;
      var newPlayer = applyItem(state.player, item);
      var afterEquip = Object.assign({}, state, {
        player: newPlayer,
        lootItem: null,
      });
      var next = processLootedItems(afterEquip);
      // Prepend the equip log entry
      return Object.assign({}, next, {
        combatLog: [{ text: item.name + ' equipped.', type: 'system' }].concat(next.combatLog),
      });
    }

    case 'DISCARD_ITEM': {
      var discarded = state.lootItem;
      var afterDiscard = Object.assign({}, state, { lootItem: null });
      var nextD = processLootedItems(afterDiscard);
      return Object.assign({}, nextD, {
        combatLog: discarded
          ? [{ text: discarded.name + ' discarded. The dungeon doesn\'t care.', type: 'system' }].concat(nextD.combatLog)
          : nextD.combatLog,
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

    case 'BOSS_TOLL_PAY':
      if (state.phase !== 'combat') return state;
      return resolveTollPay(state);

    case 'BOSS_REPO_HAND_OVER':
      if (state.phase !== 'combat') return state;
      return resolveRepoHandOver(state);

    // --- Fountain ---

    case 'FOUNTAIN_DRINK': {
      if (state.phase !== 'fountain') return state;
      var healPct = getFountainHealPct(state.depth);
      var healAmt = Math.max(1, Math.floor(state.player.maxHp * healPct));
      var drainAmt = (state.witnessEffects && state.witnessEffects.knowableLich) ? 6 : 5;
      var bodybuilderPenalty = (state.witnessEffects && state.witnessEffects.terribleBodybuilder);
      if (Math.random() < oddsAgainst(state.player, BALANCE.fountainDrainChance)) {
        var drainedMana = Math.max(0, state.player.mana - drainAmt);
        return Object.assign({}, state, {
          player: Object.assign({}, state.player, { mana: drainedMana }),
          phase: 'action_select',
          bodybuilderNextRestPenalty: bodybuilderPenalty ? true : state.bodybuilderNextRestPenalty,
          combatLog: [{ text: 'Something sour. The fountain siphons ' + drainAmt + ' mana instead of healing. It takes, not gives.', type: 'death' }],
        });
      }
      var newHp = Math.min(state.player.maxHp, state.player.hp + healAmt);
      return Object.assign({}, state, {
        player: Object.assign({}, state.player, { hp: newHp }),
        phase: 'action_select',
        bodybuilderNextRestPenalty: bodybuilderPenalty ? true : state.bodybuilderNextRestPenalty,
        combatLog: [{ text: 'The water is cold and strange. +' + (newHp - state.player.hp) + ' HP. You feel almost hopeful.', type: 'system' }],
      });
    }

    case 'FOUNTAIN_SKIP': {
      if (state.phase !== 'fountain') return state;
      var skipState = Object.assign({}, state, {
        phase: 'action_select',
        combatLog: [{ text: 'You leave the fountain untouched. Discipline is its own reward. Probably.', type: 'system' }],
      });
      if (state.witnessEffects && state.witnessEffects.terribleBodybuilder) {
        skipState = Object.assign({}, skipState, {
          player: Object.assign({}, skipState.player, { shield: skipState.player.shield + 2 }),
          combatLog: [{ text: 'You walk away. The muscles approve. +2 shield.', type: 'system' }],
        });
      }
      return skipState;
    }

    case 'WITNESS_RESPOND': {
      var w = state.pendingWitness;
      if (!w) return state;
      var wasEncountered = state.witnessesEncountered.indexOf(w.id) !== -1;
      var isActive = state.witnessEffects[w.id];
      var accepted = action.accepted;
      var newEffects = Object.assign({}, state.witnessEffects);
      if (wasEncountered && isActive) {
        // Re-encounter with active effect: "Turn it off" means accepted = true → disable
        newEffects[w.id] = !accepted;
      } else {
        newEffects[w.id] = !!accepted;
      }
      var newEncountered = wasEncountered
        ? state.witnessesEncountered
        : state.witnessesEncountered.concat([w.id]);
      return Object.assign({}, state, {
        witnessEffects: newEffects,
        witnessesEncountered: newEncountered,
        pendingWitness: null,
        exploreOutcome: null,
        phase: 'action_select',
      });
    }

    case 'RESTART':
      return Object.assign({}, initialState);

    default:
      return state;
  }
}
