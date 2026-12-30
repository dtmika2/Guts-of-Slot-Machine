# Balance Log — Guts of Slot Machine

This document tracks playtesting observations and balance adjustments.
It is **not** a formal changelog — it is a living notepad for tuning decisions.

All numbers in the GDD (`Inside of a Slot Machine.md`) are starting points.
Record what was changed, why, and what effect it had.

---

## Starting Values (from GDD)

| Stat | Value |
|------|-------|
| Player HP | 30 |
| Player Base Damage | 5 |
| Player Mana | 10 max |
| Explore loot base chance | 30% |
| Depth HP scaling | base * (1 + 0.15 * depth) |
| Depth damage scaling | base + floor(depth * 0.8) |
| Boss stat ratio vs regular | ~70% |
| Rest heal | 10% max HP + 2 mana |
| Rest ambush chance | 20% |
| Fountain heal | 20% max HP |
| Fountain mana drain chance | 15% |
| Chest compartment success | 50% |

---

## Adjustment Log

<!-- Format each entry as:
### Date — Area changed
**Before:** old value
**After:** new value
**Reason:** what was wrong
**Effect:** what changed in play feel
-->

### 2026-12-29 — Full rebalance towards a gradual falloff

Tuned with `tools/simulate.js`. Results are in `balancing_guide.md`.

| What | Before | After |
|---|---|---|
| Explore enemy HP | base * (1 + 0.09D) | base * (1 + 0.115D + 0.0031D²) * 0.95 |
| Explore enemy damage | base + floor(0.3D) | (base + 1.1D + 0.025D²) * 0.61 |
| Doorman HP | base * (1 + 0.09D) * 0.85 | base * (1 + 0.078D + 0.0017D²) * 0.94 |
| Doorman damage | (base + floor(0.7D)) * 0.65 | (base + 0.84D + 0.017D²) * 0.68 |
| Pope base HP / damage | 20 / 6 | 16 / 5 |
| Goat base HP | 30 | 24 |
| Imp base HP | 12 | 21 |
| Poison on player | 1 per round | 1 / 2 / 3 / 4 at D0 / 5 / 10 / 15 |
| Dark magic on player | 1% lost turns | 5 / 10 / 15 / 20% |
| Fear on player | -33% damage | -20 / -30 / -40 / -50% |
| Goat masochism | up to +15% | up to +15 / 25 / 35 / 50% |
| Loot tiers | best odds at depth 10 | best odds at depth 20 |
| Loot chance | fixed 70% + light | also -3% per chest, +6% per explore fight, resets each depth |
| Hidden compartment | 50% | 35-65%, by dexterity |
| Demon signature | +2 damage | +30% of his base damage |
| Imp flip, win | 2x damage | 2x damage and the Imp loses his turn |
| Moose limb | no effect until all 4 are gone | each takes 25% off its damage |
| Thing, "Look at it" | freezes ramp for 2 rounds, it still attacks | resets and freezes the ramp, no attack that round |
| Thing ramp | +1 per round | +15% of its damage per round, at least 1 |
| Durability | none | 20 / 25 / 30 / 35 / 40 attacks (tier A-E), attacks on doormen only |
| Broken shield | nothing | 1 / 2 / 3 / 4 / 5 points per fight |
| Tier E (cursed only) | none | +16 damage, 36% double attack, 28 shield, 1 mana per 3 dmg, 42% dodge, +24% loot; poison 7, dark magic 36%, masochism +90%, fear -80% |
| Peaceful door exit | no max HP, no coins | same rewards as a kill |

### 2026-12-30 — Looking at the Thing costs something again

**Before:** it did not attack while watched; ramp +15% of its damage per round
**After:** it attacks while watched, as in the design document; ramp +60% per round
**Reason:** free looks made looking three times at the start always right
**Effect:** striking is better in a short fight, looking in a long one

### 2026-12-30 — Doorman mechanics

| What | Before | After |
|---|---|---|
| Demon, chance to pass | fixed 80% | 80%, moved by 10% up or down after each of the first two papers |
| Demon, attacking | ended the papers for good | the papers stay available until his decision |
| Imp, 3 flips | 3 each, in a row, a normal attack resets | 3 for the player, 2 for him, in any order, nothing resets |
| Toll price | shown before paying | only the range is shown, except for the last payment |
| Toll Collector's hits | also take 2 mana | take no mana: a fight cost about as much mana as paying, so paying was always right |
| Repossessor | every hit that costs HP also wears an item by 3 | half of his attacks cost HP, the other half wear two items by 3 each |

**Effect:** a little harder overall (sensible 39 / 18 / 8 / 2% at depths 10 / 15 / 20 / 25), mostly from the last two. The Imp kills a player who never stops flipping in 7% of fights, one who stops after his first win in 1%. The Repossessor costs much less HP in a fight.

---

## Known Design Tensions to Watch

- **Mana economy:** 10 max, Spell costs 1, Invisibility costs 3, Rest gives 2.
  If Rest is too safe (ambush chance too low), mana becomes trivially abundant.
  If Rest ambush chance is too high, players never Rest and mana starves.

- **Explore vs Door risk trade-off:** Exploration combat enemies are 30-40% stronger
  in raw stats. If this gap is too small, players always Explore (free loot attempt).
  If too large, players rush doors and skip exploration entirely.

- **Infinite scaling as soft cap:** Player power peaks when they have all D-tier items.
  The question is: at what depth do enemies outpace full D-tier loadout?
  Target: full D-tier should feel powerful until roughly depth 7-9.

- **Imp Casino streak mechanic:** 3-win surrender is strong. If players always flip
  and streaks happen too fast, boss becomes trivial. Monitor flip variance.

- **The Thing's ramp:** +1 damage/round can spiral fast at high depths where base
  damage is already high. May need a cap or different ramp formula at depth 5+.

## Poison on enemies starts a round later, 30 December 2026

The hit that poisons an enemy no longer bites in the same round. That was only extra damage on the first hit. It costs one bite per fight.

| Reaches depth | 5 | 10 | 15 | 20 | 25 |
|---|---|---|---|---|---|
| Sensible, before | 79% | 38% | 18% | 8.3% | 2.2% |
| Sensible, now | 79% | 37% | 17% | 6.6% | 2.1% |

3000 runs each, same seed.
