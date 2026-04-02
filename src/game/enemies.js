/*
  ENEMY DEFINITIONS — src/game/enemies.js

  Data and scaling logic for all regular and boss enemy variants.

  Role:
  - Exports ENEMIES: an array of 5 base enemy definitions.
    Each entry contains:
    {
      id: string,           // e.g., 'metalhead', 'demon', 'imp', 'moose', 'thing'
      name: string,
      baseHp: number,
      baseDamage: number,
      dodgeChance: number,  // 0 for most; 0.2 for Imp
      debuffOnHit: string | null,  // 'poison', 'darkMagic', 'fire', 'fear', or null
      passiveNote: string   // description of passive behavior (e.g., damage ramp for Thing)
    }
  - Exports scaleEnemy(enemy, depth, isBoss): returns a full combat-ready enemy object
    with stats scaled for the given depth.
    Regular:  hp = base_hp * (1 + 0.15 * depth), damage = base_damage + floor(depth * 0.8)
    Boss:     uses ~70% of the regular scaled stats
  - Exports spawnEnemy(depth, isBoss): picks a random enemy, scales it, and returns
    the combat-ready object. Used by exploration.js and the door/boss logic.
  - Boss variants have an additional `mechanic` field referencing the boss logic
    in bosses.js, but enemy stats themselves live here.
  - The base stats at depth 0 match the GDD table exactly:
    Metalhead: 20 HP / 7 dmg, Demon: 18 HP / 5 dmg (Dark Magic),
    Imp: 12 HP / 4 dmg (20% dodge), Moose: 30 HP / 4 dmg (Poison),
    Thing: 16 HP / 3 dmg +1/round (Fear).
*/
