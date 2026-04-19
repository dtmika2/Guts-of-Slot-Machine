# Crypt of Greed — Balancing Guide

> Analysis snapshot. All numbers derived directly from source code. No code is changed by this document.

---

## 1. Design Goals

**Target survivability ratio:** The player should always be 2–4 rounds ahead of the enemy in a straight kill race.
- If the enemy needs 9 rounds to kill the player (full HP), the player should kill the enemy in 5–7.
- At **80% HP**: player wins every encounter.
- At **50–80% HP**: player mostly wins; some losses are acceptable.
- At **below 25% HP**: survival is unlikely without luck (dodge procs, boss mechanics, etc.).

**Naked player rule (from CLAUDE.md):** A player with no equipment (5 base damage, current-depth HP) must always be able to kill every boss before dying, assuming player attacks first each round.

---

## 2. Formulas Reference

All formulas taken directly from the codebase.

| System | Formula | Source file |
|--------|---------|-------------|
| Player maxHp at depth D | `30 + D × 5` | combat.js `_combatVictory` |
| Explore enemy HP | `round(baseHp × (1 + 0.09 × D))` | enemies.js `scaleEnemy` |
| Explore enemy dmg | `round(baseDamage + floor(D × 0.3))` | enemies.js `scaleEnemy` |
| Boss HP | `round(baseHp × (1 + 0.09 × D) × 0.85)` | enemies.js `scaleEnemy` |
| Boss dmg | `round((baseDamage + floor(D × 0.7)) × 0.65)` | enemies.js `scaleEnemy` |
| Fountain heal | `floor(maxHp × 0.20)` · 15% chance → drain 5 mana instead | state.js `FOUNTAIN_DRINK` |
| Rest heal | `floor(maxHp × 0.10)` + 2 mana | exploration.js `resolveRest` |
| Loot chance | `min(1.0, 0.70 + lightSource.lootBonus)` | items.js `getLootChance` |
| Loot tier cap depth | Probabilities lock at depth 10+ | items.js `LOOT_TABLE` |
| Ambush chance (rest) | `min(0.60, consecutiveRests × 0.10)` · +10% per bodybuilder penalty | exploration.js |

**Combat round order:** (1) player poison tick, (2) player attacks, (3) if enemy HP ≤ 0 → victory, (4) enemy poison tick, (5) enemy attacks, (6) if player HP ≤ 0 → death.

Fire debuff timing: fire debuff is applied *after* the first successful hit — the multiplier activates on round 1 onward, not round 0.

---

## 3. Player HP & Healing

### Current scaling

| Depth | Max HP | Fountain heal (20%) | Rest heal (10%) | Heal from fountain as % of total |
|-------|--------|---------------------|-----------------|----------------------------------|
| 0 | 30 | 6 | 3 | 20% |
| 5 | 55 | 11 | 5 | 20% |
| 10 | 80 | 16 | 8 | 20% |
| 15 | 105 | 21 | 10 | 20% |
| 20 | 130 | 26 | 13 | 20% |
| 25 | 155 | 31 | 15 | 20% |

### Proposed scaling (Fix 1 + Fix 2 — see Section 9)

| Depth | Max HP (proposed) | HP gain | Fountain heal (proposed %) | Fountain HP |
|-------|-------------------|---------|---------------------------|-------------|
| 0 | 30 | — | 20% | 6 |
| 5 | 55 | +5/depth | 18% | 9 |
| 10 | 75 | +4/depth | 16% | 12 |
| 15 | 90 | +3/depth | 14% | 12 |
| 20 | 100 | +2/depth | 12% | 12 |
| 25 | 105 | +1/depth | 12% | 12 |

Proposed fountain heal stays flat at ~12 HP throughout mid-to-late game, preventing the regen from scaling out of control.

---

## 4. Loot Tier Distribution

From `LOOT_TABLE` in items.js (probabilities lock at depth ≥ 10):

| Depth | Tier A | Tier B | Tier C | Tier D |
|-------|--------|--------|--------|--------|
| 0 | 100% | 0% | 0% | 0% |
| 1 | 80% | 20% | 0% | 0% |
| 2 | 60% | 40% | 0% | 0% |
| 3 | 40% | 40% | 20% | 0% |
| 4 | 25% | 40% | 30% | 5% |
| 5 | 15% | 35% | 35% | 15% |
| 6 | 5% | 30% | 40% | 25% |
| 7 | 0% | 25% | 45% | 30% |
| 8 | 0% | 20% | 45% | 35% |
| 9 | 0% | 15% | 45% | 40% |
| 10+ | 0% | 10% | 45% | 45% |

---

## 5. Item Stats by Tier

| Slot | Tier A | Tier B | Tier C | Tier D |
|------|--------|--------|--------|--------|
| Weapon (bonus dmg) | +2 | +4 | +7 | +11 |
| Gloves (double atk %) | 10% | 18% | 28% | 40% |
| Shield (shield HP) | 5 | 8 | 13 | 20 |
| Shoes (dodge %) | 10% | 16% | 24% | 35% |
| WeaponBuff: poison (HP/rnd) | 1 | 2 | 3 | 5 |
| WeaponBuff: dark magic (skip %) | 5% | 10% | 18% | 28% |
| WeaponBuff: fire (dmg mult) | ×1.20 | ×1.35 | ×1.50 | ×1.70 |
| WeaponBuff: fear (enemy dmg mult) | ×0.75 | ×0.60 | ×0.45 | ×0.30 |
| Light Source (loot bonus) | +5% | +10% | +20% | +30% |
| Talisman (mana per dmg dealt) | 1/20 | 1/14 | 1/9 | 1/5 |

---

## 6. Equipment Loadouts (Reference Scenarios)

**Assumption:** Player has 5 of 7 slots filled (weapon, gloves, shield, shoes, weaponBuff — the combat-relevant five). Talisman and lightSource excluded from combat calculations.

**Rule:** 4 items at the *floor* tier for that depth range; 1 item (weapon) at *one tier higher*.

Floor tier: the lowest tier with ≥15% drop probability. At D0 only A exists; at D5 floor=B; at D10+ floor=C.

| Depth | Weapon | Gloves | Shield | Shoes | WeaponBuff | Base dmg | Spell R0 | Fire R1+ |
|-------|--------|--------|--------|-------|------------|----------|----------|----------|
| D0 | +2 (A) | 10% dbl (A) | 5 shield (A) | 10% dodge (A) | ×1.20 fire (A) | **7** | 11 | 8 |
| D5 | +7 (C) | 18% dbl (B) | 8 shield (B) | 16% dodge (B) | ×1.35 fire (B) | **12** | 18 | 16 |
| D10 | +11 (D) | 28% dbl (C) | 13 shield (C) | 24% dodge (C) | ×1.50 fire (C) | **16** | 24 | 24 |
| D15 | +11 (D) | 28% dbl (C) | 13 shield (C) | 24% dodge (C) | ×1.50 fire (C) | **16** | 24 | 24 |
| D20 | +11 (D) | 28% dbl (C) | 13 shield (C) | 24% dodge (C) | ×1.50 fire (C) | **16** | 24 | 24 |
| D25 | +11 (D) | 28% dbl (C) | 13 shield (C) | 24% dodge (C) | ×1.50 fire (C) | **16** | 24 | 24 |

Note: Item power plateaus at D10 under this scenario because the floor/higher rule keeps you at C/D. A full D-tier loadout would be: 16 dmg base, spell 24, fire ×1.70 → round(16×1.70)=27, gloves 40% → 27×1.40=37.8 expected. Not represented here; this table shows the pessimistic equipped case.

Expected damage per round with gloves (no double attack proc guaranteed, but statistical expectation):

| Depth | Base | With gloves (×(1+chance)) | After spell+fire |
|-------|------|---------------------------|-----------------|
| D0 | 7 | 7.7 | R0: 11, R1+: 8.8 |
| D5 | 12 | 14.2 | R0: 18, R1+: 18.9 |
| D10+ | 16 | 20.5 | R0: 24, R1+: 30.7 |

---

## 7. Explore Enemy Stat Tables

### HP and damage at each depth checkpoint

**Skeleton Punk** — baseHp 14, baseDmg 6, debuff: none

| Depth | HP | Dmg |
|-------|----|-----|
| 0 | 14 | 6 |
| 5 | 20 | 7 |
| 10 | 27 | 9 |
| 15 | 33 | 10 |
| 20 | 39 | 12 |
| 25 | 46 | 13 |

**Sergeant Major** — baseHp 18, baseDmg 5, debuff: darkMagic (player skips attack with small %)

| Depth | HP | Dmg |
|-------|----|-----|
| 0 | 18 | 5 |
| 5 | 26 | 6 |
| 10 | 34 | 8 |
| 15 | 42 | 9 |
| 20 | 50 | 11 |
| 25 | 59 | 12 |

**Blob** — baseHp 12, baseDmg 4, dodgeChance 20%, debuff: none

| Depth | HP | Dmg |
|-------|----|-----|
| 0 | 12 | 4 |
| 5 | 17 | 5 |
| 10 | 23 | 7 |
| 15 | 28 | 8 |
| 20 | 34 | 10 |
| 25 | 39 | 11 |

**Goat** — baseHp 30, baseDmg 3, debuff: poison on player (1 HP/rnd, no weapon needed)

| Depth | HP | Dmg |
|-------|----|-----|
| 0 | 30 | 3 |
| 5 | 44 | 4 |
| 10 | 57 | 6 |
| 15 | 71 | 7 |
| 20 | 84 | 9 |
| 25 | 98 | 10 |

**Pope** — baseHp 20, baseDmg 6, debuff: fire on player (player takes ×1.20 from all sources while debuffed)

| Depth | HP | Dmg | Dmg with fire on player |
|-------|----|-----|------------------------|
| 0 | 20 | 6 | 7 |
| 5 | 29 | 7 | 8 |
| 10 | 38 | 9 | 11 |
| 15 | 47 | 10 | 12 |
| 20 | 56 | 12 | 14 |
| 25 | 65 | 13 | 16 |

**Worm** — baseHp 16, baseDmg 3, debuff: fear on player (player deals floor(dmg × 0.67) while feared)

| Depth | HP | Dmg | Player dmg (feared) |
|-------|----|-----|---------------------|
| 0 | 16 | 3 | floor(5×0.67)=3 |
| 5 | 23 | 4 | floor(5×0.67)=3 |
| 10 | 30 | 6 | floor(5×0.67)=3 |
| 15 | 38 | 7 | floor(5×0.67)=3 |
| 20 | 45 | 9 | floor(5×0.67)=3 (naked) |
| 25 | 52 | 10 | floor(5×0.67)=3 |

---

## 8. Boss Enemy Stat Tables

HP multiplier: ×0.85. Dmg multiplier: ×0.65. Boss dmgPerDepth: 0.7 (see Issue 4).

**Metalhead** — baseHp 20, baseDmg 7, debuff: none

| Depth | HP | Dmg |
|-------|----|-----|
| 0 | 17 | 5 |
| 5 | 25 | 7 |
| 10 | 32 | 9 |
| 15 | 40 | 11 |
| 20 | 48 | 14 |
| 25 | 55 | 16 |

**Demonic Bureaucrat** — baseHp 18, baseDmg 5, debuff: darkMagic · mechanic: per-round sign/fight decision, 3 signs = 80% free pass

| Depth | HP | Dmg |
|-------|----|-----|
| 0 | 15 | 3 |
| 5 | 22 | 5 |
| 10 | 29 | 8 |
| 15 | 36 | 10 |
| 20 | 43 | 12 |
| 25 | 50 | 14 |

**Imp Casino Owner** — baseHp 12, baseDmg 4, dodgeChance 20% · mechanic: coin flip for 2× damage; 3-win streak = surrender; 3-loss = full heal

| Depth | HP | Dmg |
|-------|----|-----|
| 0 | 10 | 3 |
| 5 | 15 | 5 |
| 10 | 19 | 7 |
| 15 | 24 | 9 |
| 20 | 29 | 12 |
| 25 | 33 | 14 |

**The Wailing Moose** — baseHp 30, baseDmg 3, debuff: poison · mechanic: 4 limbs (80% hit, 20% dodge each); destroy all → Moose stops attacking but retains body HP

| Depth | HP | Dmg |
|-------|----|-----|
| 0 | 26 | 2 |
| 5 | 37 | 4 |
| 10 | 48 | 7 |
| 15 | 60 | 8 |
| 20 | 71 | 11 |
| 25 | 83 | 13 |

**The Thing Behind The Wall** — baseHp 16, baseDmg 3, debuff: fear · mechanic: +1 damage/round ramp; "Look at it" freezes ramp 2 rounds; 3 looks reveals HP

| Depth | HP | Starting Dmg | Dmg after 5 rounds |
|-------|----|-------------|-------------------|
| 0 | 14 | 2 | 7 |
| 5 | 20 | 4 | 9 |
| 10 | 26 | 7 | 12 |
| 15 | 32 | 8 | 13 |
| 20 | 38 | 11 | 16 |
| 25 | 44 | 13 | 18 |

---

## 9. Rest Enemies

Rest enemies use the **same stats as explore enemies**. The difference: the enemy gets one **free ambush attack** before round 0 (before the player can act). This effectively adds one extra hit of damage to every rest-combat.

Rest enemy effective first-round burden vs naked player:

| Depth | Worst ambush hit (Skeleton Punk) | Best case (Goat) |
|-------|----------------------------------|------------------|
| 0 | 6 pre-damage | 3 pre-damage |
| 5 | 7 | 4 |
| 10 | 9 | 6 |
| 15 | 10 | 7 |
| 20 | 12 | 9 |
| 25 | 13 | 10 |

Ambush stack risk: `min(0.60, consecutiveRests × 0.10)`. After 6+ consecutive rests = 60% ambush chance every time.

---

## 10. Exemplar Fight: Goat vs Player

The Goat is used as the reference enemy because it has the highest base HP of all explore types (30), matching the Wailing Moose boss's base stats. This makes it the **worst-case explore encounter** for naked players.

Goat debuff: poisons the player on any hit that deals HP damage. Poison ticks 1 HP/rnd at start of each subsequent round (before player acts).

### 10a. Naked Player vs Goat

Combat order: poison tick → player hits → if goat dead, stop → goat hits → if player dead, stop.

**Depth 0 — Player: 30 HP · Goat: 30 HP / 3 dmg**

| Rnd | Player action | Goat HP | Goat action | Player HP | Notes |
|-----|--------------|---------|-------------|-----------|-------|
| 0 | Hit (5) | 25 | Hit (3) | 27 | Poison applied |
| 1 | Poison: –1. Hit (5) | 20 | Hit (3) | 23 | |
| 2 | Poison: –1. Hit (5) | 15 | Hit (3) | 19 | |
| 3 | Poison: –1. Hit (5) | 10 | Hit (3) | 15 | |
| 4 | Poison: –1. Hit (5) | 5 | Hit (3) | 11 | |
| 5 | Poison: –1. Hit (5) | **0** | — | **10** | Victory |

Damage taken: 15 melee + 5 poison = **20**. HP remaining: **10 (33%)**.
- At 80% HP (24): takes 20 → ends at 4. **Barely survives ✓**
- At 50% HP (15): takes 20 → ends at –5. **Dies ✗**

---

**Depth 5 — Player: 55 HP · Goat: 44 HP / 4 dmg**

| Rnd | Goat HP after player | Player HP after goat | Notes |
|-----|---------------------|---------------------|-------|
| 0 | 39 | 51 | Poison applied |
| 1 | 34 | 46 | Poison tick –1 |
| 2 | 29 | 41 | |
| 3 | 24 | 36 | |
| 4 | 19 | 31 | |
| 5 | 14 | 26 | |
| 6 | 9 | 21 | |
| 7 | 4 | 16 | |
| 8 | **–1** | **15** | Victory (no goat counterattack) |

9 rounds. Damage taken: 32 melee + 8 poison = **40**. HP remaining: **15 (27%)**.
- At 80% HP (44): takes 40 → ends at 4. **Barely survives ✓**
- At 50% HP (27–28): takes 40 → ends at –12. **Dies ✗**

---

**Depth 10 — Player: 80 HP · Goat: 57 HP / 6 dmg**

12 rounds to kill goat. Damage per round from round 1: 6 (melee) + 1 (poison) = 7.

| Rnd | Goat HP | Player HP |
|-----|---------|-----------|
| 0 | 52 | 74 |
| 1 | 47 | 67 |
| 2 | 42 | 60 |
| 3 | 37 | 53 |
| 4 | 32 | 46 |
| 5 | 27 | 39 |
| 6 | 22 | 32 |
| 7 | 17 | 25 |
| 8 | 12 | 18 |
| 9 | 7 | 11 |
| 10 | 2 | 4 |
| 11 | **–3** | **3** | Victory |

12 rounds. Damage taken: 66 melee + 11 poison = **77**. HP remaining: **3 (4%)**.
- At 80% HP (64): takes 77 → ends at –13. **DIES ✗ — BALANCE FAILURE**
- At 50% HP (40): **DIES**

---

**Depth 15 — Player: 105 HP · Goat: 71 HP / 7 dmg**

15 rounds needed to kill goat. Goat kills player in ~13 rounds. **Player dies first.**

| Rnd | Goat HP | Player HP |
|-----|---------|-----------|
| 0 | 66 | 98 |
| 1 | 61 | 90 |
| 2 | 56 | 82 |
| 3 | 51 | 74 |
| 4 | 46 | 66 |
| 5 | 41 | 58 |
| 6 | 36 | 50 |
| 7 | 31 | 42 |
| 8 | 26 | 34 |
| 9 | 21 | 26 |
| 10 | 16 | 18 |
| 11 | 11 | 10 |
| 12 | 6 | 2 |
| 13 | 1 | **–6** | **Player dies. Goat has 1 HP.** |

**DIES — BALANCE FAILURE.** Player was one hit away from winning.

---

**Depth 20 — Player: 130 HP · Goat: 84 HP / 9 dmg**

17 rounds to kill goat. Goat (with poison, 10 effective dmg/rnd from round 1) kills in ~13 rounds.

**Player dies in round 12. Goat has ~14 HP remaining. DIES.**

---

**Depth 25 — Player: 155 HP · Goat: 98 HP / 10 dmg**

20 rounds to kill goat. 11 effective dmg/rnd from round 1. Player dies ~round 13. Goat has ~8 HP remaining.

**DIES.**

---

### 10b. Equipped Player vs Goat

Spell is pre-cast (active on round 0). Fire weaponBuff equipped — debuff applies after first successful hit, so fire multiplier is active from round 1. No gloves proc modeled (treated as a statistical bonus noted separately). Shield absorbs damage in order received.

**Depth 0 — Player: 30 HP, dmg 7 (spell: 11, fire: 8) · Shield 5 · Goat: 30 HP / 3 dmg**

| Rnd | Player dmg | Goat HP | Goat hits | Shield | Player HP | Notes |
|-----|-----------|---------|-----------|--------|-----------|-------|
| 0 | 11 (spell) | 19 | 3 | 5→2 | 30 | Fire debuff applied |
| 1 | 8 (fire) | 11 | 3 | 2→0, 1 HP | 29 | Poison applied |
| 2 | Poison –1. 8 | 3 | 3 | 0 | 25 | |
| 3 | Poison –1. 8 | **–5** | — | — | **24** | Victory |

4 rounds. HP remaining: **24 (80%)**.
- At 80% HP (24): same fight → ends at 18. **Survives ✓**

Gloves bonus: 10% chance each round to deal 14/16 instead — negligible here.

---

**Depth 5 — Player: 55 HP, dmg 12 (spell: 18, fire: 16) · Shield 8 · Goat: 44 HP / 4 dmg**

| Rnd | Player dmg | Goat HP | Goat hits | Shield | Player HP | Notes |
|-----|-----------|---------|-----------|--------|-----------|-------|
| 0 | 18 (spell) | 26 | 4 | 8→4 | 55 | Fire debuff |
| 1 | 16 (fire) | 10 | 4 | 4→0 | 55 | Poison applied (no HP dmg yet) |
| 2 | Poison –1. 16 | **–6** | — | — | **54** | Victory |

3 rounds. HP remaining: **54 (98%)**.

Gloves (18%): expected 12×1.18=14.2 per non-spell round. Roughly one full extra hit's worth over the fight.

---

**Depth 10 — Player: 80 HP, dmg 16 (spell: 24, fire: 24) · Shield 13 · Goat: 57 HP / 6 dmg**

| Rnd | Player dmg | Goat HP | Goat hits | Shield | Player HP | Notes |
|-----|-----------|---------|-----------|--------|-----------|-------|
| 0 | 24 (spell) | 33 | 6 | 13→7 | 80 | Fire debuff |
| 1 | 24 (fire) | 9 | 6 | 7→1 | 80 | Poison applied (shield blocked) |
| 2 | Poison –1. 24 | **–15** | — | — | **79** | Victory |

3 rounds. HP remaining: **79 (99%)**.

---

**Depth 15 — Player: 105 HP, dmg 16 · Shield 13 · Goat: 71 HP / 7 dmg**

| Rnd | Player dmg | Goat HP | Goat hits | Shield | Player HP | Notes |
|-----|-----------|---------|-----------|--------|-----------|-------|
| 0 | 24 (spell) | 47 | 7 | 13→6 | 105 | Fire debuff |
| 1 | 24 (fire) | 23 | 7 | 6→0, 1 HP | 104 | Poison applied |
| 2 | Poison –1. 24 | **–1** | — | — | **103** | Victory |

3 rounds. HP remaining: **103 (98%)**.

---

**Depth 20 — Player: 130 HP, dmg 16 · Shield 13 · Goat: 84 HP / 9 dmg**

| Rnd | Player dmg | Goat HP | Goat hits | Shield | Player HP | Notes |
|-----|-----------|---------|-----------|--------|-----------|-------|
| 0 | 24 (spell) | 60 | 9 | 13→4 | 130 | Fire debuff |
| 1 | 24 (fire) | 36 | 9 | 4→0, 5 HP | 125 | Poison applied |
| 2 | Poison –1. 24 | 12 | 9 | 0 | 115 | |
| 3 | Poison –1. 24 | **–12** | — | — | **114** | Victory |

4 rounds. HP remaining: **114 (88%)**.

---

**Depth 25 — Player: 155 HP, dmg 16 · Shield 13 · Goat: 98 HP / 10 dmg**

| Rnd | Player dmg | Goat HP | Goat hits | Shield | Player HP | Notes |
|-----|-----------|---------|-----------|--------|-----------|-------|
| 0 | 24 (spell) | 74 | 10 | 13→3 | 155 | Fire debuff |
| 1 | 24 (fire) | 50 | 10 | 3→0, 7 HP | 148 | Poison applied |
| 2 | Poison –1. 24 | 26 | 10 | 0 | 137 | |
| 3 | Poison –1. 24 | 2 | 10 | 0 | 126 | |
| 4 | Poison –1. 24 | **–22** | — | — | **125** | Victory |

5 rounds. HP remaining: **125 (81%)**.

---

### 10c. Fight Summary

| Depth | Naked: HP remaining | Naked: result | Equipped: HP remaining | Gap |
|-------|--------------------|--------------|-----------------------|-----|
| D0 | 10 (33%) | **Barely survives** | 24 (80%) | 14 HP |
| D5 | 15 (27%) | **Barely survives** | 54 (98%) | 39 HP |
| D10 | 3 (4%) | **On the edge** | 79 (99%) | 76 HP |
| D15 | DIES (round 13) | **Fails** | 103 (98%) | — |
| D20 | DIES (round 12) | **Fails** | 114 (88%) | — |
| D25 | DIES (round 11) | **Fails** | 125 (81%) | — |

The gap between naked and equipped becomes extreme from D10 onward. Naked player can't survive the Goat from D10+ at 80% HP. Equipped player barely notices the fight.

---

## 11. Boss Survivability Checks (Naked Player)

Formula: `K = ceil(bossHP / 5)` (rounds player needs to kill). `S = ceil(playerHP / bossDmg)` (rounds player survives).  
Pass condition: `K < S` (player wins). Ideal: `K ≤ S − 2` (2-round buffer).

### Current values

| Boss | D0 (30 HP) | D5 (55 HP) | D10 (80 HP) | D15 (105 HP) | D20 (130 HP) | D25 (155 HP) |
|------|-----------|-----------|------------|--------------|--------------|--------------|
| Metalhead | K=4, S=6 ✓+2 | K=5, S=8 ✓+3 | K=7, S=9 ✓+2 | K=8, S=10 ✓+2 | K=10, S=10 **⚠️ TIE** | K=11, S=10 **✗ FAIL** |
| Demon | K=3, S=10 ✓ | K=5, S=11 ✓ | K=6, S=10 ✓ | K=8, S=11 ✓ | K=9, S=11 ✓ | K=10, S=12 ✓ |
| Imp | K=2, S=10 ✓ | K=3, S=11 ✓ | K=4, S=12 ✓ | K=5, S=12 ✓ | K=6, S=11 ✓ | K=7, S=12 ✓ |
| Moose | K=6, S=15 ✓ | K=8, S=14 ✓ | K=10, S=12 ✓ | K=12, S=14 ✓ | K=15, S=12 **✗ (flat)** | K=17, S=12 **✗ (flat)** |
| Thing | K=3, S=15 ✓ | K=4, S=14 ✓ | K=6, S=12 ✓ | K=7, S=14 ✓ | K=9, S=12 ✓ | K=9, S=12 ✓ |

**Moose note:** The flat check fails because the Moose's mechanic eliminates its ability to attack once all 4 limbs are destroyed. With optimal play (limb-targeting first), the player only takes ~3 melee hits before the Moose collapses, then grinds down the body passively with only poison ticking. Flat check is not a real failure for the Moose. See prior fight analysis.

**Metalhead D25 is a genuine hard failure.** Verified round-by-round: player deals 50 of 55 needed damage before dying in round 9. No mechanic saves this.

---

## 12. Balance Issues

### Issue 1 — Naked player can't survive the Goat from D10+

The Goat has the highest base HP (30) of any explore enemy. Combined with its poison debuff (1 HP/rnd from the goat's first hit, with no weapon needed on the goat's side), it becomes an HP drain race the naked player increasingly loses.

- **D0:** Survives at 33% HP. Tight but acceptable.
- **D5:** Survives at 27% HP. Very tight.
- **D10:** Survives at 4% HP (3 HP of 80). Borderline failure.
- **D15+:** Naked player dies every time.

Root cause: player damage is flat (5), but Goat HP scales ×1+0.09D. By D15 the goat has 71 HP = 15 rounds to kill. The combined goat + poison drain of 8 HP/round kills the player in 13.

The Pope and Worm are also problematic for naked players at D15+, but less catastrophically than the Goat.

### Issue 2 — Equipped player trivializes all encounters from D5

With spell (×1.5) + fire weaponBuff (×1.5) + weapon (+7 at D5), the equipped player deals 18 on round 0 and 16 on subsequent rounds. The Goat dies in 3 rounds at D5. At D10+, goats die in 3 rounds with the player at 99% HP.

The expected 2–4 round buffer becomes an 8–11 round buffer. The fight has no tension.

Fire ×1.5 and spell ×1.5 compound multiplicatively (×2.25 effective on fire rounds). This is the primary accelerant for equipped DPS.

### Issue 3 — Player HP grows too fast for meaningful boss encounters

Current HP progression: +5 per depth, linear, reaching 155 HP at D25.

At D20: 130 HP vs bosses dealing 11–14 dmg/round → player survives 9–12 rounds before dying. In practice, an equipped player kills most bosses in 4–6 rounds, making the survival buffer irrelevant.

At D25: Metalhead does 16 dmg/round — player survives only 10 rounds. But needs 11 rounds to kill Metalhead at 5 naked damage. **This is the only genuine naked boss failure**, and it's caused by HP scaling producing the illusion of safety while base damage hasn't grown to match.

### Issue 4 — Boss dmgPerDepth (0.7) violates design intent

CLAUDE.md states: *"Exploration enemies are stronger than boss enemies at the same depth (~30–40% more raw stats)."*

Reality at D25:
- Skeleton Punk (explore): 13 dmg/round
- Metalhead (boss): 16 dmg/round

The boss hits **23% harder** than the explore enemy it's paired with. This inverts the intended relationship. Root cause: boss dmgPerDepth = 0.7 vs explore's 0.3 = 2.33× scaling rate.

### Issue 5 — Item power plateau creates a dead-zone in mid-game balance

Weapon bonus tops out at +11 (Tier D, available from D6–7 onward). Enemies scale continuously but player damage doesn't after acquiring a Tier D weapon. This means:

- Early game (D0–4): Player is weak, low-tier weapons are modest upgrades.
- Mid game (D5–10): Equipment dramatically swings the balance.
- Late game (D15+): Player is untouchable with full loadout; naked player is increasingly vulnerable.

The widening naked/equipped gap means the game's difficulty is driven almost entirely by item RNG rather than depth progression.

---

## 13. Proposed Fixes

### Fix 1 — Diminishing HP gain per depth crossing

**File:** `src/game/combat.js` · function `_combatVictory`

**Current code:**
```javascript
var newMaxHp = 30 + newDepth * 5;
```

**Proposed:**
```javascript
var hpStep = Math.max(1, 5 - Math.floor(newDepth / 5));
var newMaxHp = s.player.maxHp + hpStep;
```

This gives a step-down schedule:
- D1–5: +5/depth (total 55 — identical to current at D5)
- D6–10: +4/depth (total 75, current: 80)
- D11–15: +3/depth (total 90, current: 105)
- D16–20: +2/depth (total 100, current: 130)
- D21–25: +1/depth (total 105, current: 155)

HP stays meaningful early (D0–5 unchanged) but stops snowballing late.

**Re-check Metalhead D25 with new HP = 105:**
- K=11, S=ceil(105/16)=7. **Still fails naked at D25.**
- This confirms Metalhead's boss damage is the root problem, not just player HP.
- Fix 3 (boss dmgPerDepth) is required alongside this fix.

---

### Fix 2 — Fountain heal scales down with depth

**File:** `src/game/state.js` · `FOUNTAIN_DRINK` case

**Current code:**
```javascript
var healAmt = Math.max(1, Math.floor(state.player.maxHp * 0.20));
```

**Proposed:**
```javascript
var fountainPct = Math.max(0.12, 0.20 - 0.02 * Math.floor(state.depth / 5));
var healAmt = Math.max(1, Math.floor(state.player.maxHp * fountainPct));
```

Schedule:
- D0–4: 20% heal
- D5–9: 18% heal
- D10–14: 16% heal
- D15–19: 14% heal
- D20+: 12% heal (floor)

With proposed HP values (Fix 1 applied):

| Depth | HP | Pct | Heal |
|-------|----|-----|------|
| D0 | 30 | 20% | 6 |
| D5 | 55 | 18% | 9 |
| D10 | 75 | 16% | 12 |
| D15 | 90 | 14% | 12 |
| D20 | 100 | 12% | 12 |
| D25 | 105 | 12% | 12 |

Fountain heal stays flat (~12 HP) through the late game. Currently it would scale to 31 HP at D25.

---

### Fix 3 — Boss dmgPerDepth reduced from 0.7 to 0.3

**File:** `src/game/enemies.js` · `scaleEnemy`

**Current code:**
```javascript
const dmgPerDepth = isBoss ? 0.7  : 0.3;
```

**Proposed:**
```javascript
const dmgPerDepth = 0.3;  // same rate for both boss and explore
```

This aligns boss damage with the design intent (explore enemies ~30–40% stronger). At D25:
- Metalhead boss: round((7 + floor(25×0.3)) × 0.65) = round(14 × 0.65) = **9 dmg** (down from 16)
- Skeleton Punk explore: 6 + 7 = **13 dmg**
- Ratio: 9/13 = 0.69 → boss deals 31% less than explore enemy. ✓ Within design spec.

**Re-check all bosses at D25 with new HP=105 and new boss dmg formula:**

| Boss | HP | New dmg | K=ceil(hp/5) | S=ceil(105/dmg) | Result |
|------|----|---------|-------------|----------------|--------|
| Metalhead | 55 | 9 | 11 | 12 | **✓ +1 buffer** |
| Demon | 50 | round((5+7)×0.65)=8 | 10 | 14 | ✓ +4 |
| Imp | 33 | round((4+7)×0.65)=7 | 7 | 15 | ✓ +8 |
| Moose | 83 | round((3+7)×0.65)=7 | 17 | 15 | ✗ flat (mechanic-dependent) |
| Thing | 44 | round((3+7)×0.65)=7 | 9 | 15 | ✓ +6 |

All bosses except Moose pass. Moose remains a flat-check failure — acceptable because the limb mechanic makes it survivable with correct play (player only takes 3 melee hits before Moose collapses).

**Moose optimal-play check at D25 with new stats (83 HP, 7 dmg):**
- Limb phase (4 rounds, 80% hit): 3 melee hits × 7 = 21 damage + 4 poison ticks = 4. Player: 105–25=80.
- Body phase: ceil(83/5)=17 rounds, 17 poison ticks = 17. Player: 80–17=63. **Survives ✓**

---

### Fix 4 (optional) — Increase explore enemy dmgPerDepth

To tighten the equipped player experience in late game without breaking early game.

**Current explore:** `baseDamage + floor(depth × 0.3)`  
**Proposed:** `baseDamage + floor(depth × 0.45)`

Effect at D20 Goat: dmg = round(3 + floor(20×0.45)) = round(3+9) = 12 (up from 9)  
Effect at D25 Goat: dmg = round(3 + floor(25×0.45)) = round(3+11) = 14 (up from 10)

Equipped D20 player with new Goat (12 dmg): fight goes 4 rounds instead of 4, but player takes more per round. Approximately 22–25 damage instead of 17. HP remaining ~88% → ~82%. Fight becomes mildly more threatening.

**Warning:** This fix makes the naked player gap worse (Goat kills faster). Only apply after validating Fixes 1–3 stabilize the naked baseline.

---

## 14. Target Ratio Reference

| Scenario | Player kills in | Player dies in | Buffer | Status |
|----------|----------------|---------------|--------|--------|
| Naked vs boss (D0) | 3–6 rds | 6–15 rds | +3–9 | ✓ Good |
| Naked vs boss (D15) | 7–12 rds | 10–14 rds | +2–3 | ✓ Acceptable |
| Naked vs boss (D25 current) | 9–11 rds | **10 rds** (Metalhead) | 0 | ✗ Fail |
| Naked vs boss (D25 proposed) | 9–11 rds | 12–15 rds | +1–6 | ✓ Fixed |
| Equipped vs explore (D0) | 4 rds | 10+ rds | +6 | ✓ Good |
| Equipped vs explore (D10) | 3 rds | 13+ rds | +10 | ⚠️ Too easy |
| Equipped vs explore (D25) | 5 rds | 15+ rds | +10 | ⚠️ Trivial |

Ideal target: buffer of 2–4 rounds. Currently the equipped player's buffer inflates to 8–11 rounds at mid/late game. Fix 4 can address this but requires careful tuning.

---

## 15. Verification Checklist

After implementing any fixes, verify in-game:

- [ ] At D0, naked player vs Goat: should survive but end at ~30–40% HP
- [ ] At D5, naked player vs Goat: should survive with ~20–30% HP
- [ ] At D10, naked player vs Goat: should be a dangerous fight, winning at 10–20% HP
- [ ] At D15+, naked player vs Goat: may not survive; this is acceptable for explore enemies
- [ ] At D25 (proposed fixes), naked player vs Metalhead: K=11, S=12 — player barely wins
- [ ] Equipped D5 player vs Goat: should not end above 90% HP (currently 98%)
- [ ] Fountain heal at D20+: should return ~12 HP, not 26
- [ ] Boss at D25 deals similar or less damage than equivalent explore enemy
- [ ] Moose with limb strategy: player should always survive even at D25 naked
