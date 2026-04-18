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
