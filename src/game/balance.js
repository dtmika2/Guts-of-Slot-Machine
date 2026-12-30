// Depends on: nothing. Loaded first.
// Every tunable balance number lives here, so the game and tools/simulate.js share one source.

var BALANCE = {
  // Enemy stats: hp  = base * (1 + hpPerDepth*D + hpCurve*D^2) * hpMult
  //              dmg = (base + dmgPerDepth*D + dmgCurve*D^2) * dmgMult
  explore: { hpPerDepth: 0.115, hpCurve: 0.0031, dmgPerDepth: 1.1, dmgCurve: 0.025, hpMult: 0.95, dmgMult: 0.61 },
  door:    { hpPerDepth: 0.078, hpCurve: 0.0017, dmgPerDepth: 0.84, dmgCurve: 0.017, hpMult: 0.94, dmgMult: 0.68 },

  // Debuffs enemies put on the player. One step up every `debuffDepthStep` depths.
  debuffDepthStep: 5,
  enemyDebuffs: {
    poison:    [1, 2, 3, 4],              // HP lost per round
    darkMagic: [0.05, 0.10, 0.15, 0.20],  // chance to lose your turn
    fear:      [0.80, 0.70, 0.60, 0.50],  // your damage is multiplied by this
  },
  // The Goat's own masochism ceiling. Always below the player's item of the same step.
  goatMasochism: [1.15, 1.25, 1.35, 1.50],

  // Gear
  durability: { A: 13, B: 16, C: 20, D: 23, E: 26 },   // direct attacks at doors before it breaks
  brokenShieldPoints: { A: 1, B: 2, C: 3, D: 4, E: 5 }, // per fight, once the shield is broken

  // Dexterity: starts at base, every worn item weighs it down. Sets the chest compartment odds.
  dexterity: {
    base: 10,
    weight: { shield: 3, weapon: 2, gloves: 1, shoes: 1, talisman: 1, weaponBuff: 1, lightSource: 1 },
    compartmentBase: 0.35,
    compartmentPerPoint: 0.03,
  },

  // The trap in the hidden compartment also destroys coins from that chest: all of them, or at least half
  trap: { allCoinsChance: 1 / 3, maxCoinsKept: 0.5 },

  // Cursed luck items
  curse: { chance: 0.05, ownedChance: 0.15, oddsPerItem: 0.01 },

  // Exploring
  loot: { base: 0.70, perChest: -0.03, perCombat: 0.06, min: 0.10, max: 0.95, witness: 0.05 },

  // Doormen
  metalhead: { playSuccess: 0.80 },
  demon:     { damagePerSign: 0.30, passChance: 0.80, moodShift: 0.10 }, // each of the first two papers moves the chance to pass up or down by moodShift
  imp:       { winChance: 0.50, playerNeeds: 3, impNeeds: 2 }, // flips until the player may pass, and until he heals
  moose:     { limbDodge: 0.20 },
  thing:     { rampPct: 0.60, freezeRounds: 2 },
  toll:      { minPrice: 0.10, maxPrice: 0.40, payments: 3 }, // each payment: a random share of max mana
  repo:      { gearWear: 3, gearItems: 2, hitChance: 0.50 }, // he hits the player, otherwise gearItems of their items at once

  // Fountain and rest
  fountainDrainChance: 0.15,
  restHeal: 0.10,
};

function depthStep(depth) {
  return Math.min(3, Math.floor(depth / BALANCE.debuffDepthStep));
}

// How strong a debuff is when an enemy puts it on the player at this depth.
function enemyDebuffStrength(type, depth) {
  return BALANCE.enemyDebuffs[type][depthStep(depth)];
}
