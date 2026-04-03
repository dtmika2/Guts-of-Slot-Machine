const ENEMIES = [
  { id: 'metalhead', name: 'Dead Metalhead Skeleton', baseHp: 20, baseDamage: 7, dodgeChance: 0,   debuffOnHit: null,        emoji: '💀' },
  { id: 'demon',     name: 'Demon with Paperwork',     baseHp: 18, baseDamage: 5, dodgeChance: 0,   debuffOnHit: 'darkMagic', emoji: '📄' },
  { id: 'imp',       name: 'Imp Casino Owner',          baseHp: 12, baseDamage: 4, dodgeChance: 0.2, debuffOnHit: null,        emoji: '🎲' },
  { id: 'moose',     name: 'The Wailing Moose',         baseHp: 30, baseDamage: 4, dodgeChance: 0,   debuffOnHit: 'poison',    emoji: '🦌' },
  { id: 'thing',     name: 'The Thing Behind The Wall', baseHp: 16, baseDamage: 3, dodgeChance: 0,   debuffOnHit: 'fear',      emoji: '👁' },
];

function scaleEnemy(base, depth, isBoss) {
  const mult = isBoss ? 0.7 : 1;
  // Imp boss needs ~3x HP so the coin-flip streak mechanic can play out;
  // otherwise double-damage flips one-shot it before the 3-win surrender fires.
  // Demon boss needs ~2.5x HP so signing all 3 papers is a genuine temptation
  // rather than just killing it in 1-2 normal hits.
  const hpMult = (isBoss && base.id === 'imp')   ? 3.0
               : (isBoss && base.id === 'demon') ? 2.5
               : mult;
  const hp  = Math.round(base.baseHp * (1 + 0.15 * depth) * hpMult);
  const dmg = Math.round((base.baseDamage + Math.floor(depth * 0.8)) * mult);
  return {
    id: base.id, name: base.name, emoji: base.emoji,
    hp, maxHp: hp, shield: 0,
    damage: dmg, currentDamage: dmg,
    dodgeChance: base.dodgeChance,
    debuffOnHit: base.debuffOnHit,
    isBossVariant: !!isBoss,
  };
}

function spawnEnemy(depth, isBoss) {
  var base = ENEMIES[Math.floor(Math.random() * ENEMIES.length)];
  return scaleEnemy(base, depth, !!isBoss);
}
