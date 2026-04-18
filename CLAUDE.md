# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Crypt of Greed** — an endless dungeon crawler web game where every action is a hidden gamble. The full design spec is in `Inside of a Slot Machine.md`.

**Current state:** Design-only. No code exists yet.

## Target Implementation

- **Single-file React app** (`.jsx`) or single HTML file — no build tooling required
- All game state via `useState`/`useReducer` — no localStorage, no backend
- All randomness via `Math.random()`
- SVG pixel-art enemy portraits embedded directly in the component

## Architecture (when implementation begins)

### State Shape

The suggested top-level state (from the GDD):

```javascript
{
  player: { hp, maxHp, mana, maxMana, shield, baseDamage, equipment, buffs },
  depth: 0,
  phase: 'action_select', // action_select | combat | loot | fountain | game_over
  combatLog: [],
  currentEnemy: null,    // { name, hp, maxHp, damage, shield, debuffs, ... }
  isBoss: false,
  bossState: {},         // mechanic-specific (papersSigned, flipStreak, limbsDestroyed, etc.)
  playerDebuffs: [],
  enemyDebuffs: []
}
```

### Phase Flow

```
action_select → (Explore) → combat OR loot → action_select
action_select → (Open Door) → boss decision overlay → combat → fountain → action_select (depth+1)
action_select → (Rest) → ambush check → [combat] → action_select
```

### Key Design Rules (non-negotiable from GDD)

- **Shield blocks debuffs:** If an attack's damage is fully absorbed by shield (zero HP damage), the debuff is not applied.
- **Debuffs are symmetric:** All debuffs (Poison, Dark Magic, Fire, Fear) work identically on player and enemies. All clear when combat ends.
- **No player leveling:** All stat progression is item-only. Base stats never change.
- **Exploration enemies are stronger** than boss enemies at the same depth (~30–40% more raw stats). Boss danger comes from mechanics.
- **Enemy HP scaling:** `base_hp * (1 + 0.15 * depth)`. Boss stats use ~70% of the regular variant's scaled stats.
- **Enemy damage scaling:** `base_damage + floor(depth * 0.8)`.
- **Explore loot chance:** `30% + light_source_bonus`. Base is 30% loot / 70% combat.

### Boss Mechanics Summary

| Boss | Mechanic |
|------|----------|
| Dead Metalhead Skeleton | Pre-combat gamble: let him play (80% full mana restore / 20% Fear) or skip |
| Demonic Bureaucrat | Per-round: sign doc (buffs demon) vs fight now; 3 signs = 80% free pass / 20% fight buffed demon |
| Imp Casino Owner | Per-round coin flip for 2x damage; 3-win streak = instant surrender; 3-loss streak = Imp fully heals |
| The Wailing Moose | 4 limbs (1 HP, 50% dodge each); destroy all = Moose can't attack but retains body HP |
| The Thing Behind The Wall | Hidden HP bar; +1 damage/round ramp; "Look at it" resets ramp for 2 rounds; 3 looks reveals bar |

### UI Structure

- Single screen, no navigation
- Top: player stat bar (HP, Mana, Shield, Depth)
- Center: context panel (enemy portrait / chest / fountain / dungeon scene)
- Bottom: action buttons or combat log + Attack button
- Decision overlays: full-screen semi-transparent split (50/50 for 2 options), force-covering the screen

### Balance Constraint: Boss Survivability

**Non-negotiable rule:** A player with no equipment (5 base damage, starting HP for the current depth) must always be able to kill every boss before dying, assuming the player attacks first each round and both sides deal flat damage every round.

The check: `ceil(bossHP / 5) < ceil(playerHP / bossDmg)` must hold for every boss at every depth. If it fails for even one boss at a given depth, the scaling is broken.

When adjusting boss HP or damage multipliers, run this check mentally before committing. High-HP, low-damage bosses (e.g. the Moose) are the most likely to fail it on the HP side — a boss multiplier that increases HP beyond ~1.0× of the explore variant will push high-baseHP enemies into unwinnable territory at mid/high depths even with weapons. Boss HP multipliers above 1.0× require careful per-enemy verification.

### Suggested Build Order

1. **Phase 1:** Layout + stat bars + action buttons + basic combat loop + one enemy + death screen
2. **Phase 2:** All 5 regular enemies + Explore (combat/loot) + item system + chest mechanic + Rest
3. **Phase 3:** Door action + boss variants with overlays + fountain + mana spells (Cast Spell, Invisibility)
4. **Phase 4:** SVG portraits + combat log flavor text + visual polish
