// Depends on: balance.js, combatLog.js (logEntry), items.js (oddsFor, oddsAgainst, itemWorth),
//             combat.js (resolveRound, _tickPlayerPoison, _tickEnemyPoison, _consumeInvisibility,
//             _resolveEnemyTurn, _combatVictory, _passDoorPeacefully, _gameOver)
//
// Doorman options never wear gear down. Only direct attacks do (ATTACK in state.js).

// --- Boss state initialization ---

function initBossState(enemyId, player) {
  switch (enemyId) {
    case 'metalhead':   return { soloResolved: false };
    case 'demon':       return { papersSigned: 0, passChance: BALANCE.demon.passChance, mustFight: false };
    case 'imp':         return { wins: 0, losses: 0 };  // from the player's view
    case 'moose':       return { limbsRemaining: 4, mooseCollapsed: false };
    case 'thing':       return { lookCount: 0, rampFrozenRounds: 0, hpRevealed: false };
    case 'toll':        return { paid: 0, lastPrice: null };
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
// Each paper makes him hit harder. After the first and the second one his mood changes: the chance that he lets the
// player pass goes up or down, so there is something to hope for, and a moment to back out. Attacking in between is
// allowed and changes nothing about the papers; only his refusal after the third one ends them (mustFight).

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

  if (signed < 3) {
    var better = Math.random() < oddsFor(s.player, 0.5), shift = BALANCE.demon.moodShift;
    var chance = Math.round((s.bossState.passChance + (better ? shift : -shift)) * 100) / 100;
    s = Object.assign({}, s, { bossState: Object.assign({}, s.bossState, { passChance: chance, mood: better ? 1 : -1 }) });
    log.push(logEntry(better ? 'demon_mood_up' : 'demon_mood_down', { chance: Math.round(oddsFor(s.player, chance) * 100) }));
  }

  if (signed >= 3) {
    if (Math.random() < oddsFor(s.player, s.bossState.passChance)) {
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
// 3 wins, in any order: the player may pass. 2 losses: he heals and hits harder, and the losses start over. Wins stay.
// He needs fewer than the player, so whether to stop is a question from his first win on.

function resolveImpFlip(state) {
  var playerWon = Math.random() < oddsFor(state.player, BALANCE.imp.winChance);
  var log = [logEntry(playerWon ? 'imp_flip_win' : 'imp_flip_loss', {})];
  var preState = Object.assign({}, state, { combatLog: state.combatLog.concat(log) });

  var result = resolveRound(preState, playerWon
    ? { playerDamageMult: 2, skipEnemyTurn: true }
    : { enemyDamageMult: 2 });

  if (result.phase !== 'combat') return result;

  var wins = state.bossState.wins + (playerWon ? 1 : 0), losses = state.bossState.losses + (playerWon ? 0 : 1);
  result = Object.assign({}, result, { bossState: Object.assign({}, result.bossState, { wins: wins, losses: losses }) });

  if (wins >= BALANCE.imp.playerNeeds) return _passDoorPeacefully(result, [logEntry('imp_surrender', {})]);

  if (losses >= BALANCE.imp.impNeeds) {
    return Object.assign({}, result, {
      currentEnemy: Object.assign({}, result.currentEnemy, {
        hp: result.currentEnemy.maxHp,
        damage: result.currentEnemy.damage + 2,
        currentDamage: result.currentEnemy.currentDamage + 2,
      }),
      bossState: Object.assign({}, result.bossState, { losses: 0 }),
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
// The player gives up the attack, and the Thing still strikes. But its damage falls back to the start and stays there
// for a while. That price is the point of the fight: free looks once made looking three times at the start always right.

function resolveThingLook(state) {
  var thingRound = state.combatRound || 0;
  var log = [{ type: 'round_divider', round: thingRound }];
  var invisible = state.player.buffs.invisibilityActive;
  var s = invisible ? _consumeInvisibility(state, log) : state;

  var lookCount = (s.bossState.lookCount || 0) + 1;
  var newBossState = Object.assign({}, s.bossState, { lookCount: lookCount, rampFrozenRounds: BALANCE.thing.freezeRounds });
  log.push(logEntry('thing_look', { lookCount: lookCount }));
  if (lookCount >= 3 && !newBossState.hpRevealed) {
    newBossState.hpRevealed = true;
    log.push(logEntry('thing_reveal', {}));
  }

  s = Object.assign({}, s, {
    bossState: newBossState,
    currentEnemy: Object.assign({}, s.currentEnemy, { currentDamage: s.currentEnemy.damage }),
  });

  s = _tickPlayerPoison(s, log);
  if (s.player.hp <= 0) return _gameOver(s, log);

  s = _tickEnemyPoison(s, log);
  if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);

  if (!invisible) {
    var et = _resolveEnemyTurn(s);
    s = et.state;
    log = log.concat(et.log);
    if (s.player.hp <= 0) return _gameOver(s, log);
  }

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log), combatRound: thingRound + 1 });
}

// --- Toll Collector: pay mana instead of fighting ---
// The player only knows the range of the first payments. What one costs shows when it is gone. If that is more than the
// player has, he keeps all of it and the payment does not count. Only the last price is named before it is paid.

function tollRange(player) {
  return [Math.round(player.maxMana * BALANCE.toll.minPrice), Math.round(player.maxMana * BALANCE.toll.maxPrice)];
}
function rollTollPrice(player) {
  var r = tollRange(player);
  return r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1));
}

// The least mana that lets the player pay now: the named price, or the bottom of the range
function tollNeeds(state) {
  return state.bossState.lastPrice || tollRange(state.player)[0];
}

function resolveTollPay(state) {
  if (state.player.mana < tollNeeds(state)) return state;
  var cost = state.bossState.lastPrice || rollTollPrice(state.player), tollRound = state.combatRound || 0;
  if (cost > state.player.mana) {
    return Object.assign({}, state, {
      player: Object.assign({}, state.player, { mana: 0 }),
      combatRound: tollRound + 1,
      combatLog: state.combatLog.concat([{ type: 'round_divider', round: tollRound }, logEntry('toll_short', { amount: cost, had: state.player.mana })]),
    });
  }
  var paid = (state.bossState.paid || 0) + 1;
  var log = [{ type: 'round_divider', round: tollRound }, logEntry('toll_paid', { paid: paid, amount: cost })];
  var s = Object.assign({}, state, {
    player: Object.assign({}, state.player, { mana: state.player.mana - cost }),
    bossState: Object.assign({}, state.bossState, { paid: paid, lastPrice: paid === BALANCE.toll.payments - 1 ? rollTollPrice(state.player) : null }),
    combatRound: tollRound + 1,
  });
  if (paid >= BALANCE.toll.payments) {
    log.push(logEntry('toll_pass', {}));
    return _passDoorPeacefully(s, log);
  }
  if (s.bossState.lastPrice) log.push(logEntry('toll_last', { amount: s.bossState.lastPrice }));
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
