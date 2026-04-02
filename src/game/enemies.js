const ENEMIES = [
  { id: 'metalhead', name: 'Dead Metalhead Skeleton', baseHp: 20, baseDamage: 7, dodgeChance: 0,   debuffOnHit: null,        emoji: '💀' },
  { id: 'demon',     name: 'Demon with Paperwork',     baseHp: 18, baseDamage: 5, dodgeChance: 0,   debuffOnHit: 'darkMagic', emoji: '📄' },
  { id: 'imp',       name: 'Imp Casino Owner',          baseHp: 12, baseDamage: 4, dodgeChance: 0.2, debuffOnHit: null,        emoji: '🎲' },
  { id: 'moose',     name: 'The Wailing Moose',         baseHp: 30, baseDamage: 4, dodgeChance: 0,   debuffOnHit: 'poison',    emoji: '🦌' },
  { id: 'thing',     name: 'The Thing Behind The Wall', baseHp: 16, baseDamage: 3, dodgeChance: 0,   debuffOnHit: 'fear',      emoji: '👁' },
];

function scaleEnemy(base, depth, isBoss) {
  const mult = isBoss ? 0.7 : 1;
  const hp  = Math.round(base.baseHp * (1 + 0.15 * depth) * mult);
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

// Phase 1: always Metalhead. Phase 2 randomises across all 5.
function spawnEnemy(depth, isBoss) {
  return scaleEnemy(ENEMIES[0], depth, !!isBoss);
}
