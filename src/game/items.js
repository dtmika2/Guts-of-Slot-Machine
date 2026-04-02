/*
  ITEM DATA & LOOT — src/game/items.js

  All item definitions and the depth-based loot table.

  Role:
  - Exports ITEMS: an object organized by slot type, each containing 4 tiers (A–D).
    Slots: weapon, gloves, shield, talisman, shoes, weaponBuff, lightSource.
    Each item entry: { name, tier, slot, ...statProps }
    e.g., weapon tier C: { name: 'War Hammer', tier: 'C', slot: 'weapon', bonusDamage: 7 }

  - Exports LOOT_TABLE: an array indexed by depth (capped at 10+).
    Each entry: { A: number, B: number, C: number, D: number }
    Probabilities sum to 1.0. Match the GDD table exactly.

  - Exports rollLoot(depth): picks a tier from LOOT_TABLE using Math.random(),
    then picks a random slot, then picks the item for that slot at that tier.
    Returns the full item object.

  - Exports applyItem(player, item): returns updated player state with the new item
    equipped. Replaces any existing item in that slot. Shield items reset the player's
    current shield points to the new item's value. Other stats update accordingly.

  - Exports getTotalPlayerDamage(player): sums baseDamage + weapon bonus.
  - Exports getLootChance(player): returns 0.30 + lightSource.lootBonus (or 0 if none).
*/
