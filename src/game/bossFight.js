// Depends on: balance.js, combatLog.js (logEntry), items.js (oddsFor, oddsAgainst, itemWorth),
//             combat.js (resolveRound, _tickPlayerPoison, _tickEnemyPoison, _consumeInvisibility,
//             _resolveEnemyTurn, _combatVictory, _passDoorPeacefully, _gameOver)
//
// Doorman options never wear gear down. Only direct attacks do (ATTACK in state.js).

// --- Boss state initialization ---

function initBossState(enemyId, player) {
  switch (enemyId) {
    case 'metalhead':   return { soloResolved: false };
    case 'demon':       return { papersSigned: 0, mustFight: false };
    case 'imp':         return { streak: 0 };  // positive = player wins, negative = imp wins
    case 'moose':       return { limbsRemaining: 4, mooseCollapsed: false };
    case 'thing':       return { lookCount: 0, rampFrozenRounds: 0, hpRevealed: false };
    case 'toll':        return { paid: 0, price: rollTollPrice(player) };
    case 'repossessor': return { demandedSlot: pickDemandedSlot(player) };
    default:            return {};
  }
}

// --- Metalhead: pre-combat one-time gamble ---

function resolveMetalheadPlay(state) {
  var newBossState = Object.assign({}, state.bossState, { soloResolved: true });
  if (Math.random() < oddsFor(state.player, BALANCE.metalhead.playSuccess)) {
    var newPlayer = Object.assign({}, state.player, { mana: state.player.maxMana });
    return Object.assign({}, state, {
      bossState: newBossState,
      player: newPlayer,
      combatLog: state.combatLog.concat([logEntry('metalhead_play_success', {})]),
    });
  }
  var newDebuffs = state.playerDebuffs.slice();
  if (newDebuffs.indexOf('fear') === -1) newDebuffs.push('fear');
  return Object.assign({}, state, {
    bossState: newBossState,
    playerDebuffs: newDebuffs,
    combatLog: state.combatLog.concat([logEntry('metalhead_play_fail', {})]),
  });
}

function resolveMetalheadRefuse(state) {
  var newBossState = Object.assign({}, state.bossState, { soloResolved: true });
  return Object.assign({}, state, {
    bossState: newBossState,
    combatLog: state.combatLog.concat([logEntry('metalhead_refuse', {})]),
  });
}

// --- Demon: per-round signing negotiation ---

function demonSignBonus(enemy) {
  return Math.max(1, Math.round((enemy.baseDamage || enemy.damage) * BALANCE.demon.damagePerSign));
}

function resolveDemonSign(state) {
  var signed = (state.bossState.papersSigned || 0) + 1;
  var bonus = demonSignBonus(state.currentEnemy);
  var demonRound = state.combatRound || 0;
  var log = [{ type: 'round_divider', round: demonRound }, logEntry('demon_sign', { signed: signed })];
  var s = Object.assign({}, state, {
    currentEnemy: Object.assign({}, state.currentEnemy, {
      baseDamage: state.currentEnemy.baseDamage || state.currentEnemy.damage,
      damage: state.currentEnemy.damage + bonus,
      currentDamage: state.currentEnemy.currentDamage + bonus,
    }),
    bossState: Object.assign({}, state.bossState, { papersSigned: signed }),
    combatRound: demonRound + 1,
  });

  if (signed >= 3) {
    if (Math.random() < oddsFor(s.player, BALANCE.demon.passChance)) {
      log.push(logEntry('demon_escape', {}));
      return _passDoorPeacefully(s, log);
    }
    log.push(logEntry('demon_fight_anyway', {}));
    s = Object.assign({}, s, { bossState: Object.assign({}, s.bossState, { mustFight: true }) });
  }

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log) });
}

// --- Imp: per-round coin flip ---
// Win: double damage and the Imp loses his turn. Loss: the Imp deals double damage.

function resolveImpFlip(state) {
  var playerWon = Math.random() < oddsFor(state.player, BALANCE.imp.winChance);
  var log = [logEntry(playerWon ? 'imp_flip_win' : 'imp_flip_loss', {})];
  var preState = Object.assign({}, state, { combatLog: state.combatLog.concat(log) });

  var result = resolveRound(preState, playerWon
    ? { playerDamageMult: 2, skipEnemyTurn: true }
    : { enemyDamageMult: 2 });

  if (result.phase !== 'combat') return result;

  var streak = state.bossState.streak || 0;
  streak = playerWon
    ? (streak >= 0 ? streak + 1 : 1)
    : (streak <= 0 ? streak - 1 : -1);

  result = Object.assign({}, result, { bossState: Object.assign({}, result.bossState, { streak: streak }) });

  if (streak >= 3) return _passDoorPeacefully(result, [logEntry('imp_surrender', {})]);

  if (streak <= -3) {
    return Object.assign({}, result, {
      currentEnemy: Object.assign({}, result.currentEnemy, {
        hp: result.currentEnemy.maxHp,
        damage: result.currentEnemy.damage + 2,
        currentDamage: result.currentEnemy.currentDamage + 2,
      }),
      bossState: Object.assign({}, result.bossState, { streak: 0 }),
      combatLog: result.combatLog.concat([logEntry('imp_heal', {})]),
    });
  }

  return result;
}

// --- Moose: per-round limb targeting ---
// Every destroyed limb takes a quarter off his damage. Without limbs he cannot attack.

function resolveMooseLimb(state) {
  var mooseRound = state.combatRound || 0;
  var log = [{ type: 'round_divider', round: mooseRound }];
  var invisible = state.player.buffs.invisibilityActive;
  var s = invisible ? _consumeInvisibility(state, log) : state;

  s = _tickPlayerPoison(s, log);
  if (s.player.hp <= 0) return _gameOver(s, log);

  var limbsRemaining = s.bossState.limbsRemaining;
  var mooseCollapsed = false;
  if (Math.random() < oddsAgainst(s.player, BALANCE.moose.limbDodge)) {
    log.push(logEntry('moose_limb_dodge', {}));
  } else {
    limbsRemaining = Math.max(0, limbsRemaining - 1);
    log.push(logEntry('moose_limb_hit', { remaining: limbsRemaining }));
    if (limbsRemaining === 0) {
      mooseCollapsed = true;
      log.push(logEntry('moose_collapse', {}));
    }
  }
  s = Object.assign({}, s, {
    bossState: Object.assign({}, s.bossState, { limbsRemaining: limbsRemaining, mooseCollapsed: mooseCollapsed }),
    currentEnemy: Object.assign({}, s.currentEnemy, { currentDamage: Math.round(s.currentEnemy.damage * limbsRemaining / 4) }),
  });

  s = _tickEnemyPoison(s, log);
  if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);

  if (!mooseCollapsed && !invisible) {
    var et = _resolveEnemyTurn(s);
    s = et.state;
    log = log.concat(et.log);
    if (s.player.hp <= 0) return _gameOver(s, log);
  }

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log), combatRound: mooseRound + 1 });
}

// --- Thing: per-round "Look at it" ---
// It does not strike while watched. Its damage falls back to the start and stays there for a while.

function resolveThingLook(state) {
  var thingRound = state.combatRound || 0;
  var log = [{ type: 'round_divider', round: thingRound }];
  var s = state;

  var lookCount = (s.bossState.lookCount || 0) + 1;
  var newBossState = Object.assign({}, s.bossState, { lookCount: lookCount, rampFrozenRounds: BALANCE.thing.freezeRounds });
  if (lookCount >= 3 && !newBossState.hpRevealed) {
    newBossState.hpRevealed = true;
    log.push(logEntry('thing_reveal', {}));
  }
  log.push(logEntry('thing_look', { lookCount: Math.min(3, lookCount) }));

  s = Object.assign({}, s, {
    bossState: newBossState,
    currentEnemy: Object.assign({}, s.currentEnemy, { currentDamage: s.currentEnemy.damage }),
  });

  s = _tickPlayerPoison(s, log);
  if (s.player.hp <= 0) return _gameOver(s, log);

  s = _tickEnemyPoison(s, log);
  if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log), combatRound: thingRound + 1 });
}

// --- Toll Collector: pay mana instead of fighting ---
// He names a new price for every payment, so the player can run dry after having paid already.

function tollRange(player) {
  return [Math.round(player.maxMana * BALANCE.toll.minPrice), Math.round(player.maxMana * BALANCE.toll.maxPrice)];
}
function rollTollPrice(player) {
  var r = tollRange(player);
  return r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1));
}

function resolveTollPay(state) {
  var cost = state.bossState.price;
  if (state.player.mana < cost) return state;
  var tollRound = state.combatRound || 0;
  var paid = (state.bossState.paid || 0) + 1;
  var log = [{ type: 'round_divider', round: tollRound }, logEntry('toll_paid', { paid: paid, amount: cost })];
  var s = Object.assign({}, state, {
    player: Object.assign({}, state.player, { mana: state.player.mana - cost }),
    bossState: Object.assign({}, state.bossState, { paid: paid, price: rollTollPrice(state.player) }),
    combatRound: tollRound + 1,
  });
  if (paid >= BALANCE.toll.payments) {
    log.push(logEntry('toll_pass', {}));
    return _passDoorPeacefully(s, log);
  }
  return Object.assign({}, s, { combatLog: s.combatLog.concat(log) });
}

// --- Repossessor: give up your best item and he lets you pass ---

function pickDemandedSlot(player) {
  var best = null, bestWorth = -1;
  Object.keys(player.equipment).forEach(function(slot) {
    var item = player.equipment[slot];
    if (!item) return;
    var worth = itemWorth(item, player);
    if (worth > bestWorth) { best = slot; bestWorth = worth; }
  });
  return best;
}

// The demanded item may have broken during the fight. He then points at the next best thing.
function refreshDemand(state) {
  if (!state.currentEnemy || state.currentEnemy.id !== 'repossessor') return state;
  var slot = state.bossState.demandedSlot;
  if (slot && state.player.equipment[slot]) return state;
  return Object.assign({}, state, {
    bossState: Object.assign({}, state.bossState, { demandedSlot: pickDemandedSlot(state.player) }),
  });
}

function resolveRepoHandOver(state) {
  var slot = state.bossState.demandedSlot;
  var item = slot && state.player.equipment[slot];
  if (!item) return state;
  var equipment = Object.assign({}, state.player.equipment);
  equipment[slot] = null;
  var player = Object.assign({}, state.player, { equipment: equipment });
  if (slot === 'shield') player.shield = 0;
  return _passDoorPeacefully(Object.assign({}, state, { player: player }), [logEntry('repo_hand_over', { item: item.name })]);
}
