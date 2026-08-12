# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Crypt of Greed** — an endless dungeon crawler web game where every action is a hidden gamble. The full design spec is in `Inside of a Slot Machine.md`.

**Current state:** Implemented and playable. Game logic lives in `src/game/*.js`, UI in `src/components/*.jsx` and `src/App.jsx`, all loaded via plain `<script>` tags from `index.html` (React 18 + Babel Standalone via CDN — no bundler). Serve with `npx serve .` or VS Code Live Server. Live backlog and balance notes are tracked in `Where to pickup from on the next session.txt` and `balancing_guide.md`.

## Implementation Notes

- **No build tooling**: React 18 + ReactDOM + Babel Standalone via CDN `<script>` tags; game logic in `src/game/*.js`, UI in `src/components/*.jsx`, loaded in dependency order from `index.html`
- All game state via `useState`/`useReducer` — no localStorage, no backend
- All randomness via `Math.random()`
- SVG pixel-art boss portraits in `src/assets/portraits/*.jsx`; explore/rest enemies and items use PNG assets from `Assets/`

## Architecture

### State Shape

The suggested top-level state (from the GDD):

```javascript
{
  player: { hp, maxHp, mana, maxMana, shield, baseDamage, equipment, buffs, talismanProgress },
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

`talismanProgress` accumulates damage dealt while a talisman is equipped; it converts to +1 mana every time it crosses the item's `manaPerDamage` threshold (see `_resolvePlayerTurn` in `combat.js`).

### Phase Flow

```
action_select → (Explore) → combat OR loot → action_select
action_select → (Open Door) → boss decision overlay → combat → fountain → action_select (depth+1)
action_select → (Rest) → ambush check → [combat] → action_select
```

### Key Design Rules (non-negotiable from GDD)

- **Shield blocks debuffs:** If an attack's damage is fully absorbed by shield (zero HP damage), the debuff is not applied.
- **Debuffs are symmetric:** All inflicted debuffs (Poison, Dark Magic, Fear) work identically on player and enemies. All clear when combat ends. Masochism is the one exception — it's a self-effect, not an inflicted debuff (see below); it's never pushed onto the other side of a hit.
- **Masochism** (weaponBuff, replaced Fire): a self-effect only. While equipped, the wearer's own outgoing damage is boosted based on the wearer's own missing HP — never inflicted on whoever they hit. No bonus above 80% HP remaining; ramps linearly to the tier ceiling (1.20/1.35/1.50/1.70) by 20% HP remaining, then flat (`_masochismMultiplier` in `combat.js`). An enemy can independently carry its own innate version via `currentEnemy.masochismStrength` — the Goat has this (`1.15`, deliberately below the player's weakest tier), assigned via `base.masochismStrength` in `enemies.js`'s `scaleEnemy`.
- **Explore debuffs (current):** Goat = innate masochism (see above, not an inflicted debuff), Pope = fear, Worm = poison, Sergeant Major = darkMagic. Skeleton Punk/Blob have none.
- **No player leveling:** All stat progression is item-only. Base stats never change.
- **Exploration enemies are stronger** than boss enemies at the same depth (~30–40% more raw stats). Boss danger comes from mechanics.
- **Enemy HP scaling:** `round(base_hp * (1 + 0.09 * depth) * hpMult)`, where `hpMult` is 0.85 for boss variants, 1 for explore/rest (`scaleEnemy` in `enemies.js`).
- **Enemy damage scaling:** `round((base_damage + floor(depth * dmgPerDepth)) * dmgMult)`, where `dmgPerDepth`/`dmgMult` are 0.7/0.65 for bosses and 0.3/1 for explore/rest.
- **The Thing Behind The Wall** additionally randomizes its scaled HP by ±15% per encounter.
- **Explore loot chance:** `min(1, 0.70 + light_source_bonus)`. Base is 70% loot / 30% combat (`getLootChance` in `items.js`).
- **Player max HP per depth crossing (boss kill):** diminishing step, not flat — `step = max(1, 5 - floor(newDepth / 5))`; `newMaxHp = prevMaxHp + step`. Keeps late-game HP from snowballing past boss damage (`_combatVictory` in `combat.js`).
- **Fountain heal %** decreases with depth: `max(0.12, 0.20 - 0.02 * floor(depth / 5))` of max HP, instead of a flat 20% (`FOUNTAIN_DRINK` in `state.js`).
- **Talisman:** converts damage dealt into mana — +1 mana every `manaPerDamage` points of damage dealt while equipped, tracked via `player.talismanProgress`.
- **Rest mana gain:** weighted random 0–3 instead of a flat amount (0=25%, 1=40%, 2=25%, 3=10%) via `_rollRestMana()` in `exploration.js`.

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
