// Depends on: enemies.js (spawnEnemy), combatLog.js (logEntry),
//             items.js (rollLoot, applyItem, getLootChance)

function resolveExplore(state) {
  var lootChance = getLootChance(state.player);

  if (Math.random() < lootChance) {
    var item = rollLoot(state.depth);
    return Object.assign({}, state, {
      phase: 'loot',
      lootItem: item,
      lootStep: 'chest',
      combatLog: [],
    });
  }

  var enemy = spawnEnemy(state.depth, false);
  return Object.assign({}, state, {
    phase: 'combat',
    currentEnemy: enemy,
    isBoss: false,
    bossState: {},
    combatLog: [logEntry('combat_start', { enemy: enemy.name })],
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

  // 20% ambush: enemy gets a free first hit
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

// Player chooses "Leave it" — equip if slot empty, else prompt equip/discard.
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

  // Slot occupied — show equip/discard choice
  return Object.assign({}, state, { lootStep: 'equip' });
}

// Player chooses "Open hidden compartment" — 50/50.
function resolveChestOpenCompartment(state) {
  var originalItem = state.lootItem;

  if (Math.random() < 0.50) {
    // Success: auto-equip original, then decide on bonus
    var newPlayer = applyItem(state.player, originalItem);
    var bonusItem = rollLoot(state.depth);
    var bonusSlotOccupied = !!newPlayer.equipment[bonusItem.slot];

    if (!bonusSlotOccupied) {
      // Auto-equip bonus too — player got lucky twice
      newPlayer = applyItem(newPlayer, bonusItem);
      return Object.assign({}, state, {
        player: newPlayer,
        lootItem: null,
        phase: 'action_select',
        combatLog: [{ text: 'The compartment opens. Two items claimed. Greed rewarded, this time.', type: 'combat_end' }],
      });
    }

    // Bonus slot occupied — decide on bonus item
    return Object.assign({}, state, {
      player: newPlayer,
      lootItem: bonusItem,
      lootStep: 'equip',
      combatLog: [{ text: 'Compartment yields a bonus item. Original equipped. Choose the bonus.', type: 'combat_end' }],
    });
  }

  // Trap — original destroyed
  return Object.assign({}, state, {
    lootItem: null,
    phase: 'action_select',
    combatLog: [{ text: 'The trap springs. Your item crumbles to dust. Greed claimed it.', type: 'death' }],
  });
}
