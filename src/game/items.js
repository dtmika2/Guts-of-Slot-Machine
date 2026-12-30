// Depends on: balance.js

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
    { name: 'Wyvern Poison Sack', tier: 'A', slot: 'weaponBuff', debuffType: 'poison',    debuffStrength: 1, image: 'Assets/Loot/Wyvern Poison Sack.png' },
    { name: 'Venomous Fang',      tier: 'B', slot: 'weaponBuff', debuffType: 'poison',    debuffStrength: 2, image: 'Assets/Loot/Venomous Fang.png' },
    { name: 'Basilisk Bile',      tier: 'C', slot: 'weaponBuff', debuffType: 'poison',    debuffStrength: 3, image: 'Assets/Loot/Basilisk Bile.png' },
    { name: 'Plagued Essence',    tier: 'D', slot: 'weaponBuff', debuffType: 'poison',    debuffStrength: 5, image: 'Assets/Loot/Plagued Essence.png' },
    // darkMagic — debuffStrength = enemy turn-skip chance
    { name: 'Cursed Oil',         tier: 'A', slot: 'weaponBuff', debuffType: 'darkMagic', debuffStrength: 0.05, image: 'Assets/Loot/Cursed Oil.png' },
    { name: 'Shadow Hex',         tier: 'B', slot: 'weaponBuff', debuffType: 'darkMagic', debuffStrength: 0.10, image: 'Assets/Loot/Shadow Hex.png' },
    { name: 'Void Rune',          tier: 'C', slot: 'weaponBuff', debuffType: 'darkMagic', debuffStrength: 0.18, image: 'Assets/Loot/Void Rune.png' },
    { name: 'Eldritch Tome',      tier: 'D', slot: 'weaponBuff', debuffType: 'darkMagic', debuffStrength: 0.28, image: 'Assets/Loot/Eldritch Tome.png' },
    // masochism — debuffStrength = ceiling multiplier on the wearer's own outgoing damage,
    // reached at 20% HP remaining (see _masochismMultiplier in combat.js)
    { name: 'Split Knuckles',     tier: 'A', slot: 'weaponBuff', debuffType: 'masochism', debuffStrength: 1.20, image: 'Assets/Loot/Split Knuckles.png' },
    { name: 'Old Scar Tissue',    tier: 'B', slot: 'weaponBuff', debuffType: 'masochism', debuffStrength: 1.35, image: 'Assets/Loot/Old Scar Tissue.png' },
    { name: "Martyr's Girdle",    tier: 'C', slot: 'weaponBuff', debuffType: 'masochism', debuffStrength: 1.50, image: 'Assets/Loot/Martyrs Girdle.png' },
    { name: 'Broken Halo',        tier: 'D', slot: 'weaponBuff', debuffType: 'masochism', debuffStrength: 1.70, image: 'Assets/Loot/Broken Halo.png' },
    // fear — debuffStrength = enemy outgoing damage multiplier (lower = more reduced)
    { name: 'Eldritch Ichor',     tier: 'A', slot: 'weaponBuff', debuffType: 'fear',      debuffStrength: 0.75, image: 'Assets/Loot/Eldritch Ichor.png' },
    { name: 'Dread Shard',        tier: 'B', slot: 'weaponBuff', debuffType: 'fear',      debuffStrength: 0.60, image: 'Assets/Loot/Dread Shard.png' },
    { name: 'Terror Idol',        tier: 'C', slot: 'weaponBuff', debuffType: 'fear',      debuffStrength: 0.45, image: 'Assets/Loot/Terror Idol.png' },
    { name: 'Soul Crusher',       tier: 'D', slot: 'weaponBuff', debuffType: 'fear',      debuffStrength: 0.30, image: 'Assets/Loot/Soul Crusher.png' },
  ],
  lightSource: [
    { name: 'Matches',      tier: 'A', slot: 'lightSource', lootBonus: 0.05, image: 'Assets/Loot/Matches.png' },
    { name: 'Lighter',      tier: 'B', slot: 'lightSource', lootBonus: 0.07, image: 'Assets/Loot/Lighter.png' },
    { name: 'Lantern',      tier: 'C', slot: 'lightSource', lootBonus: 0.13, image: 'Assets/Loot/Lantern.png' },
    { name: 'Lighting Orb', tier: 'D', slot: 'lightSource', lootBonus: 0.18, image: 'Assets/Loot/Lighting Orb.png' },
  ],
};

// Tier E exists only as cursed luck versions of tier D items. Same fields as ITEM_DATA.
var TIER_E = {
  weapon:      { bonusDamage: 16 },
  gloves:      { doubleAttackChance: 0.36 },
  shield:      { shieldPoints: 28 },
  talisman:    { manaPerDamage: 3 },
  shoes:       { dodgeChance: 0.42 },
  lightSource: { lootBonus: 0.24 },
  weaponBuff:  {
    poison:    { debuffStrength: 7 },
    darkMagic: { debuffStrength: 0.36 },
    masochism: { debuffStrength: 1.90 },
    fear:      { debuffStrength: 0.20 },
  },
};

// Tier odds by depth, one row every 2 depths (0, 2, 4 ... 20+). Odd depths take the average
// of their neighbours, so the best odds arrive at depth 20.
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
  var pos = Math.min(depth, 20) / 2;
  var lo = LOOT_TABLE[Math.floor(pos)], hi = LOOT_TABLE[Math.ceil(pos)];
  var r = Math.random();
  var cum = 0;
  for (var i = 0; i < TIERS.length; i++) {
    cum += (lo[TIERS[i]] + hi[TIERS[i]]) / 2;
    if (r < cum) return TIERS[i];
  }
  return 'A';
}

function _findItem(slot, tier, debuffType) {
  return ITEM_DATA[slot].filter(function(i) { return i.tier === tier && (!debuffType || i.debuffType === debuffType); })[0];
}

// Turns an ITEM_DATA entry into an item the player can hold: full durability, maybe cursed.
// A cursed luck item keeps its look but has the stats of the tier above.
function forgeItem(base, cursed) {
  var item = Object.assign({}, base, { baseName: base.name });
  if (cursed) {
    var next = TIERS[TIERS.indexOf(base.tier) + 1];
    var better = next ? _findItem(base.slot, next, base.debuffType)
      : (base.slot === 'weaponBuff' ? TIER_E.weaponBuff[base.debuffType] : TIER_E[base.slot]);
    item = Object.assign({}, item, better, {
      name: 'Cursed luck "' + base.name + '"',
      baseName: base.name,
      image: base.image,
      tier: next || 'E',
      cursed: true,
    });
  }
  if (item.slot !== 'shield') {
    item.maxDurability = BALANCE.durability[item.tier];
    item.durability = item.maxDurability;
  }
  return item;
}

// ─── Cursed luck: every cursed item worn tips all odds against the player ───

function cursedCount(player) {
  return Object.keys(player.equipment).filter(function(k) { return player.equipment[k] && player.equipment[k].cursed; }).length;
}
// Chance of something the player wants. Things that cannot happen stay at zero.
function oddsFor(player, p) {
  return p > 0 ? Math.max(0, p - cursedCount(player) * BALANCE.curse.oddsPerItem) : 0;
}
// Chance of something the player does not want.
function oddsAgainst(player, p) {
  return p > 0 ? Math.min(1, p + cursedCount(player) * BALANCE.curse.oddsPerItem) : 0;
}

// ─── Dexterity: the less you wear, the more nimble you are ──────────────────

function getDexterity(player) {
  var d = BALANCE.dexterity.base;
  Object.keys(player.equipment).forEach(function(k) { if (player.equipment[k]) d -= BALANCE.dexterity.weight[k]; });
  return Math.max(0, d);
}

// Chance that the hidden chest compartment pays off instead of springing its trap.
function getCompartmentChance(player, witnessEffects) {
  var d = BALANCE.dexterity;
  var p = d.compartmentBase + d.compartmentPerPoint * getDexterity(player)
    + (witnessEffects && witnessEffects.slimyLawyer ? 0.10 : 0);
  return oddsFor(player, p);
}

// Rough value of an item right now: tier, scaled by the condition it is in.
function itemWorth(item, player) {
  var tier = 'ABCDE'.indexOf(item.tier) + 1;
  var condition = item.slot === 'shield'
    ? (item.broken ? 0 : Math.min(1, player.shield / item.shieldPoints))
    : item.durability / item.maxDurability;
  return tier * (0.3 + 0.7 * condition);
}

// player is optional; it only matters for the higher curse chance on items you already wear.
function rollLoot(depth, exclude, player) {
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
  } while (exclude && item.name === exclude.baseName);
  var worn = player && player.equipment[item.slot];
  var owned = worn && worn.baseName === item.name;
  return forgeItem(item, Math.random() < (owned ? BALANCE.curse.ownedChance : BALANCE.curse.chance));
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

// What the next exploration can bring. state.lootModifier drops with every chest found and
// rises with every exploration fight. A witness takes its share evenly from loot and combat.
function getExploreOdds(state) {
  var L = BALANCE.loot;
  var light = state.player.equipment.lightSource;
  var chance = L.base + (light ? light.lootBonus : 0) + (state.lootModifier || 0);
  chance = oddsFor(state.player, Math.max(L.min, Math.min(L.max, chance)));
  var loot = Math.max(0, chance - L.witness / 2);
  return { witness: L.witness, loot: loot, combat: 1 - L.witness - loot };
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

// ─── Wording ────────────────────────────────────────────────────────────────
// {term|shown} marks a word that explains itself when clicked (see src/glossary.js).

function _pct(p) { return Math.round(p * 100) + '%'; }

// What an item does: what happens, when, and to whom.
function itemStatLine(item) {
  if (!item) return '';
  if (item.slot === 'weapon')      return '+' + item.bonusDamage + ' {damage|damage} with every attack';
  if (item.slot === 'gloves')      return _pct(item.doubleAttackChance) + ' chance that your attack deals {doubleDamage|double damage}';
  if (item.slot === 'shield')      return 'Absorbs ' + item.shieldPoints + ' damage in total. Does not refill';
  if (item.slot === 'talisman')    return '1 mana gained per ' + item.manaPerDamage + ' damage dealt';
  if (item.slot === 'shoes')       return _pct(item.dodgeChance) + ' chance to {dodge|avoid} an enemy attack completely';
  if (item.slot === 'lightSource') return 'When exploring: +' + _pct(item.lootBonus) + ' chance to find a {chest|chest} instead of an enemy';
  if (item.slot === 'weaponBuff') {
    if (item.debuffType === 'poison')    return '{poison|Poison} for your {belt|belt}: from the round after your first damaging hit, the enemy loses ' + item.debuffStrength + ' HP every round until the fight ends';
    if (item.debuffType === 'darkMagic') return '{darkMagic|Dark magic} for your {belt|belt}: after your first damaging hit, the enemy has a ' + _pct(item.debuffStrength) + ' chance to lose each of its turns until the fight ends';
    if (item.debuffType === 'fear')      return '{fear|Fear} for your {belt|belt}: after your first damaging hit, the enemy deals ' + _pct(1 - item.debuffStrength) + ' less damage until the fight ends';
    if (item.debuffType === 'masochism') return '{masochism|Masochism} for your {belt|belt}: the lower your HP, the harder you hit, up to +' + _pct(item.debuffStrength - 1) + ' damage at 20% HP';
  }
  return '';
}

// How a found item compares to the worn one, as an ending for itemStatLine. Empty if they can't be compared.
function itemCompareLine(item, worn, currentShield) {
  if (!worn) return '';
  if (item.slot === 'weaponBuff' && item.debuffType !== worn.debuffType) return '';
  if (item.slot === 'shield') return '. Yours has ' + (currentShield || 0) + ' left';
  if (item.slot === 'talisman') return item.manaPerDamage === worn.manaPerDamage ? ', same as now' : ', now it is per ' + worn.manaPerDamage;
  var key = { weapon: 'bonusDamage', gloves: 'doubleAttackChance', shoes: 'dodgeChance', lightSource: 'lootBonus', weaponBuff: 'debuffStrength' }[item.slot];
  var diff = item[key] - worn[key], size = Math.abs(diff);
  if (size < 0.0001) return ', same as now';
  // The strength of a fear item is what is left of the enemy's damage, so lower is better
  var more = item.debuffType === 'fear' ? diff < 0 : diff > 0;
  var whole = item.slot === 'weapon' || item.debuffType === 'poison';
  return ', ' + (whole ? size : _pct(size)) + (more ? ' more' : ' less') + ' than now';
}

// True if the player already wears a better version of the found item.
function itemIsWeaker(item, worn, currentShield) {
  if (!worn) return false;
  if (item.slot === 'shield') return !worn.broken && item.shieldPoints <= currentShield;
  if (item.slot === 'weaponBuff' && item.debuffType !== worn.debuffType) return false;
  var a = 'ABCDE'.indexOf(item.tier), b = 'ABCDE'.indexOf(worn.tier);
  return a < b || (a === b && worn.durability >= item.durability);
}

// Condition of an item. Pass currentShield (player.shield) for a shield that is being worn.
function itemConditionLine(item, currentShield) {
  if (!item) return '';
  if (item.slot === 'shield') {
    var min = BALANCE.brokenShieldPoints[item.tier];
    if (item.broken) return '{brokenShield|Broken}: absorbs only ' + min + ' damage per fight';
    return (currentShield !== undefined ? currentShield + ' of ' + item.shieldPoints + ' left. ' : '') + '{brokenShield|Once broken}, only ' + min + ' per fight';
  }
  return 'Durability ' + item.durability + ' of ' + item.maxDurability;
}

function itemCurseLine(item) {
  return item && item.cursed ? '{cursed|Cursed luck}: every chance roll is ' + _pct(BALANCE.curse.oddsPerItem) + ' worse for you' : '';
}
