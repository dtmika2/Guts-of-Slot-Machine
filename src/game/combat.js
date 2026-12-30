// Depends on: balance.js, combatLog.js (logEntry), items.js (cursedCount, oddsFor, oddsAgainst)

function _coinReward(depth, size) {
  if (size === 'big')    return 18 + depth * 5 + Math.floor(Math.random() * (8  + depth * 2));
  if (size === 'medium') return 8  + depth * 3 + Math.floor(Math.random() * (4  + depth * 3));
  return 2 + depth * 2 + Math.floor(Math.random() * (7 + depth * 4)); // small
}

function _hasDebuff(debuffs, type) {
  return Array.isArray(debuffs) && debuffs.indexOf(type) !== -1;
}

// Remembered on the enemy when the debuff lands, so it survives the item breaking mid-fight.
function _enemyDebuffStrengthOf(enemy, debuffType) {
  return enemy.debuffStrengths[debuffType];
}

// Self-effect only: boosts the holder's own outgoing damage based on their own missing HP.
// No bonus above 80% HP remaining; ramps linearly to `strength` by 20% HP remaining, then flat.
function _masochismMultiplier(hp, maxHp, strength) {
  var missingPct = maxHp > 0 ? (maxHp - hp) / maxHp : 0;
  var deadzone = 0.20, cap = 0.80;
  var growth = Math.max(0, Math.min(1, (missingPct - deadzone) / (cap - deadzone)));
  return 1 + growth * (strength - 1);
}

function _applyDamage(target, rawDamage) {
  var dmg = rawDamage;
  var shield = target.shield || 0;
  var hp = target.hp;
  var shieldAbsorbed = 0;
  var hpDamageDealt = 0;

  if (shield >= dmg) {
    shield -= dmg;
    shieldAbsorbed = dmg;
  } else {
    shieldAbsorbed = shield;
    hpDamageDealt = dmg - shield;
    shield = 0;
    hp = Math.max(0, hp - hpDamageDealt);
  }
  return { target: Object.assign({}, target, { hp: hp, shield: shield }), hpDamageDealt: hpDamageDealt, shieldAbsorbed: shieldAbsorbed };
}

// ─── Gear wear ──────────────────────────────────────────────────────────────

// Takes `amount` durability off the given slots. Items at zero are destroyed.
// Shields are skipped: their points are their durability (see _breakShieldIfEmpty).
function _wearGear(player, slots, amount, log) {
  var equipment = Object.assign({}, player.equipment);
  slots.forEach(function(slot) {
    var item = equipment[slot];
    if (!item || slot === 'shield') return;
    var left = item.durability - amount;
    if (left > 0) {
      equipment[slot] = Object.assign({}, item, { durability: left });
    } else {
      equipment[slot] = null;
      log.push(logEntry('item_broken', { item: item.name }));
    }
  });
  return Object.assign({}, player, { equipment: equipment });
}

function _breakShieldIfEmpty(player, log) {
  var item = player.equipment && player.equipment.shield;
  if (!item || item.broken || player.shield > 0) return player;
  log.push(logEntry('shield_broken', { item: item.name }));
  return Object.assign({}, player, {
    equipment: Object.assign({}, player.equipment, { shield: Object.assign({}, item, { broken: true }) }),
  });
}

// Called when any fight starts: a broken shield still offers its minimum points.
function readyShield(player) {
  var item = player.equipment && player.equipment.shield;
  if (!item || !item.broken) return player;
  return Object.assign({}, player, { shield: Math.max(player.shield, BALANCE.brokenShieldPoints[item.tier]) });
}

// ─── Shared round pieces (also used by bossFight.js) ────────────────────────

function _consumeInvisibility(state, log) {
  log.push(logEntry('invisibility_strike', {}));
  return Object.assign({}, state, {
    player: Object.assign({}, state.player, {
      buffs: Object.assign({}, state.player.buffs, { invisibilityActive: false }),
    }),
    isAmbush: false,
  });
}

function _tickPlayerPoison(s, log) {
  if (!_hasDebuff(s.playerDebuffs, 'poison')) return s;
  var dmg = enemyDebuffStrength('poison', s.depth);
  log.push(logEntry('poison_tick_player', { damage: dmg }));
  return Object.assign({}, s, { player: Object.assign({}, s.player, { hp: Math.max(0, s.player.hp - dmg) }) });
}

function _tickEnemyPoison(s, log) {
  if (!_hasDebuff(s.enemyDebuffs, 'poison')) return s;
  var dmg = _enemyDebuffStrengthOf(s.currentEnemy, 'poison');
  log.push(logEntry('poison_tick_enemy', { enemy: s.currentEnemy.name, damage: dmg }));
  return Object.assign({}, s, { currentEnemy: Object.assign({}, s.currentEnemy, { hp: Math.max(0, s.currentEnemy.hp - dmg) }) });
}

function _gameOver(s, log) {
  log.push(logEntry('death', {}));
  return Object.assign({}, s, { combatLog: s.combatLog.concat(log), phase: 'game_over' });
}

// Damage of the player's next attack, before any dice are rolled. Also used by the screens.
function getAttackDamage(state) {
  var player = state.player, gear = player.equipment || {};
  var dmg = player.baseDamage + (gear.weapon ? gear.weapon.bonusDamage : 0);
  if (state.witnessEffects && state.witnessEffects.ironGiant && gear.weapon) dmg += 2;

  var frightened = _hasDebuff(state.playerDebuffs, 'fear');
  if (frightened) dmg = Math.max(1, Math.round(dmg * enemyDebuffStrength('fear', state.depth)));

  var masochism = false;
  if (gear.weaponBuff && gear.weaponBuff.debuffType === 'masochism') {
    var moMult = _masochismMultiplier(player.hp, player.maxHp, gear.weaponBuff.debuffStrength);
    masochism = moMult > 1;
    if (masochism) dmg = Math.round(dmg * moMult);
  }

  if (player.buffs.spellActive) dmg = Math.round(dmg * getSpellMult(state));
  return { damage: dmg, frightened: frightened, masochism: masochism };
}

function getSpellMult(state) {
  return (state.witnessEffects && state.witnessEffects.bigHeadedBoy) ? 1.2 : 1.5;
}

// Damage of the enemy's next attack, before any dice are rolled. Also used by the screens.
function getEnemyDamage(state, damageMult) {
  var enemy = state.currentEnemy;
  var dmg = Math.round(((enemy.currentDamage !== undefined) ? enemy.currentDamage : enemy.damage) * (damageMult || 1));
  if (_hasDebuff(state.enemyDebuffs, 'fear')) dmg = Math.floor(dmg * _enemyDebuffStrengthOf(enemy, 'fear'));
  // Innate enemy trait (the Goat): its own missing HP boosts its own damage.
  if (enemy.masochismStrength) {
    var moMult = _masochismMultiplier(enemy.hp, enemy.maxHp, enemy.masochismStrength);
    if (moMult > 1) dmg = Math.ceil(dmg * moMult - .001); // up, or the small hits of the first depths would never grow
  }
  return dmg;
}

function _resolvePlayerTurn(state, damageMult) {
  damageMult = damageMult || 1;
  var player = state.player;
  var currentEnemy = state.currentEnemy;
  var playerDebuffs = state.playerDebuffs;
  var enemyDebuffs = state.enemyDebuffs;
  var log = [];

  if (_hasDebuff(playerDebuffs, 'darkMagic')
      && Math.random() < oddsAgainst(player, enemyDebuffStrength('darkMagic', state.depth))) {
    log.push(logEntry('dark_magic_skip_player', {}));
    return { state: state, log: log };
  }

  var attack = getAttackDamage(state);
  var dmg = attack.damage;
  if (attack.frightened) log.push(logEntry('fear_active', {}));
  if (attack.masochism) log.push(logEntry('masochism_active', {}));
  var weaponBuff = player.equipment && player.equipment.weaponBuff;
  var spellFired = player.buffs.spellActive;

  var gloveChance = (player.equipment && player.equipment.gloves) ? player.equipment.gloves.doubleAttackChance : 0;
  if (gloveChance > 0 && Math.random() < oddsFor(player, gloveChance)) {
    dmg = dmg * 2;
    log.push(logEntry('double_attack', {}));
  }

  if (damageMult !== 1) dmg = Math.round(dmg * damageMult);

  if (Math.random() < oddsAgainst(player, currentEnemy.dodgeChance)) {
    log.push(logEntry('enemy_dodge', { enemy: currentEnemy.name }));
    var p1 = spellFired ? Object.assign({}, player, { buffs: Object.assign({}, player.buffs, { spellActive: false }) }) : player;
    return { state: Object.assign({}, state, { player: p1 }), log: log };
  }

  var res = _applyDamage(currentEnemy, dmg);
  var updatedEnemy = res.target;
  var hpDamageDealt = res.hpDamageDealt;
  var shieldAbsorbed = res.shieldAbsorbed;

  var loggedDamage = hpDamageDealt + shieldAbsorbed;
  if (shieldAbsorbed > 0 && hpDamageDealt === 0) log.push(logEntry('shield_absorb_enemy', { damage: shieldAbsorbed }));
  log.push(logEntry(spellFired ? 'player_spell_hit' : 'player_hit', { enemy: currentEnemy.name, damage: loggedDamage, enemyId: currentEnemy.id }));

  var newEnemyDebuffs = enemyDebuffs.slice();
  if (hpDamageDealt > 0 && weaponBuff && weaponBuff.debuffType !== 'masochism'
      && newEnemyDebuffs.indexOf(weaponBuff.debuffType) === -1) {
    newEnemyDebuffs.push(weaponBuff.debuffType);
    var strengths = Object.assign({}, updatedEnemy.debuffStrengths);
    strengths[weaponBuff.debuffType] = weaponBuff.debuffStrength;
    updatedEnemy = Object.assign({}, updatedEnemy, { debuffStrengths: strengths });
  }

  var p2 = spellFired ? Object.assign({}, player, { buffs: Object.assign({}, player.buffs, { spellActive: false }) }) : Object.assign({}, player);

  var talisman = player.equipment && player.equipment.talisman;
  if (talisman && loggedDamage > 0) {
    var progress = (p2.talismanProgress || 0) + loggedDamage;
    var gainedMana = 0;
    while (progress >= talisman.manaPerDamage) {
      progress -= talisman.manaPerDamage;
      gainedMana++;
    }
    p2 = Object.assign({}, p2, {
      talismanProgress: progress,
      mana: Math.min(p2.maxMana, p2.mana + gainedMana),
    });
  }

  return {
    state: Object.assign({}, state, { player: p2, currentEnemy: updatedEnemy, enemyDebuffs: newEnemyDebuffs }),
    log: log,
  };
}

function _resolveEnemyTurn(state, damageMult) {
  var player = state.player;
  var currentEnemy = state.currentEnemy;
  var playerDebuffs = state.playerDebuffs;
  var log = [];

  if (_hasDebuff(state.enemyDebuffs, 'darkMagic')
      && Math.random() < oddsFor(player, _enemyDebuffStrengthOf(currentEnemy, 'darkMagic'))) {
    log.push(logEntry('dark_magic_skip_enemy', { enemy: currentEnemy.name }));
    return { state: state, log: log };
  }

  var dmg = getEnemyDamage(state, damageMult);

  var dodgeChance = (player.equipment && player.equipment.shoes) ? player.equipment.shoes.dodgeChance : 0;

  if (Math.random() < oddsFor(player, dodgeChance)) {
    log.push(logEntry('player_dodge', { enemy: currentEnemy.name }));
    return { state: state, log: log };
  }

  // Repossessor: he goes either for the player or for some of their items at once
  if (currentEnemy.gearWear) {
    var worn = Object.keys(player.equipment).filter(function(k) { return k !== 'shield' && player.equipment[k]; });
    if (worn.length > 0 && Math.random() >= oddsAgainst(player, BALANCE.repo.hitChance)) {
      var hit = [];
      while (hit.length < BALANCE.repo.gearItems && worn.length > 0) hit.push(worn.splice(Math.floor(Math.random() * worn.length), 1)[0]);
      log.push(logEntry('gear_worn', { items: hit.map(function(k) { return player.equipment[k].name; }), amount: currentEnemy.gearWear }));
      return { state: Object.assign({}, state, { player: _wearGear(player, hit, currentEnemy.gearWear, log) }), log: log };
    }
  }

  var res = _applyDamage(player, dmg);
  var updatedPlayer = res.target;
  var hpDamageDealt = res.hpDamageDealt;
  var shieldAbsorbed = res.shieldAbsorbed;

  var loggedDamage = hpDamageDealt + shieldAbsorbed;
  if (shieldAbsorbed > 0 && hpDamageDealt === 0) log.push(logEntry('shield_absorb_player', { damage: shieldAbsorbed }));
  log.push(logEntry('enemy_hit', { enemy: currentEnemy.name, damage: loggedDamage, enemyId: currentEnemy.id }));
  if (shieldAbsorbed > 0) updatedPlayer = _breakShieldIfEmpty(updatedPlayer, log);

  var newPlayerDebuffs = playerDebuffs.slice();
  if (hpDamageDealt > 0 && currentEnemy.debuffOnHit && newPlayerDebuffs.indexOf(currentEnemy.debuffOnHit) === -1) {
    newPlayerDebuffs.push(currentEnemy.debuffOnHit);
  }

  // Iron Giant: all enemies have 20% chance to apply Fear on a hit that deals HP damage
  if (state.witnessEffects && state.witnessEffects.ironGiant
      && hpDamageDealt > 0
      && Math.random() < oddsAgainst(player, 0.20)
      && newPlayerDebuffs.indexOf('fear') === -1) {
    newPlayerDebuffs.push('fear');
  }

  return {
    state: Object.assign({}, state, { player: updatedPlayer, playerDebuffs: newPlayerDebuffs }),
    log: log,
  };
}

// ─── Fight endings ──────────────────────────────────────────────────────────

// Passing a doorman (by force or by agreement): deeper, tougher, and the loot odds start over.
function _advanceDepth(s, log) {
  var newDepth = s.depth + 1;
  var step = Math.max(1, 5 - Math.floor(newDepth / 5));
  var newMaxHp = s.player.maxHp + step;
  log.push(logEntry('depth_hp_gain', { gain: step, maxHp: newMaxHp }));
  return Object.assign({}, s, {
    depth: newDepth,
    lootModifier: 0,
    player: Object.assign({}, s.player, { maxHp: newMaxHp, hp: Math.min(newMaxHp, s.player.hp + step) }),
  });
}

function _endFight(s, log, before, extra) {
  var coinSize = before.isBoss || before.combatSource === 'rest' ? 'small' : 'medium';
  var earned = _coinReward(before.depth, coinSize);
  return clearCombatDebuffs(Object.assign({}, s, {
    combatLog: s.combatLog.concat(log),
    phase: 'combat_win',
    pendingPhase: before.isBoss ? 'fountain' : 'action_select',
    defeatedEnemy: before.currentEnemy,
    currentEnemy: null,
    isBoss: false,
    bossState: {},
    coins: (s.coins || 0) + earned,
    lastCoinsEarned: earned,
  }, extra));
}

function _combatVictory(s, log) {
  var next = s;
  if (s.isBoss) {
    log.push(logEntry('boss_defeated', { enemy: s.currentEnemy.name, enemyId: s.currentEnemy.id, depth: s.depth + 1 }));
    next = _advanceDepth(s, log);
  } else {
    log.push(logEntry('combat_end', { enemy: s.currentEnemy.name, enemyId: s.currentEnemy.id }));
    if (s.combatSource === 'explore') {
      next = Object.assign({}, s, { lootModifier: (s.lootModifier || 0) + BALANCE.loot.perCombat });
      log.push(logEntry('loot_closer', {}));
    }
  }
  return _endFight(next, log, s, { peacefulWin: false });
}

// The doorman steps aside without dying. Same rewards as beating him.
function _passDoorPeacefully(s, log) {
  return _endFight(_advanceDepth(s, log), log, s, { peacefulWin: true });
}

// opts.playerDamageMult / opts.enemyDamageMult — damage multipliers for this round
// opts.skipEnemyTurn — the enemy does not strike back this round
// opts.wear — this is a direct attack, so it wears gear down when fighting a doorman
function resolveRound(state, opts) {
  opts = opts || {};
  var invisible = state.player.buffs.invisibilityActive;

  // Ambush: enemy gets one free attack before the player's first turn
  if (state.isAmbush && !invisible) {
    var s0 = Object.assign({}, state, { isAmbush: false });
    var et0 = _resolveEnemyTurn(s0);
    s0 = et0.state;
    var log0 = [{ type: 'round_divider', round: 'ambush' }].concat(et0.log);
    if (s0.player.hp <= 0) return _gameOver(s0, log0);
    return Object.assign({}, s0, { combatLog: s0.combatLog.concat(log0) });
  }

  var curRound = state.combatRound || 0;
  var log = [{ type: 'round_divider', round: curRound }];
  var s = invisible ? _consumeInvisibility(state, log) : state;

  s = _tickPlayerPoison(s, log);
  if (s.player.hp <= 0) return _gameOver(s, log);

  // Player attacks
  var poisoned = _hasDebuff(s.enemyDebuffs, 'poison');
  var pt = _resolvePlayerTurn(s, opts.playerDamageMult);
  s = pt.state;
  log = log.concat(pt.log);

  if (opts.wear && s.isBoss) {
    s = Object.assign({}, s, { player: _wearGear(s.player, Object.keys(s.player.equipment), 1, log) });
  }

  if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);

  // The hit that poisons the enemy only does that. It first bites in the next round, or it would just be extra damage.
  if (poisoned) s = _tickEnemyPoison(s, log);
  if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);

  // Enemy attacks (not if the player struck unseen, or the Moose has no limbs left)
  var collapsed = s.isBoss && s.bossState && s.bossState.mooseCollapsed;
  if (!invisible && !opts.skipEnemyTurn && !collapsed) {
    var et = _resolveEnemyTurn(s, opts.enemyDamageMult);
    s = et.state;
    log = log.concat(et.log);
    if (s.player.hp <= 0) return _gameOver(s, log);
  }

  // The Thing hits harder every round (unless frozen by looking at it)
  if (s.currentEnemy.id === 'thing' && !invisible) {
    if (s.bossState && s.bossState.rampFrozenRounds > 0) {
      s = Object.assign({}, s, { bossState: Object.assign({}, s.bossState, { rampFrozenRounds: s.bossState.rampFrozenRounds - 1 }) });
    } else {
      s = Object.assign({}, s, { currentEnemy: Object.assign({}, s.currentEnemy, { currentDamage: s.currentEnemy.currentDamage + s.currentEnemy.ramp }) });
    }
  }

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log), combatRound: curRound + 1 });
}

function clearCombatDebuffs(state) {
  return Object.assign({}, state, { playerDebuffs: [], enemyDebuffs: [] });
}

// Wording for a debuff the player is suffering from, at this depth's strength.
function playerDebuffText(type, depth) {
  var v = enemyDebuffStrength(type, depth);
  if (type === 'poison')    return 'you lose ' + v + ' HP every round';
  if (type === 'darkMagic') return Math.round(v * 100) + '% chance to lose each of your turns';
  if (type === 'fear')      return 'you deal ' + Math.round((1 - v) * 100) + '% less damage';
  return '';
}
