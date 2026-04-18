# Boss Scaling Experiment

Comparing original multipliers vs. experiment (`HP ×1.2 / DMG ×0.6`) at depth 0 and depth 5.

**Original:** boss HP `×0.7`, boss DMG `×0.8`
**Experiment:** boss HP `×1.2`, boss DMG `×0.6`

Explore stats are identical in both — only boss multipliers differ.

---

## Depth 0

| Enemy | Explore HP | Explore DMG | Boss HP (orig) | Boss DMG (orig) | Boss HP (exp) | Boss DMG (exp) |
|---|---|---|---|---|---|---|
| Dead Metalhead Skeleton | 20 | 7 | 14 | 6 | 24 | 4 |
| Demonic Bureaucrat | 18 | 5 | 13 | 4 | 22 | 3 |
| Imp Casino Owner | 12 | 4 | 8 | 3 | 14 | 2 |
| The Wailing Moose | 55 | 2 | 39 | 2 | 66 | 1 |
| The Thing Behind The Wall | 16 | 3 | 11 | 2 | 19 | 2 |

---

## Depth 5

| Enemy | Explore HP | Explore DMG | Boss HP (orig) | Boss DMG (orig) | Boss HP (exp) | Boss DMG (exp) |
|---|---|---|---|---|---|---|
| Dead Metalhead Skeleton | 32 | 11 | 22 | 10 | 38 | 7 |
| Demonic Bureaucrat | 29 | 9 | 20 | 8 | 35 | 6 |
| Imp Casino Owner | 19 | 8 | 13 | 7 | 23 | 5 |
| The Wailing Moose | 88 | 6 | 62 | 6 | **106** | 4 |
| The Thing Behind The Wall | 26 | 7 | 18 | 6 | 31 | 5 |

---

## Survivability Check — Depth 5, No Weapon (5 dmg / 50 HP, player attacks first)

| Enemy | Orig: rounds to kill | Orig: rounds to survive | Orig result | Exp: rounds to kill | Exp: rounds to survive | Exp result |
|---|---|---|---|---|---|---|
| Dead Metalhead Skeleton | 5 | 5 | ⚠️ Win by 1 HP | 8 | 8 | ⚠️ Win by 1 HP |
| Demonic Bureaucrat | 4 | 7 | ✅ | 7 | 9 | ✅ |
| Imp Casino Owner | 3 | 8 | ✅ | 5 | 10 | ✅ |
| The Wailing Moose | 13 | 9 | ❌ Impossible | 22 | 13 | ❌ Impossible |
| The Thing Behind The Wall | 4 | 9 | ✅ | 7 | 10 | ✅ (flat dmg only) |

> The Moose fails the survivability check under **both** multiplier sets at depth 5 with no weapon.
> The experiment makes it significantly worse (22 rounds needed vs. 13 possible).
> The Moose's limb mechanic (destroying all 4 limbs stops attacks) is the intended safety valve —
> but cannot be relied on as the sole guarantee of survivability.

---

## Current (Option C) — `hpPerDepth 0.09` · `explore dmgPerDepth 0.5` · boss `×0.85 HP / ×0.65 DMG / dmgPerDepth 0.7` · Moose `baseHp 30 / baseDamage 3` · player `30 + depth×5`

### Depth 0

| Enemy | Explore HP | Explore DMG | Boss HP | Boss DMG |
|---|---|---|---|---|
| Dead Metalhead Skeleton | 20 | 7 | 17 | 5 |
| Demonic Bureaucrat | 18 | 5 | 15 | 3 |
| Imp Casino Owner | 12 | 4 | 10 | 3 |
| The Wailing Moose | 30 | 3 | 26 | 2 |
| The Thing Behind The Wall | 16 | 3 | 14 | 2 |

### Depth 5 (scale ×1.45, explore dmg = base+2, boss dmg = (base+3)×0.65)

| Enemy | Explore HP | Explore DMG | Boss HP | Boss DMG |
|---|---|---|---|---|
| Dead Metalhead Skeleton | 29 | 9 | 25 | 7 |
| Demonic Bureaucrat | 26 | 7 | 22 | 5 |
| Imp Casino Owner | 17 | 6 | 14 | 5 |
| The Wailing Moose | 44 | 5 | 37 | 4 |
| The Thing Behind The Wall | 23 | 5 | 20 | 4 |

### Survivability Check — Depth 5, No Weapon (5 dmg / 55 HP, player attacks first)

| Enemy | Explore: kill | Explore: survive | Explore | Boss: kill | Boss: survive | Boss |
|---|---|---|---|---|---|---|
| Dead Metalhead Skeleton | 6 | 7 | ✅ | 5 | 8 | ✅ |
| Demonic Bureaucrat | 6 | 8 | ✅ | 5 | 11 | ✅ |
| Imp Casino Owner | 4 | 10 | ✅ | 3 | 11 | ✅ |
| The Wailing Moose | 9 | 11 | ✅ | 8 | 14 | ✅ |
| The Thing Behind The Wall | 5 | 11 | ✅ | 4 | 14 | ✅ |

> All checks green. Boss HP at depth 5 vs. the original: Metalhead +14%, Bureaucrat +10%, Imp +8%, Thing +11%. Moose is lower in absolute terms (37 vs 62) but the original was already unwinnable — this is a fix.
