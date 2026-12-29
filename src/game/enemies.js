// Depends on: balance.js (BALANCE, depthStep)

// Door enemies ("doormen" in the UI, isBoss in code).
const ENEMIES = [
  { id: 'metalhead', name: 'Dead Metalhead Skeleton', baseHp: 20, baseDamage: 7, dodgeChance: 0,   debuffOnHit: null,        emoji: '💀', image: 'Assets/Boss enemies/Dead Metalhead Skeleton.png' },
  { id: 'demon',     name: 'Demonic Bureaucrat',        baseHp: 18, baseDamage: 5, dodgeChance: 0,   debuffOnHit: 'darkMagic', emoji: '📄', image: 'Assets/Boss enemies/demonic bureaucrat.png' },
  { id: 'imp',       name: 'Imp Casino Owner',          baseHp: 21, baseDamage: 4, dodgeChance: 0.2, debuffOnHit: null,        emoji: '🎲', image: 'Assets/Boss enemies/Imp casino owner.png' },
  { id: 'moose',     name: 'The Wailing Moose',         baseHp: 30, baseDamage: 3, dodgeChance: 0,   debuffOnHit: 'poison',    emoji: '🦌', image: 'Assets/Boss enemies/Moose.png' },
  { id: 'thing',     name: 'The Thing Behind The Wall', baseHp: 16, baseDamage: 3, dodgeChance: 0,   debuffOnHit: 'fear',      emoji: '👁', image: 'Assets/Boss enemies/The thing behind the wall.png' },
  // Takes mana with every hit that gets through (manaDrain)
  { id: 'toll',      name: 'The Toll Collector',        baseHp: 20, baseDamage: 5, dodgeChance: 0,   debuffOnHit: null, manaDrain: true, emoji: '💰', image: 'Assets/Boss enemies/Toll Collector.png' },
  // Wears down one random item with every hit that gets through (gearWear)
  { id: 'repossessor', name: 'The Repossessor',         baseHp: 22, baseDamage: 5, dodgeChance: 0,   debuffOnHit: null, gearWear: true, emoji: '📋', image: 'Assets/Boss enemies/Repossessor.png' },
];

// Explore & rest-ambush enemies — separate visual identities, same scaling rules.
// Each type has variants: { name, image }. spawnEnemy picks a random variant per encounter.
var EXPLORE_ENEMIES = [
  {
    id: 'sp', emoji: '🎸',
    name: 'The Skeleton Punk',
    description: 'Died in 2003. Hasn\'t updated his look. Still thinks it\'s edgy.',
    baseHp: 14, baseDamage: 6, dodgeChance: 0, debuffOnHit: null,
    variants: [
      { name: 'Pavel, The Skeleton Punk',  image: 'Assets/Exploration and rest enemies/SP.png'   },
      { name: 'Hank, The Skeleton Punk',   image: 'Assets/Exploration and rest enemies/SP 1.png' },
      { name: 'Borek, The Skeleton Punk',  image: 'Assets/Exploration and rest enemies/SP 2.png' },
      { name: 'Marek, The Skeleton Punk',  image: 'Assets/Exploration and rest enemies/SP 3.png' },
    ],
  },
  {
    id: 'sm', emoji: '🪖',
    name: 'Not so important Sergeant Major',
    description: 'He\'s not a boss. He\'s middle management. He\'ll remind you several times. He was also reported to HR several times. Have you seen his tongue?',
    baseHp: 18, baseDamage: 5, dodgeChance: 0, debuffOnHit: 'darkMagic',
    variants: [
      { name: 'Jacek, Not so important Sergeant Major',  image: 'Assets/Exploration and rest enemies/SM.png'   },
      { name: 'Jessie, Not so important Sergeant Major', image: 'Assets/Exploration and rest enemies/SM 1.png' },
      { name: 'Radek, Not so important Sergeant Major',  image: 'Assets/Exploration and rest enemies/SM 2.png' },
      { name: 'Tonda, Not so important Sergeant Major',  image: 'Assets/Exploration and rest enemies/SM 3.png' },
      { name: 'Franta, Not so important Sergeant Major', image: 'Assets/Exploration and rest enemies/SM 6.png' },
      { name: 'Lojza, Not so important Sergeant Major',  image: 'Assets/Exploration and rest enemies/SM 7.png' },
    ],
  },
  {
    id: 'blob', emoji: '🟢',
    name: 'The Blob which clogged the toilet',
    description: 'You ventured into the sewers. What did you expected to find? Besides shajt and ugly monsters.',
    baseHp: 12, baseDamage: 4, dodgeChance: 0.2, debuffOnHit: null,
    variants: [
      { name: 'Zajac, The Blob which clogged the toilet',  image: 'Assets/Exploration and rest enemies/Blob 1.png' },
      { name: 'Pepik, The Blob which clogged the toilet',  image: 'Assets/Exploration and rest enemies/Blob 2.png' },
      { name: 'Wulfric, The Blob which clogged the toilet', image: 'Assets/Exploration and rest enemies/Blob 3.png' },
      { name: 'Aldric, The Blob which clogged the toilet',  image: 'Assets/Exploration and rest enemies/Blob 4.png' },
      { name: 'Vlcek, The Blob which clogged the toilet',  image: 'Assets/Exploration and rest enemies/Blob 5.png' },
      { name: 'Godwin, The Blob which clogged the toilet', image: 'Assets/Exploration and rest enemies/Blob 6.png' },
      { name: 'Vasek, The Blob which clogged the toilet',  image: 'Assets/Exploration and rest enemies/Blob 7.png' },
    ],
  },
  {
    id: 'goat', emoji: '🐐',
    name: 'A Goat',
    description: 'Just a Goat... A tad bit mad.',
    // Innate masochism, not an inflicted debuff — the Goat's own missing HP boosts its own
    // damage, same formula as the player's masochism weaponBuff but a lower ceiling
    // (BALANCE.goatMasochism, one step up every 5 depths).
    baseHp: 24, baseDamage: 3, dodgeChance: 0, debuffOnHit: null, masochist: true,
    variants: [
      { name: 'Aurek, A Goat', image: 'Assets/Exploration and rest enemies/Goat.png'   },
      { name: 'Brona, A Goat', image: 'Assets/Exploration and rest enemies/Goat 2.png' },
      { name: 'Grunk, A Goat', image: 'Assets/Exploration and rest enemies/Goat 3.png' },
    ],
  },
  {
    id: 'pope', emoji: '🍷',
    name: 'Drunken dead pope',
    description: 'When he gets drunk, he gets annoying. Sadly, he\'s drunk since he died. ...Centuries ago.',
    baseHp: 16, baseDamage: 5, dodgeChance: 0, debuffOnHit: 'fear',
    variants: [
      { name: 'Gannet, Drunken dead pope',   image: 'Assets/Exploration and rest enemies/Pope.png'   },
      { name: 'Florijan, Drunken dead pope', image: 'Assets/Exploration and rest enemies/Pope 1.png' },
      { name: 'Oldrich, Drunken dead pope',  image: 'Assets/Exploration and rest enemies/Pope 2.png' },
      { name: 'Ruda, Drunken dead pope',     image: 'Assets/Exploration and rest enemies/Pope 3.png' },
      { name: 'Leofric, Drunken dead pope',  image: 'Assets/Exploration and rest enemies/Pope 4.png' },
      { name: 'Oswin, Drunken dead pope',    image: 'Assets/Exploration and rest enemies/Pope 5.png' },
      { name: 'Beorn, Drunken dead pope',    image: 'Assets/Exploration and rest enemies/Pope 6.png' },
    ],
  },
  {
    id: 'worm', emoji: '🪱',
    name: 'Snarky Worm Therapeut',
    description: 'He will listen to your unfortunate fate. And then he will give just a bad advice.',
    baseHp: 16, baseDamage: 3, dodgeChance: 0, debuffOnHit: 'poison',
    variants: [
      { name: 'Pankraz, Snarky Worm Therapeut', image: 'Assets/Exploration and rest enemies/Worm.png'   },
      { name: 'Slavek, Snarky Worm Therapeut',  image: 'Assets/Exploration and rest enemies/Worm 1.png' },
      { name: 'Moric, Snarky Worm Therapeut',   image: 'Assets/Exploration and rest enemies/Worm 2.png' },
      { name: 'Vizek, Snarky Worm Therapeut',   image: 'Assets/Exploration and rest enemies/Worm 3.png' },
    ],
  },
];

function scaleEnemy(base, depth, isBoss) {
  const b = isBoss ? BALANCE.door : BALANCE.explore;
  var hp = Math.round(base.baseHp * (1 + b.hpPerDepth * depth + b.hpCurve * depth * depth) * b.hpMult);
  if (base.id === 'thing') {
    hp = Math.round(hp * (1 + (Math.random() * 0.30 - 0.15)));
  }
  const dmg = Math.max(1, Math.round((base.baseDamage + b.dmgPerDepth * depth + b.dmgCurve * depth * depth) * b.dmgMult));
  return {
    id: base.id, name: base.name, emoji: base.emoji,
    hp, maxHp: hp, shield: 0,
    damage: dmg, currentDamage: dmg,
    dodgeChance: base.dodgeChance,
    debuffOnHit: base.debuffOnHit,
    masochismStrength: base.masochist ? BALANCE.goatMasochism[depthStep(depth)] : undefined,
    manaDrain: base.manaDrain ? BALANCE.toll.manaDrain : 0,
    gearWear: base.gearWear ? BALANCE.repo.gearWear : 0,
    ramp: base.id === 'thing' ? Math.max(1, Math.round(dmg * BALANCE.thing.rampPct)) : 0,
    isBossVariant: !!isBoss,
  };
}

function spawnEnemy(depth, isBoss) {
  if (isBoss) {
    var base = ENEMIES[Math.floor(Math.random() * ENEMIES.length)];
    var e = scaleEnemy(base, depth, true);
    return Object.assign({}, e, { image: base.image });
  }
  // Explore / rest-ambush: pick a random type, then a random image variant
  var type    = EXPLORE_ENEMIES[Math.floor(Math.random() * EXPLORE_ENEMIES.length)];
  var variant = type.variants[Math.floor(Math.random() * type.variants.length)];
  var e = scaleEnemy(type, depth, false);
  return Object.assign({}, e, { name: variant.name, image: variant.image, description: type.description });
}
