// Depends on: combatLog.js (logEntry), combat.js (resolveRound, _hasDebuff,
//             _applyDamage, _resolveEnemyTurn, _combatVictory, clearCombatDebuffs)

// --- Boss state initialization ---

function initBossState(enemyId) {
  switch (enemyId) {
    case 'metalhead': return { soloResolved: false };
    case 'demon':     return { papersSigned: 0, mustFight: false };
    case 'imp':       return { streak: 0 };  // positive = player wins, negative = imp wins
    case 'moose':     return { limbsRemaining: 4, mooseCollapsed: false };
    case 'thing':     return { lookCount: 0, rampFrozenRounds: 0, hpRevealed: false };
    default:          return {};
  }
}

// --- Metalhead: pre-combat one-time gamble ---

function resolveMetalheadPlay(state) {
  var newBossState = Object.assign({}, state.bossState, { soloResolved: true });
  if (Math.random() < 0.80) {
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

function resolveDemonSign(state) {
  var signed = (state.bossState.papersSigned || 0) + 1;
  var bonusPerSign = 2;
  var newEnemy = Object.assign({}, state.currentEnemy, {
    damage: state.currentEnemy.damage + bonusPerSign,
    currentDamage: ((state.currentEnemy.currentDamage !== undefined)
      ? state.currentEnemy.currentDamage : state.currentEnemy.damage) + bonusPerSign,
  });
  var demonRound = state.combatRound || 0;
  var log = [{ type: 'round_divider', round: demonRound }, logEntry('demon_sign', { signed: signed })];

  if (signed >= 3) {
    if (Math.random() < 0.80) {
      log.push(logEntry('demon_escape', {}));
      return clearCombatDebuffs(Object.assign({}, state, {
        bossState: {},
        currentEnemy: null,
        isBoss: false,
        phase: 'fountain',
        depth: state.depth + 1,
        combatLog: state.combatLog.concat(log),
        combatRound: demonRound + 1,
      }));
    }
    log.push(logEntry('demon_fight_anyway', {}));
    return Object.assign({}, state, {
      currentEnemy: newEnemy,
      bossState: Object.assign({}, state.bossState, { papersSigned: signed, mustFight: true }),
      combatLog: state.combatLog.concat(log),
      combatRound: demonRound + 1,
    });
  }

  return Object.assign({}, state, {
    currentEnemy: newEnemy,
    bossState: Object.assign({}, state.bossState, { papersSigned: signed }),
    combatLog: state.combatLog.concat(log),
    combatRound: demonRound + 1,
  });
}

// --- Imp: per-round coin flip ---

function resolveImpFlip(state) {
  var playerWon = Math.random() < 0.50;
  var log = [logEntry(playerWon ? 'imp_flip_win' : 'imp_flip_loss', {})];
  var preState = Object.assign({}, state, { combatLog: state.combatLog.concat(log) });

  var roundResult = resolveRound(preState, {
    playerDamageMult: playerWon ? 2 : 1,
    enemyDamageMult:  playerWon ? 1 : 2,
  });

  if (roundResult.phase !== 'combat') return roundResult;

  var streak = state.bossState.streak || 0;
  streak = playerWon
    ? (streak >= 0 ? streak + 1 : 1)
    : (streak <= 0 ? streak - 1 : -1);

  var newBossState = Object.assign({}, roundResult.bossState, { streak: streak });
  var result = Object.assign({}, roundResult, { bossState: newBossState });

  if (streak >= 3) {
    return clearCombatDebuffs(Object.assign({}, result, {
      phase: 'fountain',
      depth: result.depth + 1,
      currentEnemy: null,
      isBoss: false,
      bossState: {},
      combatLog: result.combatLog.concat([logEntry('imp_surrender', {})]),
    }));
  }

  if (streak <= -3) {
    var boostedImp = Object.assign({}, result.currentEnemy, {
      hp: result.currentEnemy.maxHp,
      damage: result.currentEnemy.damage + 2,
      currentDamage: (result.currentEnemy.currentDamage || result.currentEnemy.damage) + 2,
    });
    return Object.assign({}, result, {
      currentEnemy: boostedImp,
      bossState: Object.assign({}, newBossState, { streak: 0 }),
      combatLog: result.combatLog.concat([logEntry('imp_heal', {})]),
    });
  }

  return result;
}

// --- Moose: per-round limb targeting ---

function resolveMooseLimb(state) {
  var s = Object.assign({}, state);
  var mooseRound = s.combatRound || 0;
  var log = [{ type: 'round_divider', round: mooseRound }];
  var bs = s.bossState;

  // Invisibility: consume for a free action — Moose does not retaliate this round
  var wasInvisible = s.player.buffs.invisibilityActive;
  if (wasInvisible) {
    s = Object.assign({}, s, {
      player: Object.assign({}, s.player, {
        buffs: Object.assign({}, s.player.buffs, { invisibilityActive: false }),
      }),
      isAmbush: false,
    });
    log.push(logEntry('invisibility_strike', {}));
  }

  // Player poison tick
  if (_hasDebuff(s.playerDebuffs, 'poison')) {
    s = Object.assign({}, s, { player: Object.assign({}, s.player, { hp: Math.max(0, s.player.hp - 1) }) });
    log.push(logEntry('poison_tick_player', { damage: 1 }));
    if (s.player.hp <= 0) {
      log.push(logEntry('death', {}));
      return Object.assign({}, s, { combatLog: s.combatLog.concat(log), phase: 'game_over' });
    }
  }

  // Limb attack: 20% dodge (80% hit chance)
  var limbsRemaining = bs.limbsRemaining;
  var mooseCollapsed = false;
  if (Math.random() < 0.20) {
    log.push(logEntry('moose_limb_dodge', {}));
  } else {
    limbsRemaining = Math.max(0, limbsRemaining - 1);
    log.push(logEntry('moose_limb_hit', { remaining: limbsRemaining }));
    if (limbsRemaining === 0) {
      mooseCollapsed = true;
      log.push(logEntry('moose_collapse', {}));
    }
  }

  var newBossState = Object.assign({}, bs, { limbsRemaining: limbsRemaining, mooseCollapsed: mooseCollapsed });
  s = Object.assign({}, s, { bossState: newBossState });

  // Enemy poison tick
  if (_hasDebuff(s.enemyDebuffs, 'poison')) {
    s = Object.assign({}, s, { currentEnemy: Object.assign({}, s.currentEnemy, { hp: Math.max(0, s.currentEnemy.hp - 1) }) });
    log.push(logEntry('poison_tick_enemy', { enemy: s.currentEnemy.name }));
    if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);
  }

  // Enemy attacks (only if Moose did not just collapse AND player wasn't invisible)
  if (!mooseCollapsed && !wasInvisible) {
    var et = _resolveEnemyTurn(s);
    s = et.state;
    log = log.concat(et.log);
    if (s.player.hp <= 0) {
      log.push(logEntry('death', {}));
      return Object.assign({}, s, { combatLog: s.combatLog.concat(log), phase: 'game_over' });
    }
  }

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log), combatRound: mooseRound + 1 });
}

// --- Thing: per-round "Look at it" ---

function resolveThingLook(state) {
  var s = Object.assign({}, state);
  var thingRound = s.combatRound || 0;
  var log = [{ type: 'round_divider', round: thingRound }];
  var bs = s.bossState;

  // Invisibility: consume for a free action — Thing does not retaliate this round
  var wasInvisible = s.player.buffs.invisibilityActive;
  if (wasInvisible) {
    s = Object.assign({}, s, {
      player: Object.assign({}, s.player, {
        buffs: Object.assign({}, s.player.buffs, { invisibilityActive: false }),
      }),
      isAmbush: false,
    });
    log.push(logEntry('invisibility_strike', {}));
  }

  var newLookCount = (bs.lookCount || 0) + 1;
  var newBossState = Object.assign({}, bs, { lookCount: newLookCount, rampFrozenRounds: 2 });
  if (newLookCount >= 3 && !bs.hpRevealed) {
    newBossState = Object.assign({}, newBossState, { hpRevealed: true });
    log.push(logEntry('thing_reveal', {}));
  }
  log.push(logEntry('thing_look', { lookCount: newLookCount }));

  s = Object.assign({}, s, { bossState: newBossState });

  // Player poison tick (skips attack but still vulnerable to poison)
  if (_hasDebuff(s.playerDebuffs, 'poison')) {
    s = Object.assign({}, s, { player: Object.assign({}, s.player, { hp: Math.max(0, s.player.hp - 1) }) });
    log.push(logEntry('poison_tick_player', { damage: 1 }));
    if (s.player.hp <= 0) {
      log.push(logEntry('death', {}));
      return Object.assign({}, s, { combatLog: s.combatLog.concat(log), phase: 'game_over' });
    }
  }

  // No player attack (looking, not fighting)

  // Enemy poison tick
  if (_hasDebuff(s.enemyDebuffs, 'poison')) {
    s = Object.assign({}, s, { currentEnemy: Object.assign({}, s.currentEnemy, { hp: Math.max(0, s.currentEnemy.hp - 1) }) });
    log.push(logEntry('poison_tick_enemy', { enemy: s.currentEnemy.name }));
    if (s.currentEnemy.hp <= 0) return _combatVictory(s, log);
  }

  // Enemy attacks (Thing attacks while player looks, unless player was invisible)
  if (!wasInvisible) {
    var et = _resolveEnemyTurn(s);
    s = et.state;
    log = log.concat(et.log);
    if (s.player.hp <= 0) {
      log.push(logEntry('death', {}));
      return Object.assign({}, s, { combatLog: s.combatLog.concat(log), phase: 'game_over' });
    }
  }

  // rampFrozenRounds is freshly set to 2 — resolveRound will decrement it on the next Strike.
  // No ramp increment this round.

  return Object.assign({}, s, { combatLog: s.combatLog.concat(log), combatRound: thingRound + 1 });
}
