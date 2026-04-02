// Depends on: combatLog.js (logEntry)

function _hasDebuff(debuffs, type) {
  return Array.isArray(debuffs) && debuffs.indexOf(type) !== -1;
}

function _applyDamage(target, rawDamage, targetDebuffs) {
  var dmg = _hasDebuff(targetDebuffs, 'fire') ? Math.round(rawDamage * 1.2) : rawDamage;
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

function _resolvePlayerTurn(state) {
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
  var dmg = player.baseDamage + weaponBonus;

  if (_hasDebuff(playerDebuffs, 'fear')) {
    dmg = Math.floor(dmg * 0.67);
    log.push(logEntry('fear_active', {}));
  }

  var spellFired = false;
  if (player.buffs.spellActive) {
    dmg = Math.round(dmg * 1.5);
    spellFired = true;
  }

  var gloveChance = (player.equipment && player.equipment.gloves) ? player.equipment.gloves.doubleAttackChance : 0;
  if (gloveChance > 0 && Math.random() < gloveChance) {
    dmg = dmg * 2;
    log.push(logEntry('double_attack', {}));
  }

  if (Math.random() < currentEnemy.dodgeChance) {
    log.push(logEntry('enemy_dodge', { enemy: currentEnemy.name }));
    var p1 = spellFired ? Object.assign({}, player, { buffs: Object.assign({}, player.buffs, { spellActive: false }) }) : player;
    return { state: Object.assign({}, state, { player: p1 }), log: log };
  }

  var res = _applyDamage(currentEnemy, dmg, enemyDebuffs);
  var updatedEnemy = res.target;
  var hpDamageDealt = res.hpDamageDealt;
  var shieldAbsorbed = res.shieldAbsorbed;

  if (shieldAbsorbed > 0 && hpDamageDealt === 0) log.push(logEntry('shield_absorb_enemy', { damage: shieldAbsorbed }));
  log.push(logEntry(spellFired ? 'player_spell_hit' : 'player_hit', { enemy: currentEnemy.name, damage: dmg }));

  var newEnemyDebuffs = enemyDebuffs.slice();
  var weaponBuff = player.equipment && player.equipment.weaponBuff;
  if (hpDamageDealt > 0 && weaponBuff && newEnemyDebuffs.indexOf(weaponBuff.debuffType) === -1) {
    newEnemyDebuffs.push(weaponBuff.debuffType);
  }

  var p2 = spellFired ? Object.assign({}, player, { buffs: Object.assign({}, player.buffs, { spellActive: false }) }) : player;
  return {
    state: Object.assign({}, state, { player: p2, currentEnemy: updatedEnemy, enemyDebuffs: newEnemyDebuffs }),
    log: log,
  };
}

function _resolveEnemyTurn(state) {
  var player = state.player;
  var currentEnemy = state.currentEnemy;
  var playerDebuffs = state.playerDebuffs;
  var log = [];

  if (_hasDebuff(state.enemyDebuffs, 'darkMagic') && Math.random() < 0.01) {
    log.push(logEntry('dark_magic_skip_enemy', { enemy: currentEnemy.name }));
    return { state: state, log: log };
  }

  var dmg = (currentEnemy.currentDamage !== undefined) ? currentEnemy.currentDamage : currentEnemy.damage;
  var dodgeChance = (player.equipment && player.equipment.shoes) ? player.equipment.shoes.dodgeChance : 0;

  if (Math.random() < dodgeChance) {
    log.push(logEntry('player_dodge', { enemy: currentEnemy.name }));
    return { state: state, log: log };
  }

  var res = _applyDamage(player, dmg, playerDebuffs);
  var updatedPlayer = res.target;
  var hpDamageDealt = res.hpDamageDealt;
  var shieldAbsorbed = res.shieldAbsorbed;

  if (shieldAbsorbed > 0 && hpDamageDealt === 0) log.push(logEntry('shield_absorb_player', { damage: shieldAbsorbed }));
  log.push(logEntry('enemy_hit', { enemy: currentEnemy.name, damage: dmg }));

  var newPlayerDebuffs = playerDebuffs.slice();
  if (hpDamageDealt > 0 && currentEnemy.debuffOnHit && newPlayerDebuffs.indexOf(currentEnemy.debuffOnHit) === -1) {
    newPlayerDebuffs.push(currentEnemy.debuffOnHit);
  }

  return {
    state: Object.assign({}, state, { player: updatedPlayer, playerDebuffs: newPlayerDebuffs }),
    log: log,
  };
}

function _combatVictory(s, log) {
  var newDepth = s.isBoss ? s.depth + 1 : s.depth;
  if (s.isBoss) {
    log.push(logEntry('boss_defeated', { enemy: s.currentEnemy.name, depth: newDepth }));
  } else {
    log.push(logEntry('combat_end', { enemy: s.currentEnemy.name }));
  }
  // Phase 3: boss victory will transition to 'fountain'. For now → action_select.
  return clearCombatDebuffs(Object.assign({}, s, {
    combatLog: s.combatLog.concat(log),
    phase: 'action_select',
    depth: newDepth,
    currentEnemy: null,
    isBoss: false,
    bossState: {},
  }));
}

function resolveRound(state) {
  // Ambush: enemy gets one free attack before the player's first turn
  if (state.isAmbush) {
    var s0 = Object.assign({}, state, { isAmbush: false });
    var et0 = _resolveEnemyTurn(s0);
    s0 = et0.state;
    var log0 = et0.log;
    if (s0.player.hp <= 0) {
      log0.push(logEntry('death', {}));
      return Object.assign({}, s0, { combatLog: s0.combatLog.concat(log0), phase: 'game_over' });
    }
    return Object.assign({}, s0, { combatLog: s0.combatLog.concat(log0) });
  }

  var s = Object.assign({}, state);
  var log = [];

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
  var pt = _resolvePlayerTurn(s);
  s = pt.state;
  log = log.concat(pt.log);

  if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);

  // Enemy poison tick
  if (_hasDebuff(s.enemyDebuffs, 'poison')) {
    s = Object.assign({}, s, { currentEnemy: Object.assign({}, s.currentEnemy, { hp: Math.max(0, s.currentEnemy.hp - 1) }) });
    log.push(logEntry('poison_tick_enemy', { enemy: s.currentEnemy.name }));
    if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);
  }

  // Enemy attacks
  var et = _resolveEnemyTurn(s);
  s = et.state;
  log = log.concat(et.log);

  if (s.player.hp <= 0) {
    log.push(logEntry('death', {}));
    return Object.assign({}, s, { combatLog: s.combatLog.concat(log), phase: 'game_over' });
  }

  // Thing's +1/round damage ramp
  if (s.currentEnemy && s.currentEnemy.id === 'thing') {
    s = Object.assign({}, s, { currentEnemy: Object.assign({}, s.currentEnemy, { currentDamage: s.currentEnemy.currentDamage + 1 }) });
  }

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log) });
}

function clearCombatDebuffs(state) {
  return Object.assign({}, state, { playerDebuffs: [], enemyDebuffs: [] });
}
