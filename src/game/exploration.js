// Depends on: enemies.js (spawnEnemy), combatLog.js (logEntry),
//             items.js (rollLoot, applyItem, getExploreOdds), combat.js (readyShield)

var CORRIDOR_IMGS = [
  'Assets/Exploration corridors/Corridor 1.png',
  'Assets/Exploration corridors/Corridor 2.png',
  'Assets/Exploration corridors/Corridor 3.png',
  'Assets/Exploration corridors/Corridor 4.png',
  'Assets/Exploration corridors/Corridor 10.png',
  'Assets/Exploration corridors/Corridor 11.png',
  'Assets/Exploration corridors/Corridor 12.png',
  'Assets/Exploration corridors/Corridor 13.png',
  'Assets/Exploration corridors/Corridor 14.png',
  'Assets/Exploration corridors/Corridor 15.png',
  'Assets/Exploration corridors/Corridor 16.png',
  'Assets/Exploration corridors/Corridor 17.png',
  'Assets/Exploration corridors/Corridor 18.png',
  'Assets/Exploration corridors/Corridor 19.png',
  'Assets/Exploration corridors/Corridor 20.png',
  'Assets/Exploration corridors/Corridor 21.png',
  'Assets/Exploration corridors/Corridor 22.png',
  'Assets/Exploration corridors/Corridor 23.png',
  'Assets/Exploration corridors/Corridor 24.png',
  'Assets/Exploration corridors/Corridor 25.png',
  'Assets/Exploration corridors/Corridor 26.png',
  'Assets/Exploration corridors/Corridor 27.png',
  'Assets/Exploration corridors/Corridor 31.png',
  'Assets/Exploration corridors/Corridor 32.png',
  'Assets/Exploration corridors/Corridor 33.png',
  'Assets/Exploration corridors/Corridor 34.png',
  'Assets/Exploration corridors/Corridor 35.png',
  'Assets/Exploration corridors/Corridor 36.png',
  'Assets/Exploration corridors/Corridor 37.png',
  'Assets/Exploration corridors/Corridor 38.png',
  'Assets/Exploration corridors/Corridor 39.png',
  'Assets/Exploration corridors/Corridor 40.png',
  'Assets/Exploration corridors/Corridor 41.png',
  'Assets/Exploration corridors/Corridor 42.png',
];

var CHEST_IMGS = [
  'Assets/Chests/Chest.png',   'Assets/Chests/Chest 2.png', 'Assets/Chests/Chest 3.png',
  'Assets/Chests/Chest 4.png', 'Assets/Chests/Chest 5.png', 'Assets/Chests/Chest 6.png',
  'Assets/Chests/Chest 7.png', 'Assets/Chests/Chest 8.png',
];
function pickChestImage() { return CHEST_IMGS[Math.floor(Math.random() * CHEST_IMGS.length)]; }

var REVEAL_LOOT = [
  'Your wandering pays off. A chest sits against the wall, untouched. Who left it here?',
  'Something glints in the torchlight. A chest. Dusty. Suspicious. Yours.',
  'The corridor ends in a small alcove. A chest, alone and waiting. For you, apparently.',
  'You almost trip over it — a chest, half-buried in debris. Today, luck. Tomorrow, probably not.',
  'There it is. A chest. The dungeon offers no explanation. You offer no complaints.',
  'A chest, wedged between two crumbling pillars. You didn\'t expect this. It did.',
];

var REVEAL_COMBAT = [
  'Your wandering was heard. By something hungry. It\'s here now.',
  'The shadows shift. Deliberately. It noticed you first.',
  'You round the corner. Something is already there. It is not pleased to see you.',
  'A sound behind you. Then in front of you. Then all around you. You have company.',
  'The dungeon had other plans for this corridor. So did the thing that lives in it.',
  'You find nothing. Nothing finds you back. It has teeth.',
  'The torchlight reveals a shape. The shape reveals a problem.',
];

var CORRIDOR_SCENES = [
  { emoji: '🕯',  text: 'The corridor stretches ahead. Something drips in the dark.' },
  { emoji: '🦇',  text: 'A bat skitters overhead. You duck. It doesn\'t help.' },
  { emoji: '💀',  text: 'Bones crunch underfoot. You try not to think about it.' },
  { emoji: '🕸',  text: 'Cobwebs brush your face. Whatever made them isn\'t here. Probably.' },
  { emoji: '🗝',  text: 'An old key lies on the ground. Useless. You note it anyway.' },
  { emoji: '🪨',  text: 'The walls narrow. The ceiling sags. You keep moving.' },
  { emoji: '🩸',  text: 'Something is smeared on the wall. You don\'t stop to read it.' },
  { emoji: '👁',  text: 'You feel watched. You keep walking. That doesn\'t help.' },
  { emoji: '🚪',  text: 'A locked door. Another passage branches off. You press forward.' },
  { emoji: '⚰️', text: 'A coffin propped against the wall. It shifts slightly. You quicken your pace.' },
  { emoji: '🌑',  text: 'The torch dims. Darkness presses in from all sides.' },
  { emoji: '🗡',  text: 'A broken sword on the floor. Someone came this way. They didn\'t come back.' },
  { emoji: '🔦',  text: 'A faint light ahead. Or maybe behind. Hard to tell down here.' },
  { emoji: '🧱',  text: 'A dead end. No — a passage, hidden in shadow. You squeeze through.' },
  { emoji: '🪤',  text: 'A sprung trap. Still fresh. Something triggered it recently.' },
  { emoji: '🫀',  text: 'The air smells wrong. You breathe through your mouth.' },
  { emoji: '🕳',  text: 'A pit in the floor. You step around it. The dungeon feels almost considerate.' },
  { emoji: '☠️', text: 'A skull stares at you from a niche in the wall. You stare back. It wins.' },
];

function resolveExplore(state) {
  var odds = getExploreOdds(state);

  // Pick 2-5 corridor scenes (shuffle pool, take first N, no repeats)
  var steps = 2 + Math.floor(Math.random() * 4);
  var shuffled = CORRIDOR_SCENES.slice().sort(function() { return Math.random() - 0.5; });
  var scenes = shuffled.slice(0, steps);

  // Single three-way roll: witness | loot | combat.
  var r = Math.random();
  var outcome = null;
  var pendingWitness = null;

  if (r < odds.witness) {
    pendingWitness = pickWitness();
  } else if (r < odds.witness + odds.loot) {
    outcome = { type: 'loot', item: rollLoot(state.depth, null, state.player), chestImage: pickChestImage() };
  } else {
    var enemy = spawnEnemy(state.depth, false);
    if (state.witnessEffects && state.witnessEffects.slimyLawyer) {
      enemy = Object.assign({}, enemy, { hp: enemy.hp + 1, maxHp: enemy.maxHp + 1 });
    }
    outcome = { type: 'combat', enemy: enemy };
  }

  // Build a shuffled-then-cycled corridor image sequence for this run.
  // Shuffle the full pool and tile it enough to cover all steps — no sequential order.
  var shuffledCorridors = CORRIDOR_IMGS.slice().sort(function() { return Math.random() - 0.5; });
  var corridorImages = [];
  for (var ci = 0; ci < steps; ci++) {
    corridorImages.push(shuffledCorridors[ci % shuffledCorridors.length]);
  }

  return Object.assign({}, state, {
    phase: 'exploring',
    exploreSteps: steps,
    exploreStep: 0,
    exploreScenes: scenes,
    exploreCorridorImages: corridorImages,
    exploreOutcome: outcome,
    pendingWitness: pendingWitness,
    combatLog: [],
    consecutiveRests: 0, // exploring resets the ambush growth
    bodybuilderNextRestPenalty: false,
  });
}

// Called each time the player clicks "Keep Exploring Further".
function resolveExploreStep(state) {
  var nextStep = state.exploreStep + 1;

  // Still more corridor to walk
  if (nextStep < state.exploreSteps) {
    return Object.assign({}, state, { exploreStep: nextStep });
  }

  // Last step done — check for a witness encounter first
  if (state.pendingWitness) {
    return Object.assign({}, state, { exploreStep: nextStep, phase: 'witness' });
  }

  // Show the reveal screen before the actual outcome
  var outcome = state.exploreOutcome;
  var pool = outcome.type === 'loot' ? REVEAL_LOOT : REVEAL_COMBAT;
  var revealText = pool[Math.floor(Math.random() * pool.length)];

  return Object.assign({}, state, {
    exploreStep: nextStep,
    phase: 'explore_reveal',
    exploreRevealText: revealText,
  });
}

// Called when the player clicks the confirm button on the reveal screen.
function resolveExploreCommit(state) {
  var outcome = state.exploreOutcome;
  var clean = {
    exploreSteps: 0,
    exploreStep: 0,
    exploreScenes: [],
    exploreCorridorImages: [],
    exploreOutcome: null,
    exploreRevealText: '',
  };

  if (outcome.type === 'loot') {
    // Pre-cast buffs (spell, invisibility) are wasted — no fight to use them on.
    var playerNoBuff = Object.assign({}, state.player, {
      buffs: Object.assign({}, state.player.buffs, { spellActive: false, invisibilityActive: false }),
    });
    var chestCoins = _coinReward(state.depth, 'big');
    return Object.assign({}, state, clean, {
      phase: 'loot',
      player: playerNoBuff,
      lootItem: outcome.item,
      lootStep: 'chest',
      currentChestImage: outcome.chestImage || null,
      combatLog: [],
      lootModifier: (state.lootModifier || 0) + BALANCE.loot.perChest,
      chestCoins: chestCoins,
      lastCoinsEarned: chestCoins,
    });
  }

  return Object.assign({}, state, clean, {
    phase: 'combat',
    player: readyShield(state.player),
    currentEnemy: outcome.enemy,
    isBoss: false,
    bossState: {},
    combatLog: [logEntry('combat_start', { enemy: outcome.enemy.name, enemyId: outcome.enemy.id })],
    playerDebuffs: [],
    enemyDebuffs: [],
    isAmbush: false,
    combatRound: 0,
    combatSource: 'explore',
  });
}

// Weighted 0-3 mana roll: 0=25%, 1=40%, 2=25%, 3=10%
function _rollRestMana() {
  var r = Math.random();
  if (r < 0.25) return 0;
  if (r < 0.65) return 1;
  if (r < 0.90) return 2;
  return 3;
}

// Ambush chance of the next rest: grows with every rest in a row, caps at 60%.
// Lich effect reduces growth from 10% to 8% per rest.
// Bodybuilder penalty adds a flat +10% on the next rest after drinking the fountain.
function getAmbushChance(state) {
  var growth = (state.witnessEffects && state.witnessEffects.knowableLich) ? 0.08 : 0.10;
  var bodybuilderBonus = state.bodybuilderNextRestPenalty ? 0.10 : 0;
  return oddsAgainst(state.player, Math.min(0.60, ((state.consecutiveRests || 0) + 1) * growth + bodybuilderBonus));
}

function resolveRest(state) {
  var healAmt = Math.max(1, Math.floor(state.player.maxHp * BALANCE.restHeal));
  var newHp   = Math.min(state.player.maxHp,   state.player.hp   + healAmt);
  var newMana = Math.min(state.player.maxMana, state.player.mana + _rollRestMana());
  var newPlayer = Object.assign({}, state.player, {
    hp: newHp,
    mana: newMana,
    buffs: Object.assign({}, state.player.buffs, { spellActive: false, invisibilityActive: false }),
  });
  var restLog = logEntry('rest', { hp: newHp - state.player.hp, mana: newMana - state.player.mana });

  var newConsecutiveRests = (state.consecutiveRests || 0) + 1;
  var ambushChance = getAmbushChance(state);

  if (Math.random() < ambushChance) {
    var enemy = spawnEnemy(state.depth, false);
    if (state.witnessEffects && state.witnessEffects.slimyLawyer) {
      enemy = Object.assign({}, enemy, { hp: enemy.hp + 1, maxHp: enemy.maxHp + 1 });
    }
    return Object.assign({}, state, {
      player: readyShield(newPlayer),
      phase: 'combat',
      currentEnemy: enemy,
      isBoss: false,
      bossState: {},
      combatLog: [restLog, logEntry('rest_ambush', { enemy: enemy.name, enemyId: enemy.id })],
      playerDebuffs: [],
      enemyDebuffs: [],
      isAmbush: true,
      combatRound: 0,
      consecutiveRests: 0,
      bodybuilderNextRestPenalty: false,
      combatSource: 'rest',
    });
  }

  return Object.assign({}, state, {
    player: newPlayer,
    combatLog: [restLog],
    consecutiveRests: newConsecutiveRests,
  });
}

function _takeChestCoins(state) {
  return Object.assign({}, state, { coins: (state.coins || 0) + state.chestCoins, chestCoins: 0 });
}

function resolveChestLeave(state) {
  return Object.assign({}, _takeChestCoins(state), {
    lootedItems: [state.lootItem],
    lootRevealTrap: false,
    lootStep: 'reveal',
  });
}

function resolveChestOpenCompartment(state) {
  var originalItem = state.lootItem;
  var successChance = getCompartmentChance(state.player, state.witnessEffects);

  if (Math.random() < successChance) {
    var bonusItem = rollLoot(state.depth, originalItem, state.player);
    return Object.assign({}, state, {
      lootedItems: [originalItem, bonusItem],
      lootRevealTrap: false,
      lootStep: 'reveal',
    });
  }

  var all = Math.random() < oddsAgainst(state.player, BALANCE.trap.allCoinsChance);
  return Object.assign({}, state, {
    chestCoins: all ? 0 : Math.floor(state.chestCoins * Math.random() * BALANCE.trap.maxCoinsKept),
    lootedItems: [],
    lootRevealTrap: true,
    lootStep: 'reveal',
  });
}

// Called after the reveal screen to apply lootedItems one by one.
// Auto-equips items whose slot is free; stops at the first item needing a decision.
// Cursed luck items always ask, because wearing them has a price.
function processLootedItems(state) {
  var items = state.lootedItems.slice();
  var player = state.player;
  var logs = [];

  while (items.length > 0) {
    var item = items[0];
    if (!player.equipment[item.slot] && !item.cursed) {
      player = applyItem(player, item);
      logs.push({ text: item.name + ' equipped.', type: 'system' });
      items.shift();
    } else {
      return Object.assign({}, state, {
        player: player,
        lootedItems: items.slice(1),
        lootItem: item,
        lootStep: 'equip',
        combatLog: logs,
      });
    }
  }

  return Object.assign({}, state, {
    player: player,
    lootedItems: [],
    lootItem: null,
    lootStep: 'chest',
    phase: 'action_select',
    combatLog: logs.concat([logEntry('loot_scent', {})]),
  });
}
