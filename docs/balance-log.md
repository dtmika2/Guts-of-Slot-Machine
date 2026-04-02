# Balance Log — Crypt of Greed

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

(No adjustments yet — this section will be filled during playtesting.)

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
