// Depends on: combatLog.js (logEntry)

function _hasDebuff(debuffs, type) {
  return Array.isArray(debuffs) && debuffs.indexOf(type) !== -1;
}

// Apply rawDamage to a target ({hp, shield}). Fire debuff multiplies incoming damage.
// Shield fully absorbing the hit blocks debuffs from applying.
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
  return { target: Object.assign({}, target, { hp, shield }), hpDamageDealt, shieldAbsorbed };
}

function _resolvePlayerTurn(state) {
  var player = state.player;
  var currentEnemy = state.currentEnemy;
  var playerDebuffs = state.playerDebuffs;
  var enemyDebuffs = state.enemyDebuffs;
  var log = [];

  // Dark Magic: 1% skip
  if (_hasDebuff(playerDebuffs, 'darkMagic') && Math.random() < 0.01) {
    log.push(logEntry('dark_magic_skip_player', {}));
    return { state: state, log: log };
  }

  var weaponBonus = (player.equipment && player.equipment.weapon) ? player.equipment.weapon.bonusDamage : 0;
  var dmg = player.baseDamage + weaponBonus;

  // Fear: -33% damage
  if (_hasDebuff(playerDebuffs, 'fear')) {
    dmg = Math.floor(dmg * 0.67);
    log.push(logEntry('fear_active', {}));
  }

  // Spell buff
  var spellFired = false;
  if (player.buffs.spellActive) {
    dmg = Math.round(dmg * 1.5);
    spellFired = true;
  }

  // Gloves double attack
  var gloveChance = (player.equipment && player.equipment.gloves) ? player.equipment.gloves.doubleAttackChance : 0;
  if (gloveChance > 0 && Math.random() < gloveChance) {
    dmg = dmg * 2;
    log.push(logEntry('double_attack', {}));
  }

  // Enemy dodge
  if (Math.random() < currentEnemy.dodgeChance) {
    log.push(logEntry('enemy_dodge', { enemy: currentEnemy.name }));
    var newPlayer1 = spellFired
      ? Object.assign({}, player, { buffs: Object.assign({}, player.buffs, { spellActive: false }) })
      : player;
    return { state: Object.assign({}, state, { player: newPlayer1 }), log: log };
  }

  var res = _applyDamage(currentEnemy, dmg, enemyDebuffs);
  var updatedEnemy = res.target;
  var hpDamageDealt = res.hpDamageDealt;
  var shieldAbsorbed = res.shieldAbsorbed;

  if (shieldAbsorbed > 0 && hpDamageDealt === 0) {
    log.push(logEntry('shield_absorb_enemy', { damage: shieldAbsorbed }));
  }
  log.push(logEntry(spellFired ? 'player_spell_hit' : 'player_hit', { enemy: currentEnemy.name, damage: dmg }));

  // Weapon buff debuff applied only if HP was reached
  var newEnemyDebuffs = enemyDebuffs.slice();
  var weaponBuff = player.equipment && player.equipment.weaponBuff;
  if (hpDamageDealt > 0 && weaponBuff && newEnemyDebuffs.indexOf(weaponBuff.debuffType) === -1) {
    newEnemyDebuffs.push(weaponBuff.debuffType);
  }

  var newPlayer2 = spellFired
    ? Object.assign({}, player, { buffs: Object.assign({}, player.buffs, { spellActive: false }) })
    : player;

  return {
    state: Object.assign({}, state, { player: newPlayer2, currentEnemy: updatedEnemy, enemyDebuffs: newEnemyDebuffs }),
    log: log,
  };
}

function _resolveEnemyTurn(state) {
  var player = state.player;
  var currentEnemy = state.currentEnemy;
  var playerDebuffs = state.playerDebuffs;
  var log = [];

  // Dark Magic on enemy: 1% skip
  if (_hasDebuff(state.enemyDebuffs, 'darkMagic') && Math.random() < 0.01) {
    log.push(logEntry('dark_magic_skip_enemy', { enemy: currentEnemy.name }));
    return { state: state, log: log };
  }

  var dmg = currentEnemy.currentDamage !== undefined ? currentEnemy.currentDamage : currentEnemy.damage;

  // Player dodge (shoes)
  var dodgeChance = (player.equipment && player.equipment.shoes) ? player.equipment.shoes.dodgeChance : 0;
  if (Math.random() < dodgeChance) {
    log.push(logEntry('player_dodge', { enemy: currentEnemy.name }));
    return { state: state, log: log };
  }

  var res = _applyDamage(player, dmg, playerDebuffs);
  var updatedPlayer = res.target;
  var hpDamageDealt = res.hpDamageDealt;
  var shieldAbsorbed = res.shieldAbsorbed;

  if (shieldAbsorbed > 0 && hpDamageDealt === 0) {
    log.push(logEntry('shield_absorb_player', { damage: shieldAbsorbed }));
  }
  log.push(logEntry('enemy_hit', { enemy: currentEnemy.name, damage: dmg }));

  // Enemy's debuff applied only if HP was reached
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
  log.push(logEntry('combat_end', { enemy: s.currentEnemy.name }));
  return clearCombatDebuffs(Object.assign({}, s, {
    combatLog: s.combatLog.concat(log),
    phase: 'action_select',
    currentEnemy: null,
    isBoss: false,
    bossState: {},
  }));
}

function resolveRound(state) {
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

  // Thing's damage ramp +1/round
  if (s.currentEnemy && s.currentEnemy.id === 'thing') {
    s = Object.assign({}, s, {
      currentEnemy: Object.assign({}, s.currentEnemy, { currentDamage: s.currentEnemy.currentDamage + 1 }),
    });
  }

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log) });
}

function clearCombatDebuffs(state) {
  return Object.assign({}, state, { playerDebuffs: [], enemyDebuffs: [] });
}
