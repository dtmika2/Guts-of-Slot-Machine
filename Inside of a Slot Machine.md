# GUTS OF SLOT MACHINE — Game Design Document

*(Working title until 29 December 2026: Crypt of Greed)*

## Overview

**Genre:** Endless dungeon crawler / hidden gamble game
**Platform:** Web app (single-page React or HTML)
**Visual Style:** Grim medieval crypt, dark stone textures, muted palette. SVG pixel-art enemy portraits. Dark humor throughout.
**Core Fantasy:** Every action is a bet. How deep can you go before greed kills you?

**End State:** None. The dungeon is endless. Depth = high score. Death is permanent.

**Story:** An ancient deity made you gamble for your life on a slot machine. You played and played until you fell asleep, and woke up inside it. The dungeon is the inner workings of that machine, a metaphor for hell, which normal humans cannot see from the outside. When you die decides how much the user of the machine wins.

---

## Core Loop

Each turn, the player chooses one of the following actions. The game is played on a single screen — no navigation between pages.

### Actions

| Action | Cost | Effect |
|--------|------|--------|
| **Explore** | Free | Random outcome: combat (harder enemies) OR loot (chest). Light source items shift the ratio toward loot. |
| **Open Door** | Free | Guaranteed mid-difficulty combat against a boss enemy. Advances depth by 1. Fountain appears afterward. |
| **Cast Spell** | 1 mana | Buffs attack by 50% for the next action only. If the next action doesn't involve combat (e.g., explore → loot), the buff is wasted. |
| **Rest** | Free | Heals 10% of max HP + restores 2 mana. 20% chance of ambush (combat with no preparation). |
| **Invisibility** | 3 mana | Next combat encounter grants the player a free surprise turn (attack before the enemy acts). |

### Turn Flow

```
Choose Action → Resolve Outcome → Loot/Heal (if applicable) → Status Check → Next Turn
```

If HP reaches 0, game over. Display final depth as score.

---

## Combat System

### General Rules

- Combat is **A-to-attack**. The player As an "Attack" button each round. There are no other combat options for regular enemies — the player is an active participant but has no choices beyond attacking.
- Exploration is also **A-to-explore**. The player As 2-5 times, each time revealing a new corridor scene. This is to create anticipation. The last A leads to the reward loot screen.
- Player and enemy alternate turns. Player always goes first (unless ambushed via failed Rest).
- If the player used **Invisibility**, they get one bonus turn at the start before the enemy acts.
- If the player used **Cast Spell**, their first attack in combat deals 150% damage. The buff is consumed after one attack.

### Damage Calculation

```
Base damage = weapon damage (base 5 + weapon bonus)
If spell active: damage *= 1.5
If poison weapon buff equipped: attack also applies Poison debuff to enemy
Final damage applied to target's shield first, then HP
```

### Shield Mechanic

- Shield is a separate pool on top of HP.
- Damage hits shield first, then HP.
- **Key rule:** If an attack carries a debuff AND the damage is fully absorbed by shield (doesn't reach HP), the debuff is ignored. Shield protects from debuffs.

### Debuffs

All debuffs are **symmetric** — they work identically on the player and on enemies. All debuffs are **combat-only** and clear when combat ends.

| Debuff | Effect |
|--------|--------|
| **Poison** | Take 1 additional damage each round of combat. |
| **Dark Magic** | 1% chance to lose your turn each round. |
| **Fire** | All damage taken is multiplied by 1.2. |
| **Fear** | All attacks dealt are 33% weaker. |

### Exploration Combat vs Door Combat

- **Exploration combat** enemies are statistically stronger (higher HP, higher damage) than door combat bosses at the same depth.
- **Door combat** enemies (bosses) have lower raw stats but unique mechanics that create risk/reward decisions.
- This reinforces the core gamble: exploring is riskier in combat but rewarding in loot.

---

## Boss Encounters (Door Combat)

Door combat always features one of the 5 base enemies in their **boss variant**. Boss variants have unique mechanics that present the player with a gamble decision. These decisions appear as **full-screen semi-transparent overlays** splitting the screen into halves (or more sections if needed). The player must choose before combat proceeds normally.

### Boss 1: Dead Metalhead Skeleton

*"Died in a mosh pit in 1347. Still hasn't stopped headbanging."*

**Boss Mechanic — "The Solo"**
At the start of combat, the Metalhead begins playing a guitar solo. The player is presented with a full-screen choice:

| Choice | Outcome |
|--------|---------|
| **"Let him play"** | 80% chance: epic riff boosts morale → **all mana is fully restored**. 20% chance: ears bleed → player gains **Fear** debuff (attacks 33% weaker) for this combat. |
| **"Shut him up"** | Normal combat. No bonus, no risk. |

After the choice resolves, combat proceeds as standard A-to-attack.

### Boss 2: Demonic Bureaucrat

*"Your death has been scheduled for... let me check... now. Please sign here."*

**Boss Mechanic — "Terms & Conditions"**
Each round, instead of the normal attack flow, the player chooses:

| Choice | Effect |
|--------|--------|
| **"Sign"** | The Demon's damage permanently increases by a fixed amount. After signing 3 documents total, the encounter resolves: 80% chance the Demon lets you pass peacefully (no further combat), 20% chance he fights you anyway — now with all the bonus damage accumulated from signing. |
| **"Refuse and fight"** | Available at any point. Immediately begins standard combat at the Demon's current damage level (including any bonuses from documents already signed). |

The gamble: Sign all 3 for a high chance of skipping combat entirely, but risk fighting a significantly buffed enemy. Or refuse early and fight at a lower power level.

### Boss 3: Imp Casino Owner

*"Care for a wager? No? Wasn't asking."*

**Boss Mechanic — "The House Edge"**
Each round, the player chooses:

| Choice | Effect |
|--------|--------|
| **"Play" (accept coin flip)** | 50/50 coin flip. Heads: player deals double damage this round. Tails: Imp deals double damage this round. |
| **"Walk Away"** | Normal combat round, no multiplier for either side. |

**Streak bonuses:**
- If the player wins 3 coin flips in a row: Imp panics and **surrenders instantly**, dropping bonus loot.
- If the player loses 3 coin flips in a row: Imp calls in a bouncer — **fully heals** and gains a stat boost.

Streaks reset after triggering or after a "Walk Away" round.

### Boss 4: The Wailing Moose

*"Nobody knows how it got down here. It's been crying for centuries."*

**Boss Mechanic — "Limb Targeting"**
The Moose has 4 targetable limbs (front-left, front-right, back-left, back-right). Each round, the player chooses:

| Choice | Effect |
|--------|--------|
| **"Attack a limb"** | Target one specific limb. Each limb has only **1 HP** but a **50% dodge chance**. If hit, the limb is destroyed. |
| **"Attack body"** | Normal combat round — deal damage to the Moose's main HP pool, and the Moose attacks back. |

**If all 4 limbs are destroyed:** The Moose collapses and can no longer attack. The player can finish it off safely by Aing attack repeatedly with no retaliation. However, the Moose still has its full body HP remaining.

The gamble: Go for limbs (potentially fast and safe if lucky, agonizingly slow if dodges keep happening) or brute-force the body (guaranteed progress but you're taking hits the whole time).

### Boss 5: The Thing Behind The Wall

*"You can't quite see it. You never could. You never will."*

**Boss Mechanic — "Incomprehensible"**
The Thing's HP bar is **hidden**. The player has no idea how close it is to dying. Additionally, the Thing's damage **increases by 1 each round** (it becomes more real). Each round, the player chooses:

| Choice | Effect |
|--------|--------|
| **"Strike"** | Normal attack. Deals damage to the hidden HP pool. |
| **"Look at it"** | Skip your attack this round. The Thing's damage ramp **resets to base** for 2 rounds (you've briefly comprehended it, slowing its growth). |

**If the player uses "Look at it" 3 times total:** The HP bar is **permanently revealed** for the rest of the fight. But you've sacrificed 3 turns of damage.

The gamble: Keep swinging blind and hope it dies before the ramp overwhelms you, or spend turns looking to manage the ramp (and maybe reveal the bar), at the cost of prolonging the fight.

---

## Regular Enemies (Exploration Combat)

The same 5 base enemies appear in exploration combat but as **regular variants**: no unique mechanics, just A-to-attack. They have **higher stats** than their boss counterparts at the same depth to make exploration combat more dangerous.

### Base Stats (Depth 0)

| Enemy | HP | Damage | Passive | Debuff on Hit |
|-------|-----|--------|---------|---------------|
| Dead Metalhead Skeleton | 20 | 7 | None | None |
| Demonic Bureaucrat | 18 | 5 | None | Dark Magic |
| Imp Casino Owner | 12 | 4 | 20% dodge | None |
| The Wailing Moose | 30 | 4 | None | Poison |
| The Thing Behind The Wall | 16 | 3 (+1/round) | Damage ramps each round | Fear |

### Stat Scaling with Depth

Regular (exploration) enemies scale with depth:

```
Enemy HP at depth D = base_hp * (1 + 0.15 * D)
Enemy Damage at depth D = base_damage + floor(D * 0.8)
```

Boss (door) enemies use ~70% of the regular enemy's scaled stats at the same depth but compensate with their mechanics.

---

## Items

### Equipment Slots

The player has 7 equipment slots. Only one item per slot. New items of the same slot type replace the old one (player chooses whether to equip or discard).

| Slot | Effect Category |
|------|----------------|
| **Weapon** | Increases base damage |
| **Gloves** | Chance-based attack bonus |
| **Shield** | Adds shield points (absorb damage, block debuffs) |
| **Talisman** | Passive utility effect |
| **Shoes** | Evasion chance |
| **Weapon Buff** | Adds debuff to weapon attacks |
| **Light Source** | Increases chance of loot on Explore |

### Item Tiers

Items come in 4 tiers (A through D). Higher tiers are strictly better versions of the same item type.

#### Weapon (Melee)

| Tier | Item | Bonus Damage |
|------|------|-------------|
| A | Shovel | +2 |
| B | Rusty Sword | +4 |
| C | War Hammer | +7 |
| D | Obsidian Greataxe | +11 |

#### Gloves

| Tier | Item | Double Attack Chance |
|------|------|---------------------|
| A | Bandages | 10% |
| B | Leather Gloves | 18% |
| C | Gauntlets of Fury | 28% |
| D | Berserker Wraps | 40% |

#### Shield

| Tier | Item | Shield Points |
|------|------|--------------|
| A | Skeleton's Ribcage | 5 |
| B | Turtle Shell | 8 |
| C | Tower Shield | 13 |
| D | Dragon Scale Aegis | 20 |

#### Talisman

| Tier | Item | Effect |
|------|------|--------|
| A | Obsidian Crystal | Regenerate 1 mana per 20 damage dealt |
| B | Amber Pendant | Regenerate 1 mana per 14 damage dealt |
| C | Void Shard | Regenerate 1 mana per 9 damage dealt |
| D | Eye of the Abyss | Regenerate 1 mana per 5 damage dealt |

#### Shoes

| Tier | Item | Dodge Chance |
|------|------|-------------|
| A | Sandals | 10% |
| B | Leather Boots | 16% |
| C | Shadow Steps | 24% |
| D | Phantom Treads | 35% |

#### Weapon Buff

| Tier | Item | Effect |
|------|------|--------|
| A | Wyvern Poison Sack | Attacks apply Poison (1 dmg/round) |
| B | Cursed Oil | Attacks apply Dark Magic (1% turn loss) |
| C | Hellfire Resin | Attacks apply Fire (1.2x damage taken) |
| D | Eldritch Ichor | Attacks apply Fear (33% weaker attacks) |

#### Light Source

| Tier | Item | Explore Loot Chance Bonus |
|------|------|--------------------------|
| A | Matches | +5% |
| B | Torch | +10% |
| C | Lantern | +20% |
| D | Lighting Orb | +30% |

### Loot Table by Depth

The depth determines which tiers of items can drop. The item type (slot) is chosen randomly.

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

## Chest Mechanic (Hidden Compartment)

Every time loot is found (via Explore), it appears in a chest. The player receives the item, then is presented with a full-screen choice:

| Choice | Outcome |
|--------|---------|
| **"Open hidden compartment"** | 50% chance: bonus loot (roll another item from the loot table). 50% chance: trap destroys the item you just found and at least half of the coins in that chest (all of them one time in three). |
| **"Leave it"** | Keep the item you found. No risk. |

This is a pure greed check. The name of the game.

---

## Fountain (Post-Door Combat)

After every door combat (boss fight), a fountain appears. The player chooses:

| Choice | Outcome |
|--------|---------|
| **"Drink"** | Heals 20% of max HP. Rare chance (e.g., 15%) of losing 5 mana instead of healing. |
| **"Don't drink"** | Nothing happens. Safe. |

---

## Explore Outcome Probabilities

Base chance when exploring:

```
Loot chance = 30% + light_source_bonus
Combat chance = 70% - light_source_bonus
```

So at base (no light source), exploring has a 30% chance of loot and 70% chance of combat. With a Lighting Orb (Tier D), that shifts to 60% loot / 40% combat.

---

## Player Base Stats

| Stat | Starting Value |
|------|---------------|
| HP | 30 |
| Damage | 5 |
| Mana | 10 (max 10) |
| Shield | 0 |

### Stat Progression

The player does not level up. All progression comes from items. The tension between the player's fixed base stats and the infinitely scaling enemies is what creates the difficulty curve and the inevitable death.

---

## UI Design

### Layout

Single-screen layout. No page navigation. All game state visible at once.

**Top area:** Player stats bar (HP, Mana, Shield, Depth/Score)
**Center area:** Main content panel — shows enemy portrait (SVG pixel art) during combat, chest during loot, fountain after boss fights, or atmospheric dungeon scene during action selection.
**Bottom area:** Action buttons or combat log.

### Decision Overlays

When the player faces a gamble decision (boss mechanics, chest hidden compartment, fountain drink, etc.), the choices appear as **large semi-transparent buttons covering the screen**. Each option takes up half the screen (or equal portions if more than 2 options). This forces attention onto the decision.

- 2 options: left half / right half
- 3+ options: equal vertical or horizontal splits
- Semi-transparent dark overlay with large, readable text
- Brief description of risk/reward under each option

Standard action selection (Explore / Open Door / Cast Spell / Rest / Invisibility) can use prominent buttons at the bottom of the screen, but these should also be large and clear.

### Combat View

During combat:
- Enemy portrait displayed centrally (SVG pixel art)
- Enemy HP bar visible (except for The Thing Behind The Wall boss)
- Player stats visible at top
- A combat log (scrolling text) shows what happened each round
- A single large **"Attack"** button for the player to A each round
- For boss encounters, the Attack button is replaced by the decision overlay when applicable

### Visual Style Notes

- **Palette:** Dark stone grays, deep browns, muted reds and greens. Occasional sickly yellow/green for poison. Deep blue for mana.
- **Typography:** Rough, medieval-feeling font for headers. Clean readable font for body text and combat log.
- **Tone in text:** Dark humor throughout. Combat log messages should be funny and grim. Examples:
  - "You hit the Metalhead for 7 damage. He doesn't notice."
  - "The Demon stamps your form. Your soul feels lighter. And not in a good way."
  - "The Moose weeps. You feel guilty. You attack anyway."
  - "You peer behind the wall. You wish you hadn't."
  - "You rest in the dungeon. Bold strategy."

### Enemy Pixel Art (SVG)

Each of the 5 enemies needs a simple pixel-art SVG portrait. Style:
- ~32x32 or 48x48 pixel grid, rendered as SVG rects
- Limited palette per enemy (3-5 colors)
- Clear silhouette readable at the display size
- Boss variants could have a subtle glow or color shift

---

## Technical Implementation Notes

### Recommended Stack

- **Single-file React app** (.jsx artifact) or single HTML file
- All game state in React state (useState/useReducer) — no localStorage
- All randomness via Math.random()
- SVG pixel art embedded directly in the component

### State Structure (Suggested)

```javascript
{
  // Player
  player: {
    hp: 30,
    maxHp: 30,
    mana: 10,
    maxMana: 10,
    shield: 0,
    baseDamage: 5,
    equipment: {
      weapon: null,      // { name, tier, bonusDamage }
      gloves: null,      // { name, tier, doubleAttackChance }
      shield: null,      // { name, tier, shieldPoints }
      talisman: null,    // { name, tier, manaPerDamage }
      shoes: null,       // { name, tier, dodgeChance }
      weaponBuff: null,  // { name, tier, debuffType }
      lightSource: null  // { name, tier, lootBonus }
    },
    buffs: {
      spellActive: false,      // 50% damage buff, consumed on next attack
      invisibilityActive: false // free turn in next combat
    }
  },

  // Game
  depth: 0,
  phase: 'action_select', // action_select | combat | loot | fountain | game_over
  combatLog: [],

  // Combat
  currentEnemy: null,  // { name, hp, maxHp, damage, ... }
  isBoss: false,
  bossState: {},       // mechanic-specific state (e.g., papersSigned, flipStreak)

  // Enemy debuffs (applied during combat, cleared after)
  playerDebuffs: [],   // ['poison', 'fire', ...]
  enemyDebuffs: []
}
```

### Build Order (Suggested Phases)

**Phase 1 — Core skeleton**
- Single screen layout with stat bars
- Action selection buttons (Explore, Open Door, Cast Spell, Rest, Invisibility)
- Basic combat loop (A-to-attack, alternating turns, damage calc)
- One regular enemy (Metalhead Skeleton)
- Death screen with depth score

**Phase 2 — Full enemy roster + exploration**
- All 5 regular enemies with stat scaling
- Explore action (random combat vs loot)
- Loot system with item tiers and equipment slots
- Chest hidden compartment mechanic
- Rest action with ambush chance

**Phase 3 — Boss encounters**
- Door action advances depth
- Boss variants of all 5 enemies with unique mechanics
- Full-screen decision overlays
- Fountain after boss fights
- Spell and Invisibility mana actions

**Phase 4 — Polish**
- SVG pixel-art enemy portraits
- Combat log with dark humor flavor text
- Visual effects (screen shake on big hits, color flash on debuffs)
- Death screen with stats summary
- Sound effects (optional, stretch goal)

---

## Balance Notes

These numbers are starting points. Playtest and adjust.

- **Explore combat enemies should be ~30-40% stronger** than boss enemies at the same depth in raw stats.
- **Loot base chance (30%)** means ~1 in 3 explores finds loot. With max light source (+30%), it's 60% — still a gamble.
- **Mana economy:** 10 max mana. Spell costs 1, Invisibility costs 3. Without talisman, mana is scarce. Rest restores 2. Metalhead boss can refill all. Fountain can drain 5. This should make mana feel precious.
- **Shield does not regenerate** unless a new shield item is found (which resets shield to that item's value). This makes shield a wasting resource.
- **HP baseline of 30 with 20% fountain heal** = 6 HP per fountain. Enemies at depth 0 deal 3-7 damage. Player should survive 4-6 hits early, fewer later.
- **The infinite scaling ensures death is inevitable.** The question is always "how far can I get?" not "can I win?"

---

## Glossary

| Term | Meaning |
|------|---------|
| Depth | Number of doors opened. The score. |
| Tier | Item quality level (A = worst, D = best). |
| Boss | Door combat enemy with unique mechanic. |
| Regular | Exploration combat enemy, stats only. |
| Overlay | Full-screen decision UI. |
| Ramp | The Thing's per-round damage increase. |
| Greed check | Any risk/reward choice (chest compartment, boss gambles, fountain). |
