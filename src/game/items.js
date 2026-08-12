// Depends on: nothing

var ITEM_DATA = {
  weapon: [
    { name: 'Shovel',             tier: 'A', slot: 'weapon', bonusDamage: 2,  image: 'Assets/Loot/Shovel.png' },
    { name: 'Weak Hammer',        tier: 'B', slot: 'weapon', bonusDamage: 4,  image: 'Assets/Loot/Weak Hammer.png' },
    { name: 'Chipped Blade',      tier: 'C', slot: 'weapon', bonusDamage: 7,  image: 'Assets/Loot/Chipped Blade.png' },
    { name: 'Berserker Greataxe', tier: 'D', slot: 'weapon', bonusDamage: 11, image: 'Assets/Loot/Berserker Greataxe.png' },
  ],
  gloves: [
    { name: 'Boxer Gloves',           tier: 'A', slot: 'gloves', doubleAttackChance: 0.10, image: 'Assets/Loot/Boxer Gloves.png' },
    { name: 'Biker Agile Gloves',     tier: 'B', slot: 'gloves', doubleAttackChance: 0.14, image: 'Assets/Loot/Biker Agile Gloves.png' },
    { name: 'Skinned Hands',          tier: 'C', slot: 'gloves', doubleAttackChance: 0.20, image: 'Assets/Loot/Skinned Hands.png' },
    { name: 'Bandages of a dead man', tier: 'D', slot: 'gloves', doubleAttackChance: 0.28, image: 'Assets/Loot/Bandages of a Dead Man.png' },
  ],
  shield: [
    { name: "Skeleton's Ribcage",  tier: 'A', slot: 'shield', shieldPoints: 5,  image: 'Assets/Loot/Skeletons Ribcage.png' },
    { name: 'Turtle Shell',        tier: 'B', slot: 'shield', shieldPoints: 8,  image: 'Assets/Loot/Turtle Shell.png' },
    { name: 'Reliable Iron Shield',tier: 'C', slot: 'shield', shieldPoints: 13, image: 'Assets/Loot/Reliable Iron Shield.png' },
    { name: 'Dragon Scale Aegis',  tier: 'D', slot: 'shield', shieldPoints: 20, image: 'Assets/Loot/Dragon Scale Aegis.png' },
  ],
  talisman: [
    { name: 'Half Empty Booze', tier: 'A', slot: 'talisman', manaPerDamage: 20, image: 'Assets/Loot/Half Empty Booze.png' },
    { name: 'Obsidian Crystal', tier: 'B', slot: 'talisman', manaPerDamage: 14, image: 'Assets/Loot/Obsidian Crystal.png' },
    { name: 'Tooth Necklace',   tier: 'C', slot: 'talisman', manaPerDamage: 9,  image: 'Assets/Loot/Tooth Necklace.png' },
    { name: 'Eye of the Abyss', tier: 'D', slot: 'talisman', manaPerDamage: 5,  image: 'Assets/Loot/Eye of the Abyss.png' },
  ],
  shoes: [
    { name: 'Sandals',                 tier: 'A', slot: 'shoes', dodgeChance: 0.10, image: 'Assets/Loot/Sandals.png' },
    { name: 'Sneakers',                tier: 'B', slot: 'shoes', dodgeChance: 0.16, image: 'Assets/Loot/Sneakers.png' },
    { name: "Cowboy 'Yeehaa' boots",   tier: 'C', slot: 'shoes', dodgeChance: 0.24, image: 'Assets/Loot/Cowboy Yeehaa Boots.png' },
    { name: 'Roller skates',           tier: 'D', slot: 'shoes', dodgeChance: 0.35, image: 'Assets/Loot/Roller Skates.png' },
  ],
  weaponBuff: [
    // poison — debuffStrength = HP lost by enemy per round
    { name: 'Wyvern Poison Sack', tier: 'A', slot: 'weaponBuff', debuffType: 'poison',    debuffStrength: 1 },
    { name: 'Venomous Fang',      tier: 'B', slot: 'weaponBuff', debuffType: 'poison',    debuffStrength: 2 },
    { name: 'Basilisk Bile',      tier: 'C', slot: 'weaponBuff', debuffType: 'poison',    debuffStrength: 3 },
    { name: 'Plagued Essence',    tier: 'D', slot: 'weaponBuff', debuffType: 'poison',    debuffStrength: 5 },
    // darkMagic — debuffStrength = enemy turn-skip chance
    { name: 'Cursed Oil',         tier: 'A', slot: 'weaponBuff', debuffType: 'darkMagic', debuffStrength: 0.05 },
    { name: 'Shadow Hex',         tier: 'B', slot: 'weaponBuff', debuffType: 'darkMagic', debuffStrength: 0.10 },
    { name: 'Void Rune',          tier: 'C', slot: 'weaponBuff', debuffType: 'darkMagic', debuffStrength: 0.18 },
    { name: 'Eldritch Tome',      tier: 'D', slot: 'weaponBuff', debuffType: 'darkMagic', debuffStrength: 0.28 },
    // masochism — debuffStrength = ceiling multiplier on the wearer's own outgoing damage,
    // reached at 20% HP remaining (see _masochismMultiplier in combat.js)
    { name: 'Split Knuckles',     tier: 'A', slot: 'weaponBuff', debuffType: 'masochism', debuffStrength: 1.20 },
    { name: 'Old Scar Tissue',    tier: 'B', slot: 'weaponBuff', debuffType: 'masochism', debuffStrength: 1.35 },
    { name: "Martyr's Girdle",    tier: 'C', slot: 'weaponBuff', debuffType: 'masochism', debuffStrength: 1.50 },
    { name: 'Broken Halo',        tier: 'D', slot: 'weaponBuff', debuffType: 'masochism', debuffStrength: 1.70 },
    // fear — debuffStrength = enemy outgoing damage multiplier (lower = more reduced)
    { name: 'Eldritch Ichor',     tier: 'A', slot: 'weaponBuff', debuffType: 'fear',      debuffStrength: 0.75 },
    { name: 'Dread Shard',        tier: 'B', slot: 'weaponBuff', debuffType: 'fear',      debuffStrength: 0.60 },
    { name: 'Terror Idol',        tier: 'C', slot: 'weaponBuff', debuffType: 'fear',      debuffStrength: 0.45 },
    { name: 'Soul Crusher',       tier: 'D', slot: 'weaponBuff', debuffType: 'fear',      debuffStrength: 0.30 },
  ],
  lightSource: [
    { name: 'Matches',      tier: 'A', slot: 'lightSource', lootBonus: 0.05, image: 'Assets/Loot/Matches.png' },
    { name: 'Lighter',      tier: 'B', slot: 'lightSource', lootBonus: 0.07, image: 'Assets/Loot/Lighter.png' },
    { name: 'Lantern',      tier: 'C', slot: 'lightSource', lootBonus: 0.13, image: 'Assets/Loot/Lantern.png' },
    { name: 'Lighting Orb', tier: 'D', slot: 'lightSource', lootBonus: 0.18, image: 'Assets/Loot/Lighting Orb.png' },
  ],
};

// Depth-based tier probabilities (GDD table, capped at depth 10+)
var LOOT_TABLE = [
  { A: 1.00, B: 0.00, C: 0.00, D: 0.00 },
  { A: 0.80, B: 0.20, C: 0.00, D: 0.00 },
  { A: 0.60, B: 0.40, C: 0.00, D: 0.00 },
  { A: 0.40, B: 0.40, C: 0.20, D: 0.00 },
  { A: 0.25, B: 0.40, C: 0.30, D: 0.05 },
  { A: 0.15, B: 0.35, C: 0.35, D: 0.15 },
  { A: 0.05, B: 0.30, C: 0.40, D: 0.25 },
  { A: 0.00, B: 0.25, C: 0.45, D: 0.30 },
  { A: 0.00, B: 0.20, C: 0.45, D: 0.35 },
  { A: 0.00, B: 0.15, C: 0.45, D: 0.40 },
  { A: 0.00, B: 0.10, C: 0.45, D: 0.45 },
];

var TIERS = ['A', 'B', 'C', 'D'];
var SLOTS = Object.keys(ITEM_DATA);

function rollTier(depth) {
  var row = LOOT_TABLE[Math.min(depth, 10)];
  var r = Math.random();
  var cum = 0;
  for (var i = 0; i < TIERS.length; i++) {
    cum += row[TIERS[i]];
    if (r < cum) return TIERS[i];
  }
  return 'A';
}

function rollLoot(depth, exclude) {
  var debuffTypes = ['poison', 'darkMagic', 'masochism', 'fear'];
  var item;
  do {
    var tier = rollTier(depth);
    var slot = SLOTS[Math.floor(Math.random() * SLOTS.length)];
    if (slot === 'weaponBuff') {
      var debuffType = debuffTypes[Math.floor(Math.random() * debuffTypes.length)];
      item = ITEM_DATA.weaponBuff.filter(function(i) { return i.debuffType === debuffType && i.tier === tier; })[0];
    } else {
      item = ITEM_DATA[slot][TIERS.indexOf(tier)];
    }
  } while (exclude && item.name === exclude.name);
  return item;
}

// Equip an item onto the player. Returns updated player state.
// Shield items reset current shield HP to the item's shieldPoints.
function applyItem(player, item) {
  var newEquipment = Object.assign({}, player.equipment);
  newEquipment[item.slot] = item;
  var newPlayer = Object.assign({}, player, { equipment: newEquipment });
  if (item.slot === 'shield') newPlayer.shield = item.shieldPoints;
  return newPlayer;
}

function getLootChance(player) {
  var bonus = (player.equipment && player.equipment.lightSource)
    ? player.equipment.lightSource.lootBonus : 0;
  return Math.min(1, 0.70 + bonus); // base 70% loot / 30% combat
}

// Slot → representative image path (used in inventory overlay and loot screen)
var SLOT_IMAGES = {
  lightSource: 'Assets/Loot/Lighter.png',
  weapon:      'Assets/Loot/Shovel.png',
  gloves:      'Assets/Loot/Boxer Gloves.png',
  shield:      'Assets/Loot/Skeletons Ribcage.png',
  talisman:    'Assets/Loot/Tooth Necklace.png',
  weaponBuff:  'Assets/Loot/Pouch.png',
  shoes:       'Assets/Loot/Sandals.png',
};

// One-line stat description used in UI
function itemStatLine(item) {
  if (!item) return '';
  if (item.slot === 'weapon')      return '+' + item.bonusDamage + ' damage';
  if (item.slot === 'gloves')      return Math.round(item.doubleAttackChance * 100) + '% double attack';
  if (item.slot === 'shield')      return '+' + item.shieldPoints + ' shield HP';
  if (item.slot === 'talisman')    return '1 mana per ' + item.manaPerDamage + ' dmg dealt';
  if (item.slot === 'shoes')       return Math.round(item.dodgeChance * 100) + '% dodge';
  if (item.slot === 'weaponBuff') {
    if (item.debuffType === 'poison')    return 'enemy bleeds ' + item.debuffStrength + ' HP/rnd on hit';
    if (item.debuffType === 'darkMagic') return 'enemy skips ' + Math.round(item.debuffStrength * 100) + '% of turns on hit';
    if (item.debuffType === 'masochism') return '+dmg as your HP drops below 80% (up to +' + Math.round((item.debuffStrength - 1) * 100) + '% at 20% HP or lower)';
    if (item.debuffType === 'fear')      return 'enemy deals -' + Math.round((1 - item.debuffStrength) * 100) + '% dmg on hit';
  }
  if (item.slot === 'lightSource') return '+' + Math.round(item.lootBonus * 100) + '% loot chance';
  return '';
}
