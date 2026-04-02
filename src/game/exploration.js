// Depends on: enemies.js (spawnEnemy), combatLog.js (logEntry),
//             items.js (rollLoot, applyItem, getLootChance)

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
  });
}

// Called each time the player clicks "Keep Exploring Further".
function resolveExploreStep(state) {
  var nextStep = state.exploreStep + 1;

  // Still more corridor to walk
  if (nextStep < state.exploreSteps) {
    return Object.assign({}, state, { exploreStep: nextStep });
  }

  // Last step done — reveal the pre-rolled outcome
  var outcome = state.exploreOutcome;
  var clean = {
    exploreSteps: 0,
    exploreStep: 0,
    exploreScenes: [],
    exploreOutcome: null,
  };

  if (outcome.type === 'loot') {
    return Object.assign({}, state, clean, {
      phase: 'loot',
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
    combatLog: [logEntry('combat_start', { enemy: outcome.enemy.name })],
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

  if (Math.random() < 0.20) {
    var enemy = spawnEnemy(state.depth, false);
    return Object.assign({}, state, {
      player: newPlayer,
      phase: 'combat',
      currentEnemy: enemy,
      isBoss: false,
      bossState: {},
      combatLog: [restLog, logEntry('rest_ambush', { enemy: enemy.name })],
      playerDebuffs: [],
      enemyDebuffs: [],
      isAmbush: true,
    });
  }

  return Object.assign({}, state, { player: newPlayer, combatLog: [restLog] });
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
        lootItem: null,
        phase: 'action_select',
        combatLog: [{ text: 'The compartment opens. Two items claimed. Greed rewarded, this time.', type: 'combat_end' }],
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
