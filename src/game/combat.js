// Depends on: combatLog.js (logEntry)

function _coinReward(depth, size) {
  if (size === 'big')    return 18 + depth * 5 + Math.floor(Math.random() * (8  + depth * 2));
  if (size === 'medium') return 8  + depth * 3 + Math.floor(Math.random() * (4  + depth * 3));
  return 2 + depth * 2 + Math.floor(Math.random() * (7 + depth * 4)); // small
}

function _hasDebuff(debuffs, type) {
  return Array.isArray(debuffs) && debuffs.indexOf(type) !== -1;
}

function _weaponBuffStrength(player, debuffType, fallback) {
  var wb = player.equipment && player.equipment.weaponBuff;
  return (wb && wb.debuffType === debuffType) ? wb.debuffStrength : fallback;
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

function _resolvePlayerTurn(state, damageMult) {
  damageMult = damageMult || 1;
  var player = state.player;
  var currentEnemy = state.currentEnemy;
  var playerDebuffs = state.playerDebuffs;
  var enemyDebuffs = state.enemyDebuffs;
  var log = [];

  if (_hasDebuff(playerDebuffs, 'darkMagic') && Math.random() < 0.01) {
    log.push(logEntry('dark_magic_skip_player', {}));
    return { state: state, log: log };
  }

  var weaponBonus = (player.equipment && player.equipment.weapon) ? player.equipment.weapon.bonusDamage : 0;
  var ironGiantBonus = (state.witnessEffects && state.witnessEffects.ironGiant && player.equipment && player.equipment.weapon) ? 2 : 0;
  var dmg = player.baseDamage + weaponBonus + ironGiantBonus;

  if (_hasDebuff(playerDebuffs, 'fear')) {
    dmg = Math.floor(dmg * 0.67);
    log.push(logEntry('fear_active', {}));
  }

  var weaponBuff = player.equipment && player.equipment.weaponBuff;
  if (weaponBuff && weaponBuff.debuffType === 'masochism') {
    var moMult = _masochismMultiplier(player.hp, player.maxHp, weaponBuff.debuffStrength);
    if (moMult > 1) {
      dmg = Math.round(dmg * moMult);
      log.push(logEntry('masochism_active', {}));
    }
  }

  var spellFired = false;
  if (player.buffs.spellActive) {
    var spellMult = (state.witnessEffects && state.witnessEffects.bigHeadedBoy) ? 1.2 : 1.5;
    dmg = Math.round(dmg * spellMult);
    spellFired = true;
  }

  var gloveChance = (player.equipment && player.equipment.gloves) ? player.equipment.gloves.doubleAttackChance : 0;
  if (gloveChance > 0 && Math.random() < gloveChance) {
    dmg = dmg * 2;
    log.push(logEntry('double_attack', {}));
  }

  if (damageMult !== 1) dmg = Math.round(dmg * damageMult);

  if (Math.random() < currentEnemy.dodgeChance) {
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
  damageMult = damageMult || 1;
  var player = state.player;
  var currentEnemy = state.currentEnemy;
  var playerDebuffs = state.playerDebuffs;
  var log = [];

  var darkMagicChance = _weaponBuffStrength(state.player, 'darkMagic', 0.01);
  if (_hasDebuff(state.enemyDebuffs, 'darkMagic') && Math.random() < darkMagicChance) {
    log.push(logEntry('dark_magic_skip_enemy', { enemy: currentEnemy.name }));
    return { state: state, log: log };
  }

  var dmg = Math.round(((currentEnemy.currentDamage !== undefined) ? currentEnemy.currentDamage : currentEnemy.damage) * damageMult);

  if (_hasDebuff(state.enemyDebuffs, 'fear')) {
    dmg = Math.floor(dmg * _weaponBuffStrength(state.player, 'fear', 0.67));
  }

  // Innate enemy trait, independent of the player's own masochism weaponBuff — no enemy
  // currently sets this, but it's a ready hook for a future "wounded enemy hits harder" type.
  if (currentEnemy.masochismStrength) {
    var enemyMoMult = _masochismMultiplier(currentEnemy.hp, currentEnemy.maxHp, currentEnemy.masochismStrength);
    if (enemyMoMult > 1) dmg = Math.round(dmg * enemyMoMult);
  }

  var dodgeChance = (player.equipment && player.equipment.shoes) ? player.equipment.shoes.dodgeChance : 0;

  if (Math.random() < dodgeChance) {
    log.push(logEntry('player_dodge', { enemy: currentEnemy.name }));
    return { state: state, log: log };
  }

  var res = _applyDamage(player, dmg);
  var updatedPlayer = res.target;
  var hpDamageDealt = res.hpDamageDealt;
  var shieldAbsorbed = res.shieldAbsorbed;

  var loggedDamage = hpDamageDealt + shieldAbsorbed;
  if (shieldAbsorbed > 0 && hpDamageDealt === 0) log.push(logEntry('shield_absorb_player', { damage: shieldAbsorbed }));
  log.push(logEntry('enemy_hit', { enemy: currentEnemy.name, damage: loggedDamage, enemyId: currentEnemy.id }));

  var newPlayerDebuffs = playerDebuffs.slice();
  if (hpDamageDealt > 0 && currentEnemy.debuffOnHit && newPlayerDebuffs.indexOf(currentEnemy.debuffOnHit) === -1) {
    newPlayerDebuffs.push(currentEnemy.debuffOnHit);
  }

  // Iron Giant: all enemies have 20% chance to apply Fear on a hit that deals HP damage
  if (state.witnessEffects && state.witnessEffects.ironGiant
      && hpDamageDealt > 0
      && Math.random() < 0.20
      && newPlayerDebuffs.indexOf('fear') === -1) {
    newPlayerDebuffs.push('fear');
  }

  return {
    state: Object.assign({}, state, { player: updatedPlayer, playerDebuffs: newPlayerDebuffs }),
    log: log,
  };
}

function _combatVictory(s, log) {
  var newDepth = s.isBoss ? s.depth + 1 : s.depth;
  if (s.isBoss) {
    log.push(logEntry('boss_defeated', { enemy: s.currentEnemy.name, enemyId: s.currentEnemy.id, depth: newDepth }));
  } else {
    log.push(logEntry('combat_end', { enemy: s.currentEnemy.name, enemyId: s.currentEnemy.id }));
  }
  var pendingPhase = s.isBoss ? 'fountain' : 'action_select';
  var coinSize = s.isBoss ? 'small' : (s.combatSource === 'rest' ? 'small' : 'medium');
  var earned = _coinReward(s.depth, coinSize);

  // Scale player max HP when depth increases (boss kill)
  var updatedPlayer = s.player;
  if (s.isBoss) {
    var step = Math.max(1, 5 - Math.floor(newDepth / 5));
    var newMaxHp = s.player.maxHp + step;
    var hpGain = Math.max(0, newMaxHp - s.player.maxHp);
    updatedPlayer = Object.assign({}, s.player, {
      maxHp: newMaxHp,
      hp: Math.min(newMaxHp, s.player.hp + hpGain),
    });
    log.push(logEntry('depth_hp_gain', { gain: hpGain, maxHp: newMaxHp }));
  }

  return clearCombatDebuffs(Object.assign({}, s, {
    player: updatedPlayer,
    combatLog: s.combatLog.concat(log),
    phase: 'combat_win',
    pendingPhase: pendingPhase,
    depth: newDepth,
    defeatedEnemy: s.currentEnemy,
    currentEnemy: null,
    isBoss: false,
    bossState: {},
    coins: (s.coins || 0) + earned,
    lastCoinsEarned: earned,
  }));
}

function resolveRound(state, opts) {
  opts = opts || {};
  var playerDamageMult = opts.playerDamageMult || 1;
  var enemyDamageMult  = opts.enemyDamageMult  || 1;

  // Invisibility: player gets a free surprise strike — enemy does not retaliate this round
  if (state.player.buffs.invisibilityActive) {
    var invRound = state.combatRound || 0;
    var s_inv = Object.assign({}, state, {
      player: Object.assign({}, state.player, {
        buffs: Object.assign({}, state.player.buffs, { invisibilityActive: false }),
      }),
      isAmbush: false,
    });
    var log_inv = [{ type: 'round_divider', round: invRound }, logEntry('invisibility_strike', {})];
    if (_hasDebuff(s_inv.playerDebuffs, 'poison')) {
      s_inv = Object.assign({}, s_inv, { player: Object.assign({}, s_inv.player, { hp: Math.max(0, s_inv.player.hp - 1) }) });
      log_inv.push(logEntry('poison_tick_player', { damage: 1 }));
      if (s_inv.player.hp <= 0) {
        log_inv.push(logEntry('death', {}));
        return Object.assign({}, s_inv, { combatLog: s_inv.combatLog.concat(log_inv), phase: 'game_over' });
      }
    }
    var pt_inv = _resolvePlayerTurn(s_inv, 1);
    s_inv = pt_inv.state;
    log_inv = log_inv.concat(pt_inv.log);
    if (s_inv.currentEnemy.hp <= 0) return _combatVictory(s_inv, log_inv);
    return Object.assign({}, s_inv, { combatLog: s_inv.combatLog.concat(log_inv), combatRound: invRound + 1 });
  }

  // Ambush: enemy gets one free attack before the player's first turn
  if (state.isAmbush) {
    var s0 = Object.assign({}, state, { isAmbush: false });
    var et0 = _resolveEnemyTurn(s0);
    s0 = et0.state;
    var log0 = [{ type: 'round_divider', round: 'ambush' }].concat(et0.log);
    if (s0.player.hp <= 0) {
      log0.push(logEntry('death', {}));
      return Object.assign({}, s0, { combatLog: s0.combatLog.concat(log0), phase: 'game_over' });
    }
    return Object.assign({}, s0, { combatLog: s0.combatLog.concat(log0) });
  }

  var s = Object.assign({}, state);
  var curRound = s.combatRound || 0;
  var log = [{ type: 'round_divider', round: curRound }];

  // Player poison tick
  if (_hasDebuff(s.playerDebuffs, 'poison')) {
    s = Object.assign({}, s, { player: Object.assign({}, s.player, { hp: Math.max(0, s.player.hp - 1) }) });
    log.push(logEntry('poison_tick_player', { damage: 1 }));
    if (s.player.hp <= 0) {
      log.push(logEntry('death', {}));
      return Object.assign({}, s, { combatLog: s.combatLog.concat(log), phase: 'game_over' });
    }
  }

  // Player attacks
  var pt = _resolvePlayerTurn(s, playerDamageMult);
  s = pt.state;
  log = log.concat(pt.log);

  if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);

  // Enemy poison tick
  if (_hasDebuff(s.enemyDebuffs, 'poison')) {
    var poisonDmg = _weaponBuffStrength(s.player, 'poison', 1);
    s = Object.assign({}, s, { currentEnemy: Object.assign({}, s.currentEnemy, { hp: Math.max(0, s.currentEnemy.hp - poisonDmg) }) });
    log.push(logEntry('poison_tick_enemy', { enemy: s.currentEnemy.name, damage: poisonDmg }));
    if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);
  }

  // Enemy attacks (skip if Moose has been fully de-limbed)
  if (!(s.isBoss && s.bossState && s.bossState.mooseCollapsed)) {
    var et = _resolveEnemyTurn(s, enemyDamageMult);
    s = et.state;
    log = log.concat(et.log);

    if (s.player.hp <= 0) {
      log.push(logEntry('death', {}));
      return Object.assign({}, s, { combatLog: s.combatLog.concat(log), phase: 'game_over' });
    }
  }

  // Thing's +1/round damage ramp (respects freeze set by BOSS_THING_LOOK)
  if (s.currentEnemy && s.currentEnemy.id === 'thing') {
    var frozen = s.bossState && s.bossState.rampFrozenRounds > 0;
    if (frozen) {
      s = Object.assign({}, s, { bossState: Object.assign({}, s.bossState, { rampFrozenRounds: s.bossState.rampFrozenRounds - 1 }) });
    } else {
      s = Object.assign({}, s, { currentEnemy: Object.assign({}, s.currentEnemy, { currentDamage: s.currentEnemy.currentDamage + 1 }) });
    }
  }

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log), combatRound: curRound + 1 });
}

function clearCombatDebuffs(state) {
  return Object.assign({}, state, { playerDebuffs: [], enemyDebuffs: [] });
}
