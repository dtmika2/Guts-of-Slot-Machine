// Depends on: enemies.js (spawnEnemy), combatLog.js (logEntry),
//             items.js (rollLoot, applyItem, getLootChance)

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
  var lootChance = getLootChance(state.player);

  // Pick 2-5 corridor scenes (shuffle pool, take first N, no repeats)
  var steps = 2 + Math.floor(Math.random() * 4);
  var shuffled = CORRIDOR_SCENES.slice().sort(function() { return Math.random() - 0.5; });
  var scenes = shuffled.slice(0, steps);

  // Pre-roll the outcome now; reveal it only after all scenes are walked through
  var outcome;
  if (Math.random() < lootChance) {
    outcome = { type: 'loot', item: rollLoot(state.depth) };
  } else {
    outcome = { type: 'combat', enemy: spawnEnemy(state.depth, false) };
  }

  return Object.assign({}, state, {
    phase: 'exploring',
    exploreSteps: steps,
    exploreStep: 0,
    exploreScenes: scenes,
    exploreOutcome: outcome,
    combatLog: [],
    consecutiveRests: 0, // exploring resets the ambush growth
  });
}

// Called each time the player clicks "Keep Exploring Further".
function resolveExploreStep(state) {
  var nextStep = state.exploreStep + 1;

  // Still more corridor to walk
  if (nextStep < state.exploreSteps) {
    return Object.assign({}, state, { exploreStep: nextStep });
  }

  // Last step done — show the reveal screen before the actual outcome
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
    exploreOutcome: null,
    exploreRevealText: '',
  };

  if (outcome.type === 'loot') {
    // Pre-cast buffs (spell, invisibility) are wasted — no fight to use them on.
    var playerNoBuff = Object.assign({}, state.player, {
      buffs: Object.assign({}, state.player.buffs, { spellActive: false, invisibilityActive: false }),
    });
    return Object.assign({}, state, clean, {
      phase: 'loot',
      player: playerNoBuff,
      lootItem: outcome.item,
      lootStep: 'chest',
      combatLog: [],
    });
  }

  return Object.assign({}, state, clean, {
    phase: 'combat',
    currentEnemy: outcome.enemy,
    isBoss: false,
    bossState: {},
    combatLog: [logEntry('combat_start', { enemy: outcome.enemy.name, enemyId: outcome.enemy.id })],
    playerDebuffs: [],
    enemyDebuffs: [],
    isAmbush: false,
  });
}

function resolveRest(state) {
  var healAmt = Math.max(1, Math.floor(state.player.maxHp * 0.1));
  var newHp   = Math.min(state.player.maxHp,   state.player.hp   + healAmt);
  var newMana = Math.min(state.player.maxMana, state.player.mana + 2);
  var newPlayer = Object.assign({}, state.player, { hp: newHp, mana: newMana });
  var restLog = logEntry('rest', { hp: newHp - state.player.hp, mana: newMana - state.player.mana });

  // Ambush chance: starts at 10%, grows +10% per consecutive rest, caps at 60%.
  // Resets when the player explores or opens a door.
  var newConsecutiveRests = (state.consecutiveRests || 0) + 1;
  var ambushChance = Math.min(0.60, newConsecutiveRests * 0.10);

  if (Math.random() < ambushChance) {
    var enemy = spawnEnemy(state.depth, false);
    return Object.assign({}, state, {
      player: newPlayer,
      phase: 'combat',
      currentEnemy: enemy,
      isBoss: false,
      bossState: {},
      combatLog: [restLog, logEntry('rest_ambush', { enemy: enemy.name, enemyId: enemy.id })],
      playerDebuffs: [],
      enemyDebuffs: [],
      isAmbush: true,
      consecutiveRests: newConsecutiveRests,
    });
  }

  return Object.assign({}, state, {
    player: newPlayer,
    combatLog: [restLog],
    consecutiveRests: newConsecutiveRests,
  });
}

function resolveChestLeave(state) {
  var item = state.lootItem;
  var currentInSlot = state.player.equipment[item.slot];

  if (!currentInSlot) {
    var newPlayer = applyItem(state.player, item);
    return Object.assign({}, state, {
      player: newPlayer,
      lootItem: null,
      phase: 'action_select',
      combatLog: [{ text: item.name + ' equipped. A fine addition to your grim collection.', type: 'system' }],
    });
  }

  return Object.assign({}, state, { lootStep: 'equip' });
}

function resolveChestOpenCompartment(state) {
  var originalItem = state.lootItem;

  if (Math.random() < 0.50) {
    var newPlayer = applyItem(state.player, originalItem);
    var bonusItem = rollLoot(state.depth);
    var bonusSlotOccupied = !!newPlayer.equipment[bonusItem.slot];

    if (!bonusSlotOccupied) {
      newPlayer = applyItem(newPlayer, bonusItem);
      return Object.assign({}, state, {
        player: newPlayer,
        lootItem: bonusItem,
        lootStep: 'reveal',
        combatLog: [],
      });
    }

    return Object.assign({}, state, {
      player: newPlayer,
      lootItem: bonusItem,
      lootStep: 'equip',
      combatLog: [{ text: 'Compartment yields a bonus item. Original equipped. Choose the bonus.', type: 'combat_end' }],
    });
  }

  return Object.assign({}, state, {
    lootItem: null,
    phase: 'action_select',
    combatLog: [{ text: 'The trap springs. Your item crumbles to dust. Greed claimed it.', type: 'death' }],
  });
}
