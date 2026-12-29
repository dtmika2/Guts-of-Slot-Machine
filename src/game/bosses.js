/*
  BOSS MECHANICS — src/game/bosses.js

  Early design notes, not loaded by the game. The real logic is in bossFight.js, the numbers
  in balance.js, and the current rules (including the Toll Collector and Repossessor) in CLAUDE.md.

  State machines and resolution logic for each boss encounter's unique mechanic.

  Role:
  - Each boss has its own section. The boss mechanic state (papersSigned, flipStreak,
    limbsDestroyed, looksUsed, etc.) lives in the top-level `bossState` object
    in game state. This file provides the functions that read and update it.

  Boss 1 — Dead Metalhead Skeleton ("The Solo"):
  - resolveSoloChoice(choice): 'let_play' → 80% full mana restore / 20% Fear debuff.
    'shut_up' → no effect. Returns state delta.

  Boss 2 — Demonic Bureaucrat ("Terms & Conditions"):
  - resolveSignChoice(bossState): increments papersSigned, increases demon damage.
    At 3 signs: 80% peaceful pass (combat ends, no loot) / 20% fight buffed demon.
  - resolveRefuseChoice(): immediately starts combat at current demon power level.

  Boss 3 — Imp Casino Owner ("The House Edge"):
  - resolveCoinFlip(bossState): 50/50 flip. Tracks win/loss streak.
    3-win streak: Imp surrenders (bonus loot). 3-loss streak: Imp fully heals + buff.
  - resolveWalkAway(): normal round, streaks reset.

  Boss 4 — The Wailing Moose ("Limb Targeting"):
  - resolveLimbAttack(limbId, bossState): 50% dodge. If hit, marks limb destroyed.
    When all 4 destroyed: Moose can no longer attack. Combat continues vs body HP.
  - resolveBodyAttack(): normal combat round.

  Boss 5 — The Thing Behind The Wall ("Incomprehensible"):
  - resolveStrike(): normal attack vs hidden HP pool. Increments Thing's damage ramp.
  - resolveLook(bossState): resets damage ramp for 2 rounds, increments looksUsed.
    At 3 total looks: permanently reveals HP bar (sets hpBarRevealed = true).
  - getCurrentDamage(bossState, baseDamage): calculates current ramp damage.
*/
