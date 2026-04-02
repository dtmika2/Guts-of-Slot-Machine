/*
  COMBAT LOGIC — src/game/combat.js

  Pure functions for all combat math and round resolution.

  Role:
  - calculateDamage(attacker, target, buffs): returns final damage after applying
    weapon bonus, spell multiplier (1.5x), gloves double-attack chance, and
    the target's dodge chance (shoes). Returns { damage, isDoubleHit, isDodged }.
  - applyDamage(target, rawDamage, debuffToApply):
    Hits shield first, then HP. If damage is fully absorbed by shield,
    the debuff is NOT applied (shield blocks debuffs). Returns updated target state.
  - applyDebuffs(combatant, debuffs): applies all active debuffs at the start
    of a turn. Poison: +1 damage. Fire multiplier tracked in damage calc.
    Dark Magic: 1% chance to skip the turn (returns { skippedTurn: bool }).
  - resolvePlayerTurn(state): full player attack round — calculates damage,
    checks gloves, checks weapon buff, applies to enemy. Returns new combat state.
  - resolveEnemyTurn(state): enemy attacks player. Applies enemy's debuff on hit
    (if damage reaches HP). Returns new combat state.
  - resolveRound(state): calls resolvePlayerTurn then resolveEnemyTurn,
    appends log entries, checks for death on either side. Returns new state.
  - clearCombatDebuffs(state): removes all debuffs from player and enemy
    after combat ends.
  - All functions are pure (no side effects, no randomness stored externally).
    All Math.random() calls happen inside these functions.
*/
