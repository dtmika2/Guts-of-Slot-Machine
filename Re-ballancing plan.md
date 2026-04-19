# Balancing Guide Plan

## Context
Player is experiencing two failure modes: (a) naked players become unviable against explore enemies around D10–D15, while (b) equipped players trivialize every encounter by D10+. The goal is a comprehensive `balancing_guide.md` in the project root documenting current numbers, identifying exact breakpoints, and proposing concrete fixes.

---

## File to Create
`C:\Users\DTMik\Documents\GitHub\Inside of a Slot Machine\Guts of Slot Machine\balancing_guide.md`

---

## Formulas to Document (already in codebase)

| Formula | Source |
|---------|--------|
| Player maxHp at depth D | `30 + D * 5` (`_combatVictory` in combat.js) |
| Explore enemy HP | `round(baseHp * (1 + 0.09 * D))` |
| Explore enemy dmg | `round(baseDamage + floor(D * 0.3))` |
| Boss HP | `round(baseHp * (1 + 0.09 * D) * 0.85)` |
| Boss dmg | `round((baseDamage + floor(D * 0.7)) * 0.65)` |
| Fountain heal | `floor(maxHp * 0.20)`, 15% chance → drain 5 mana instead |
| Rest heal | `floor(maxHp * 0.10)` + 2 mana |
| Loot chance | `min(1, 0.70 + lightSource.lootBonus)` |

---

## Pre-Computed Enemy Stats (depths 0, 5, 10, 15, 20, 25)

### Explore Enemies

| Enemy | Base HP | Base Dmg | Debuff | D0 hp/dmg | D5 hp/dmg | D10 hp/dmg | D15 hp/dmg | D20 hp/dmg | D25 hp/dmg |
|-------|---------|----------|--------|-----------|-----------|------------|------------|------------|------------|
| Skeleton Punk | 14 | 6 | none | 14/6 | 20/7 | 27/9 | 33/10 | 39/12 | 46/13 |
| Sergeant Major | 18 | 5 | darkMagic | 18/5 | 26/6 | 34/8 | 42/9 | 50/11 | 59/12 |
| Blob | 12 | 4 | none | 12/4 | 17/5 | 23/7 | 28/8 | 34/10 | 39/11 |
| Goat | 30 | 3 | poison | 30/3 | 44/4 | 57/6 | 71/7 | 84/9 | 98/10 |
| Pope | 20 | 6 | fire→player | 20/6 | 29/7 | 38/9 | 47/10 | 56/12 | 65/13 |
| Worm | 16 | 3 | fear→player | 16/3 | 23/4 | 30/6 | 38/7 | 45/9 | 52/10 |

Rest enemies: same stats, enemy deals one free ambush hit before round 0.

### Boss Enemies

| Boss | Base HP | Base Dmg | Debuff | D0 hp/dmg | D5 hp/dmg | D10 hp/dmg | D15 hp/dmg | D20 hp/dmg | D25 hp/dmg |
|------|---------|----------|--------|-----------|-----------|------------|------------|------------|------------|
| Metalhead | 20 | 7 | none | 17/5 | 25/7 | 32/9 | 40/11 | 48/14 | 55/16 |
| Demon | 18 | 5 | darkMagic | 15/3 | 22/5 | 29/8 | 36/10 | 43/12 | 50/14 |
| Imp | 12 | 4 | none (20% dodge) | 10/3 | 15/5 | 19/7 | 24/9 | 29/12 | 33/14 |
| Moose | 30 | 3 | poison | 26/2 | 37/4 | 48/7 | 60/8 | 71/11 | 83/13 |
| Thing | 16 | 3 | fear | 14/2 | 20/4 | 26/7 | 32/8 | 38/11 | 44/13 |

---

## Player Stats & Equipment Loadouts

### Player HP Progression
| Depth | 0 | 5 | 10 | 15 | 20 | 25 |
|-------|---|---|----|----|----|-----|
| Max HP | 30 | 55 | 80 | 105 | 130 | 155 |
| Fountain heal (20%) | 6 | 11 | 16 | 21 | 26 | 31 |
| Rest heal (10%) | 3 | 5 | 8 | 10 | 13 | 15 |

### Loot Tier Table (from items.js, capped at D10)
| Depth | Tier A | Tier B | Tier C | Tier D |
|-------|--------|--------|--------|--------|
| 0 | 100% | 0% | 0% | 0% |
| 5 | 15% | 35% | 35% | 15% |
| 10+ | 0% | 10% | 45% | 45% |

### Equipment Loadouts (5/7 slots: weapon, gloves, shield, shoes, weaponBuff)

**Rule: 4 items at floor tier for depth, 1 item (weapon) at higher tier.**

| Depth | Floor Tier | Weapon (higher) | Gloves | Shield | Shoes | WeaponBuff (fire) |
|-------|-----------|-----------------|--------|--------|-------|-------------------|
| D0 | A | +2 (Shovel A) | 10% dbl (Boxer) | 5 shield | 10% dodge | ×1.20 fire |
| D5 | B | +7 (Chipped Blade C) | 18% dbl (Biker) | 8 shield | 16% dodge | ×1.35 fire |
| D10 | C | +11 (Greataxe D) | 28% dbl (Skinned) | 13 shield | 24% dodge | ×1.50 fire |
| D15 | C | +11 (Greataxe D) | 28% dbl | 13 shield | 24% dodge | ×1.50 fire |
| D20 | C | +11 (Greataxe D) | 28% dbl | 13 shield | 24% dodge | ×1.50 fire |
| D25 | C | +11 (Greataxe D) | 28% dbl | 13 shield | 24% dodge | ×1.50 fire |

### Effective Damage Per Round (equipped, no gloves proc)

Round 0 (spell ×1.5): `round(baseDmg * 1.5)`  
Round 1+ (fire active): `round(baseDmg * fireMult)`

| Depth | Base dmg | Spell R0 | Fire R1+ | Expected/rnd (gloves) |
|-------|----------|----------|----------|-----------------------|
| D0 | 7 | 11 | 8 | 7×1.10 = 7.7 |
| D5 | 12 | 18 | 16 | 12×1.18 = 14.2 |
| D10 | 16 | 24 | 24 | 16×1.28 = 20.5 |
| D15 | 16 | 24 | 24 | 20.5 |
| D20 | 16 | 24 | 24 | 20.5 |
| D25 | 16 | 24 | 24 | 20.5 |

---

## Exemplar Fight: Goat (Deterministic — spell R0, fire buff, no gloves proc)

Combat order per round: (1) player poison tick, (2) player attacks, (3) if enemy dead → victory, (4) enemy attacks, (5) if player dead → game over.

### Naked Fight vs Goat

| Depth | P HP | G HP/dmg | Rounds | P dmg taken | P HP remaining | @ 80% HP? | @ 50% HP? |
|-------|------|----------|--------|-------------|---------------|-----------|-----------|
| D0 | 30 | 30/3 | 6 | 20 (15+5) | **10 (33%)** | 24–20=4 ✓ barely | 15–20= –5 ✗ |
| D5 | 55 | 44/4 | 9 | 40 (32+8) | **15 (27%)** | 44–40=4 ✓ barely | 27–40= –13 ✗ |
| D10 | 80 | 57/6 | 12 | 77 (66+11) | **3 (4%)** | 64–77= –13 ✗ **FAILS** | dies |
| D15 | 105 | 71/7 | — | — | **DIES round 13** | dies | dies |
| D20 | 130 | 84/9 | — | — | **DIES round 12** | dies | dies |
| D25 | 155 | 98/10 | — | — | **DIES round 11** | dies | dies |

Key calculation detail for each naked fight (track HP round-by-round):
- D0: melee hits=5, poison ticks=5. Total damage=15+5=20.
- D5: melee hits=8, poison ticks=8. Total=32+8=40.
- D10: melee hits=11, poison ticks=11. Total=66+11=77.
- D15: Player has 1 HP when goat dies — but player dies first in round 13. Goat has 1 HP remaining at that point.
- D20: Player dies in round 12, goat has ~14 HP left.
- D25: Player dies in round 11, goat has ~8 HP left.

### Equipped Fight vs Goat (spell R0 + fire, no gloves proc, shield available)

| Depth | P HP | G HP/dmg | Rounds | P HP remaining | @ 80% HP? |
|-------|------|----------|--------|----------------|-----------|
| D0 | 30 | 30/3 | 4 | **24 (80%)** | ✓ (18 HP) |
| D5 | 55 | 44/4 | 3 | **54 (98%)** | ✓ trivial |
| D10 | 80 | 57/6 | 3 | **79 (99%)** | ✓ trivial |
| D15 | 105 | 71/7 | 3 | **103 (98%)** | ✓ trivial |
| D20 | 130 | 84/9 | 4 | **114 (88%)** | ✓ easy |
| D25 | 155 | 98/10 | 5 | **125 (81%)** | ✓ easy |

Fight breakdown (equipped, D0): R0 deal 11 (goat 19), goat hits shield (5→2). R1 deal 8 (goat 11), goat hits shield (2→0, 1 HP dmg+poison). R2 poison tick (28 HP), deal 8 (goat 3), goat 3. R3 poison tick (24 HP), deal 8 (goat dead).

Fight breakdown (equipped, D5): R0 deal 18 (goat 26), shield absorbs 4 (→4). R1 deal 16 (goat 10), shield absorbs 4 (→0), poison applied. R2 poison tick (54), deal 16 (goat dead).

Fight breakdown (equipped, D10): R0 deal 24 (goat 33), shield absorbs 6 (→7). R1 deal 24 (goat 9), shield absorbs 6 (→1), poison applied. R2 poison tick (79), deal 24 (goat dead).

Fight breakdown (equipped, D20): R0 deal 24 (goat 60), shield absorbs 9 (→4). R1 deal 24 (goat 36), shield absorbs 4 + 5 HP dmg (125). Poison applied. R2 poison 1 (124), deal 24 (goat 12), goat 9 (115). R3 poison 1 (114), deal 24 (goat dead).

Fight breakdown (equipped, D25): R0 deal 24 (goat 74), shield absorbs 10 (→3). R1 deal 24 (goat 50), shield absorbs 3 + 7 HP dmg (148). Poison. R2 poison 1 (147), deal 24 (goat 26), goat 10 (137). R3 poison 1 (136), deal 24 (goat 2), goat 10 (126). R4 poison 1 (125), deal 24 (goat dead).

---

## Survivability Checks: All Bosses at All Depths (Naked)

Formula: `ceil(bossHP / 5)` = rounds player needs to kill; `ceil(playerHP / bossDmg)` = rounds player survives.  
Target: kill_rounds ≤ survive_rounds − 2 (2-round buffer).

| Boss | D0 (30 HP) | D5 (55 HP) | D10 (80 HP) | D15 (105 HP) | D20 (130 HP) | D25 (155 HP) |
|------|-----------|-----------|------------|--------------|--------------|--------------|
| Metalhead | 4 < 6 ✓ | 5 < 8 ✓ | 7 < 9 ✓ | 8 < 10 ✓ | 10 < 10 ⚠️ TIE | **11 > 10 ✗ FAIL** |
| Demon | 3 < 10 ✓ | 5 < 11 ✓ | 6 < 10 ✓ | 8 < 11 ✓ | 9 < 11 ✓ | 10 < 12 ✓ |
| Imp | 2 < 10 ✓ | 3 < 11 ✓ | 4 < 12 ✓ | 5 < 12 ✓ | 6 < 11 ✓ | 7 < 12 ✓ |
| Moose | 6 < 15 ✓ | 8 < 14 ✓ | 10 < 12 ✓ | 12 < 14 ✓ | **15 > 12 ✗** (flat only) | **17 > 12 ✗** (flat only) |
| Thing | 3 < 15 ✓ | 4 < 14 ✓ | 6 < 12 ✓ | 7 < 14 ✓ | 9 < 12 ✓ | 9 < 12 ✓ |

Note on Moose: the flat check ignores the limb mechanic. With optimal play (destroy all 4 limbs first), the Moose stops attacking — the fight becomes a safe damage race. The real risk is the limb phase (3 melee hits + poison) and then body kills require patience but safety. Moose is NOT a real failure with optimal play; flag as "mechanic-dependent."

Critical failure: **Metalhead D25 is a genuine naked loss** (player deals 50 of 55 needed damage before dying).

---

## Balance Issues Found

### Issue 1: Naked player can't survive explore Goat beyond D10
- At D10: 3 HP remaining (4%) — borderline
- At D15: player dies in round 13, goat at 1 HP — narrow miss
- At D20+: player dies mid-fight
- Root cause: Goat HP scales ×1+0.09D → outpaces player's flat 5 dmg; poison stacks compound this

### Issue 2: Equipped player trivializes all encounters from D5
- D5 goat fight: 3 rounds, 98% HP remaining
- D10–D25: 3–5 rounds, 80–99% HP remaining
- The gap between naked (barely alive) and equipped (untouched) is enormous
- Fire ×1.5 + spell ×1.5 = ×2.25 effective damage multiplier on R1+

### Issue 3: Player HP grows too fast relative to boss damage
- At D20: 130 HP vs bosses doing 11–14 dmg/round = 9–12 rounds to kill player
- Bosses feel trivial because large HP pool outpaces boss DPS
- Metalhead D25: boss dmg is 16, but player has 155 HP = fight lasts 10 rounds; yet player needs 11 rounds to kill boss → real naked failure

### Issue 4: Boss damage outpaces design intent at high depths
- CLAUDE.md intent: "Exploration enemies stronger ~30–40% more raw stats"
- Reality at D25: SP explore deals 13, Metalhead boss deals 16 — boss does MORE damage than explore enemy
- This violates design intent; boss dmgPerDepth (0.7) scales too fast vs explore (0.3)

### Issue 5: HP scaling creates late-game triviality for equipped players
- At D20 equipped: 130 HP, goat deals 9 dmg, player deals ~24 — ratio of 2.7:1 in player's favor
- With 24% dodge, shield 13: player takes negligible damage each fight
- The expected "2-4 round buffer" becomes an 8-11 round buffer

---

## Proposed Fixes

### Fix 1: Diminishing HP gain per depth crossing
**Current:** `newMaxHp = 30 + newDepth * 5` (always +5)  
**Proposed:** Step-down bonus:
```
const step = Math.max(1, 5 - Math.floor(newDepth / 5));
newMaxHp = prevMaxHp + step;
```
- D1–5: +5/depth → max 55 (same as current ✓)
- D6–10: +4/depth → 55+20=75 (current: 80)
- D11–15: +3/depth → 75+15=90 (current: 105)
- D16–20: +2/depth → 90+10=100 (current: 130)
- D21–25: +1/depth → 100+5=105 (current: 155)

Impact: D25 HP drops from 155 → 105, significantly reducing the HP buffer that trivializes late-game bosses.

### Fix 2: Fountain heal decreases with depth
**Current:** `floor(maxHp * 0.20)` always  
**Proposed:** `floor(maxHp * max(0.12, 0.20 - 0.02 * floor(depth / 5)))`
- D0–4: 20% → floor(55 × 0.20) = 11 HP
- D5–9: 18% → floor(55 × 0.18) = 9 HP
- D10–14: 16% → floor(75 × 0.16) = 12 HP (combined with new HP values)
- D15–19: 14% → floor(90 × 0.14) = 12 HP
- D20+: 12% → floor(100 × 0.12) = 12 HP

With new HP scale, fountain heal stays roughly flat (10–12 HP) through the whole game instead of ramping up (currently 31 HP at D25).

### Fix 3: Boss dmgPerDepth reduced from 0.7 to 0.3
Aligns boss damage with design intent ("explore enemies ~30–40% stronger").  
**Proposed boss dmg formula:** `round((baseDamage + floor(D * 0.3)) * 0.65)`

Re-check survivability (new D25 HP = 105):

| Boss | New D25 hp/dmg | Kill rnds | Survive rnds | Result |
|------|---------------|-----------|--------------|--------|
| Metalhead | 55 / round((7+7)×0.65)=9 | 11 | ceil(105/9)=12 | ✓ |
| Demon | 50 / round((5+7)×0.65)=8 | 10 | ceil(105/8)=14 | ✓ |
| Imp | 33 / round((4+7)×0.65)=7 | 7 | ceil(105/7)=15 | ✓ |
| Moose | 83 / round((3+7)×0.65)=7 | 17 | ceil(105/7)=15 | ✗ (flat, mechanic-dependent) |
| Thing | 44 / round((3+7)×0.65)=7 | 9 | ceil(105/7)=15 | ✓ |

All bosses pass except Moose (flat check only — limb mechanic makes this survivable in practice, same as current).

### Fix 4 (optional): Increase explore enemy dmgPerDepth 0.3 → 0.4–0.5
Addresses "equipped player trivializes everything" by making enemies hit harder late-game.

At dmgPerDepth=0.4:
- D20 Goat: dmg = round(3 + floor(20×0.4)) = round(3+8) = 11 (up from 9)
- D25 Goat: dmg = round(3 + floor(25×0.4)) = round(3+10) = 13 (up from 10)

With new equipped player at D20 (100 HP, same weapon): takes ~22 dmg per fight instead of ~17 → HP remaining drops from 88% to 78%. More meaningful but still comfortable.

This fix is **optional** — lower priority than Fixes 1–3 but worth testing.

---

## Guide Document Structure

The `balancing_guide.md` file will contain these sections in order:

1. **Overview & Design Goals** — survivability targets, item tier assumptions
2. **Formulas Reference** — all scaling formulas from the codebase
3. **Player HP & Healing Table** — current vs proposed (both columns)
4. **Loot Tier Distribution Table** — from items.js LOOT_TABLE
5. **Equipment Loadouts** — definitions for D0/D5/D10+ scenarios
6. **Explore Enemy Stat Table** — all 6 types at depths 0–25
7. **Boss Enemy Stat Table** — all 5 types at depths 0–25
8. **Rest Enemy Note** — same as explore + ambush hit clarification
9. **Effective Player Damage Table** — naked and equipped at each depth
10. **Goat Exemplar Fight** — round-by-round for all 6 depth checkpoints, both naked and equipped (with spell/fire/gloves)
11. **Survivability Check Table** — all bosses vs naked player (flat check)
12. **Balance Issues Identified** — the 5 issues above
13. **Proposed Fixes** — the 3–4 fixes above with code snippets and re-verified numbers
14. **Quick Reference: Target Ratios** — the "2–4 round buffer" goal visualized per depth

---

## Files to Modify (none during guide creation)
The guide is a pure analysis document. No game code changes in this step.

## Critical Files Referenced
- `src/game/enemies.js` — all base stats and scaleEnemy()
- `src/game/combat.js` — resolveRound(), _applyDamage(), _combatVictory() (HP gain formula)
- `src/game/items.js` — ITEM_DATA, LOOT_TABLE, all tier stats
- `src/game/bossFight.js` — resolveMooseLimb() for mechanic context
- `src/game/state.js` — initialState (30 HP, 5 baseDamage), FOUNTAIN_DRINK (20% heal)
- `src/game/exploration.js` — resolveRest() (10% heal, ambush)

## Verification
After creating the guide, open the game and play to D10+ and verify:
- Fight durations match the table predictions
- Shield absorption and poison behavior match the exemplar fight simulations
- Fountain heal amount matches the formula at current depth
