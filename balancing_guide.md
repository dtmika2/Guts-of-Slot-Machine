# Guts of Slot Machine: Balancing Guide

Numbers from 29 December 2026. All of them come from `tools/simulate.js`, which plays the real game code.
Every tunable value is in `src/game/balance.js`. The April version of this guide is in git history.

**Later the same day** durability went down by 35% and the Toll Collector's price became random. The sensible player now reaches
depth 10 in 41% of runs (target 50%), depth 15 in 19% (25%), depth 20 in 8% (10%), depth 25 in 2% (5%).
Almost all of that comes from durability. David played a run to depth 13, found it easier and longer than expected, and decided
on 30 December to keep it this hard: **do not tune it back up to the targets below.**
The results below and the charts are from before that change.

---

## 1. The goal

A **gradual falloff**, not a wall and not a runaway. For a sensible player:

| Depth reached | Target | Simulated (3 x 5,000 runs) |
|---|---|---|
| 5 | - | 82% |
| 10 | 50% | 47-49% |
| 15 | 25% | 26-27% |
| 20 | 10% | 12-14% |
| 25 | 5% | 4% |
| 35 | 1% | under 0.1% |

"Sensible" means: rests below 75% HP while the ambush risk is 30% or less, explores 3 times per depth
(up to 6 if fewer than 4 items are worn), casts a spell before doors, and uses doorman options when they pay off.

## 2. How to test a change

```
node tools/simulate.js                                 all playstyles, 5000 runs each
node tools/simulate.js --checks                        adds the single-fight checks
node tools/simulate.js --style sensible --runs 2000    one playstyle, quicker
node tools/simulate.js --set explore.dmgMult=0.65      try a value without editing the game
```

Differences of 1-2 points between runs are just luck.

Interactive charts of the results in this guide: open `simulations/index.html`. They show recorded results only.

## 3. Playstyles

| Playstyle | Median depth | D5 | D10 | D15 | D20 | D25 |
|---|---|---|---|---|---|---|
| Door rusher (never explores) | 5 | 65% | 2.5% | 0% | 0% | 0% |
| Plain attacker (no doorman options) | 7 | 74% | 38% | 20% | 10% | 2% |
| **Sensible** | 9 | 82% | 47% | 26% | 12% | 4% |
| Depth 0 looter (fills up, then only doors) | 10 | 94% | 50% | 1.9% | 0% | 0% |
| Heavy explorer (7 per depth) | 13 | 85% | 62% | 46% | 23% | 5% |
| Reckless (rests under 35% HP) | 6 | 69% | 25% | 8% | 2.5% | 0.5% |
| Spell-focused | 9 | 81% | 46% | 27% | 13% | 4% |
| Cursed collector | 9 | 82% | 46% | 23% | 10% | 3% |

- Rushing doors and looting only at depth 0 both stop working by depth 15.
- The sensible player beats the plain attacker at every depth. Part of that comes from doorman options, part from exploring
  more when under 4 items. In single fights, the Toll Collector's and the Demon's options clearly save health, the others barely.
- Saving mana and using invisibility (spell-focused) gives almost nothing over sensible.
- No enemy causes more than 25% of deaths. The Goat is highest, at 21-23%.

## 4. Enemy stats

`HP  = base * (1 + hpPerDepth*D + hpCurve*D^2) * hpMult`
`dmg = (base + dmgPerDepth*D + dmgCurve*D^2) * dmgMult`

HP / damage at each depth:

| Doormen | D0 | D5 | D10 | D15 | D20 | D25 |
|---|---|---|---|---|---|---|
| Dead Metalhead Skeleton | 19 / 5 | 27 / 8 | 37 / 12 | 48 / 16 | 61 / 21 | 75 / 26 |
| Demonic Bureaucrat | 17 / 3 | 24 / 7 | 33 / 10 | 43 / 15 | 55 / 19 | 68 / 25 |
| Imp Casino Owner | 20 / 3 | 28 / 6 | 38 / 10 | 50 / 14 | 64 / 19 | 79 / 24 |
| The Wailing Moose | 28 / 2 | 40 / 5 | 55 / 9 | 72 / 13 | 91 / 18 | 113 / 24 |
| The Thing Behind The Wall (HP ±15%) | 15 / 2 | 22 / 5 | 29 / 9 | 38 / 13 | 49 / 18 | 60 / 24 |
| The Toll Collector | 19 / 3 | 27 / 7 | 37 / 10 | 48 / 15 | 61 / 19 | 75 / 25 |
| The Repossessor | 21 / 3 | 30 / 7 | 40 / 10 | 53 / 15 | 67 / 19 | 83 / 25 |

| Feral threats | D0 | D5 | D10 | D15 | D20 | D25 |
|---|---|---|---|---|---|---|
| The Skeleton Punk | 13 / 4 | 22 / 7 | 33 / 12 | 46 / 17 | 60 / 23 | 77 / 30 |
| Not so important Sergeant Major | 17 / 3 | 28 / 7 | 42 / 11 | 59 / 17 | 78 / 23 | 99 / 29 |
| The Blob which clogged the toilet | 11 / 2 | 19 / 6 | 28 / 11 | 39 / 16 | 52 / 22 | 66 / 29 |
| A Goat | 23 / 2 | 38 / 6 | 56 / 10 | 78 / 15 | 104 / 21 | 133 / 28 |
| Drunken dead pope | 15 / 3 | 25 / 7 | 37 / 11 | 52 / 17 | 69 / 23 | 88 / 29 |
| Snarky Worm Therapeut | 15 / 2 | 25 / 6 | 37 / 10 | 52 / 15 | 69 / 21 | 88 / 28 |

Rest ambushes use the feral threats, and they strike first.

Debuffs on the player go up one step every 5 depths (D0 / D5 / D10 / D15+):
poison 1 / 2 / 3 / 4 HP per round, dark magic 5 / 10 / 15 / 20% lost turns, fear -20 / -30 / -40 / -50% damage,
Goat's own masochism up to +15 / +25 / +35 / +50%.

## 5. Fight checks

Plain attacks only, items of the tier typical for the depth.

**No gear, full HP, doormen:** 99-100% wins from depth 0 to 5. The hardest is the Imp at depth 5 (92%).
From depth 6 on, gear is expected.

**4 items worn:**

| Depth | HP | Doorman: wins | 2+ rounds to spare | Feral threat: wins | 2+ rounds to spare |
|---|---|---|---|---|---|
| 10 | 85% | 100% | 98% | 99% | 95% |
| 10 | 60% | 97% | 93% | 96% | 83% |
| 15 | 85% | 99% | 95% | 95% | 81% |
| 15 | 60% | 95% | 85% | 85% | 65% |
| 20 | 85% | 92% | 79% | 79% | 56% |
| 20 | 60% | 84% | 61% | 64% | 43% |
| 25 | 85% | 70% | 50% | 47% | 30% |
| 25 | 60% | 52% | 38% | 31% | 19% |

**The Goat, chance to win:**

| Depth | No gear, full HP | 4 items, 60% HP | 4 items, full HP | 7 items, full HP |
|---|---|---|---|---|
| 0 | 100% | 100% | 100% | 100% |
| 5 | 100% | 100% | 100% | 100% |
| 10 | 0% | 88% | 100% | 100% |
| 15 | 0% | 66% | 93% | 97% |
| 20 | 0% | 34% | 64% | 78% |
| 25 | 0% | 11% | 28% | 42% |

## 6. Known gaps

- **Heavy exploring is still the strongest style** (46% reach depth 15, against 26%). It takes about 2.5 times as many
  explorations. The loot odds don't stop it: -3% per chest and +6% per fight settle at about 67%, almost where they
  start. A smaller bonus per fight (`loot.perCombat`) would make overlooting riskier.
- **60% HP is not a coin toss until about depth 25** at doors, and about depth 20-25 against feral threats. Before that,
  runs end through several costly fights in a row rather than one bad fight.
- **85% HP with 2 rounds to spare** holds up to about depth 15, then fades. A falloff needs that to happen somewhere.
