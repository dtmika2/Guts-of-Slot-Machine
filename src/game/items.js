// Depends on: nothing

var ITEM_DATA = {
  weapon: [
    { name: 'Shovel',             tier: 'A', slot: 'weapon',      bonusDamage: 2 },
    { name: 'Rusty Sword',        tier: 'B', slot: 'weapon',      bonusDamage: 4 },
    { name: 'War Hammer',         tier: 'C', slot: 'weapon',      bonusDamage: 7 },
    { name: 'Obsidian Greataxe',  tier: 'D', slot: 'weapon',      bonusDamage: 11 },
  ],
  gloves: [
    { name: 'Bandages',           tier: 'A', slot: 'gloves',      doubleAttackChance: 0.10 },
    { name: 'Leather Gloves',     tier: 'B', slot: 'gloves',      doubleAttackChance: 0.18 },
    { name: 'Gauntlets of Fury',  tier: 'C', slot: 'gloves',      doubleAttackChance: 0.28 },
    { name: 'Berserker Wraps',    tier: 'D', slot: 'gloves',      doubleAttackChance: 0.40 },
  ],
  shield: [
    { name: "Skeleton's Ribcage", tier: 'A', slot: 'shield',      shieldPoints: 5 },
    { name: 'Turtle Shell',       tier: 'B', slot: 'shield',      shieldPoints: 8 },
    { name: 'Tower Shield',       tier: 'C', slot: 'shield',      shieldPoints: 13 },
    { name: 'Dragon Scale Aegis', tier: 'D', slot: 'shield',      shieldPoints: 20 },
  ],
  talisman: [
    { name: 'Obsidian Crystal',   tier: 'A', slot: 'talisman',    manaPerDamage: 20 },
    { name: 'Amber Pendant',      tier: 'B', slot: 'talisman',    manaPerDamage: 14 },
    { name: 'Void Shard',         tier: 'C', slot: 'talisman',    manaPerDamage: 9 },
    { name: 'Eye of the Abyss',   tier: 'D', slot: 'talisman',    manaPerDamage: 5 },
  ],
  shoes: [
    { name: 'Sandals',            tier: 'A', slot: 'shoes',       dodgeChance: 0.10 },
    { name: 'Leather Boots',      tier: 'B', slot: 'shoes',       dodgeChance: 0.16 },
    { name: 'Shadow Steps',       tier: 'C', slot: 'shoes',       dodgeChance: 0.24 },
    { name: 'Phantom Treads',     tier: 'D', slot: 'shoes',       dodgeChance: 0.35 },
  ],
  weaponBuff: [
    { name: 'Wyvern Poison Sack', tier: 'A', slot: 'weaponBuff',  debuffType: 'poison' },
    { name: 'Cursed Oil',         tier: 'B', slot: 'weaponBuff',  debuffType: 'darkMagic' },
    { name: 'Hellfire Resin',     tier: 'C', slot: 'weaponBuff',  debuffType: 'fire' },
    { name: 'Eldritch Ichor',     tier: 'D', slot: 'weaponBuff',  debuffType: 'fear' },
  ],
  lightSource: [
    { name: 'Matches',            tier: 'A', slot: 'lightSource', lootBonus: 0.05 },
    { name: 'Torch',              tier: 'B', slot: 'lightSource', lootBonus: 0.10 },
    { name: 'Lantern',            tier: 'C', slot: 'lightSource', lootBonus: 0.20 },
    { name: 'Lighting Orb',       tier: 'D', slot: 'lightSource', lootBonus: 0.30 },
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
  var item;
  do {
    var tier = rollTier(depth);
    var slot = SLOTS[Math.floor(Math.random() * SLOTS.length)];
    item = ITEM_DATA[slot][TIERS.indexOf(tier)];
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
  lightSource: 'Assets/Item - light.png',
  weapon:      'Assets/Item - shovel.png',
  gloves:      'Assets/Item - gloves.png',
  shield:      'Assets/Item - shield.png',
  talisman:    'Assets/Item - helmet.png',
  weaponBuff:  'Assets/Item - pouch.png',
  shoes:       'Assets/Item - shoes.png',
};

// One-line stat description used in UI
function itemStatLine(item) {
  if (!item) return '';
  if (item.slot === 'weapon')      return '+' + item.bonusDamage + ' damage';
  if (item.slot === 'gloves')      return Math.round(item.doubleAttackChance * 100) + '% double attack';
  if (item.slot === 'shield')      return '+' + item.shieldPoints + ' shield HP';
  if (item.slot === 'talisman')    return '1 mana per ' + item.manaPerDamage + ' dmg dealt';
  if (item.slot === 'shoes')       return Math.round(item.dodgeChance * 100) + '% dodge';
  if (item.slot === 'weaponBuff')  return 'attacks apply ' + item.debuffType;
  if (item.slot === 'lightSource') return '+' + Math.round(item.lootBonus * 100) + '% loot chance';
  return '';
}
