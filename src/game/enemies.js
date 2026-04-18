const ENEMIES = [
  { id: 'metalhead', name: 'Dead Metalhead Skeleton', baseHp: 20, baseDamage: 7, dodgeChance: 0,   debuffOnHit: null,        emoji: '💀' },
  { id: 'demon',     name: 'Demonic Bureaucrat',        baseHp: 18, baseDamage: 5, dodgeChance: 0,   debuffOnHit: 'darkMagic', emoji: '📄' },
  { id: 'imp',       name: 'Imp Casino Owner',          baseHp: 12, baseDamage: 4, dodgeChance: 0.2, debuffOnHit: null,        emoji: '🎲' },
  { id: 'moose',     name: 'The Wailing Moose',         baseHp: 30, baseDamage: 3, dodgeChance: 0,   debuffOnHit: 'poison',    emoji: '🦌' },
  { id: 'thing',     name: 'The Thing Behind The Wall', baseHp: 16, baseDamage: 3, dodgeChance: 0,   debuffOnHit: 'fear',      emoji: '👁' },
];

function scaleEnemy(base, depth, isBoss) {
  const hpMult      = isBoss ? 0.85 : 1;
  const dmgMult     = isBoss ? 0.65 : 1;
  const dmgPerDepth = isBoss ? 0.7  : 0.5;
  const hp  = Math.round(base.baseHp * (1 + 0.09 * depth) * hpMult);
  const dmg = Math.round((base.baseDamage + Math.floor(depth * dmgPerDepth)) * dmgMult);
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
