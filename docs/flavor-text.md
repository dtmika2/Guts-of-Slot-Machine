# Flavor Text Bank — Guts of Slot Machine Combat Log

This document is the **master reference** for all dark humor combat log lines used in the game.
The actual arrays that power the game live in `src/game/combatLog.js` — this file is the
human-readable source where new lines should be written and approved before being added to code.

When adding new lines: write them here first, organized by category. Then copy them into
the relevant array in `combatLog.js`.

---

## Guidelines

- Tone: grim, deadpan, darkly funny. The dungeon does not care about you.
- Length: one line. Max ~80 characters. It's a log entry, not a novel.
- Use `{enemy}`, `{damage}`, `{item}`, etc. as placeholders for variable substitution.
- Avoid exclamation marks unless used ironically.
- The player character has no name. Refer to them as "You" or "you".

---

## Categories

### player_hit — Player successfully attacks enemy
(Lines to be written during Phase 4 implementation)

### enemy_hit — Enemy successfully attacks player
(Lines to be written during Phase 4 implementation)

### player_dodge — Player dodges an attack
(Lines to be written during Phase 4 implementation)

### enemy_dodge — Enemy dodges player attack
(Lines to be written during Phase 4 implementation)

### combat_start — Combat begins
(Lines to be written during Phase 4 implementation)

### combat_end — Enemy defeated
(Lines to be written during Phase 4 implementation)

### death — Player dies
(Lines to be written during Phase 4 implementation)

### poison_tick — Poison damage applied
(Lines to be written during Phase 4 implementation)

### fear_active — Fear debuff reminder
(Lines to be written during Phase 4 implementation)

### dark_magic_skip — Turn lost to Dark Magic
(Lines to be written during Phase 4 implementation)

### double_attack — Gloves proc fires
(Lines to be written during Phase 4 implementation)

### spell_attack — Cast Spell bonus fires
(Lines to be written during Phase 4 implementation)

### rest — Player rests
(Lines to be written during Phase 4 implementation)

### rest_ambush — Rest triggers ambush
(Lines to be written during Phase 4 implementation)

---

## Boss-Specific Lines

### Boss 1: Dead Metalhead Skeleton

#### solo_let_play_success — Mana restored
#### solo_let_play_fail — Fear applied
#### solo_shut_up — Normal combat starts

### Boss 2: Demonic Bureaucrat

#### demon_sign — Document signed
#### demon_sign_3_peace — Demon lets you pass
#### demon_sign_3_fight — Demon fights buffed
#### demon_refuse — Combat begins immediately

### Boss 3: Imp Casino Owner

#### imp_flip_heads — Player wins coin flip
#### imp_flip_tails — Imp wins coin flip
#### imp_walk_away — Normal round
#### imp_win_streak — Imp surrenders
#### imp_loss_streak — Imp heals

### Boss 4: The Wailing Moose

#### moose_limb_hit — Limb destroyed
#### moose_limb_dodge — Limb dodges
#### moose_all_limbs — Moose can no longer attack
#### moose_guilt — Flavor during body attacks

### Boss 5: The Thing Behind The Wall

#### thing_strike — Normal attack
#### thing_look — Player looks at it
#### thing_look_3 — HP bar revealed
#### thing_ramp — Damage increasing each round

---

## Chest & Fountain Lines

### chest_open_compartment_bonus — Got bonus item
### chest_open_compartment_trap — Item destroyed
### chest_leave — Kept item safely

### fountain_drink_heal — Healed successfully
### fountain_drink_drain — Lost mana instead
### fountain_skip — Didn't drink
