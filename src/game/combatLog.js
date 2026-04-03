const LOG_POOLS = {
  combat_start: [
    ({ enemy }) => `The ${enemy} notices you. This is unfortunate.`,
    ({ enemy }) => `A ${enemy} bars your path. It looks unfriendly.`,
    ({ enemy }) => `You encounter a ${enemy}. It does not seem pleased.`,
  ],
  player_hit: [
    ({ enemy, damage }) => `You hit the ${enemy} for ${damage} damage. It's unimpressed.`,
    ({ enemy, damage }) => `You strike the ${enemy}. ${damage} damage. Progress, technically.`,
    ({ enemy, damage }) => `Your attack lands. ${damage} to the ${enemy}.`,
  ],
  player_spell_hit: [
    ({ enemy, damage }) => `Spell-enhanced blow! ${damage} damage to the ${enemy}.`,
    ({ enemy, damage }) => `The ${enemy} takes ${damage} damage. The spell crackles impressively.`,
  ],
  enemy_hit: [
    ({ enemy, damage }) => `The ${enemy} hits you for ${damage} damage.`,
    ({ enemy, damage }) => `${damage} damage from the ${enemy}. That'll leave a mark.`,
    ({ enemy, damage }) => `Ouch. The ${enemy} deals ${damage} damage. Unpleasant.`,
  ],
  player_dodge: [
    ({ enemy }) => `You dodge the ${enemy}'s attack. Mostly by falling over.`,
    ({ enemy }) => `The ${enemy} misses. You pretend this was intentional.`,
  ],
  enemy_dodge: [
    ({ enemy }) => `The ${enemy} sidesteps your attack. Smug about it.`,
    ({ enemy }) => `Your attack misses the ${enemy}. Embarrassing.`,
  ],
  shield_absorb_player: [
    ({ damage }) => `Your shield absorbs ${damage} damage.`,
    ({ damage }) => `The blow glances off your shield. ${damage} blocked.`,
  ],
  shield_absorb_enemy: [
    ({ damage }) => `${damage} damage absorbed by the enemy's shield.`,
  ],
  combat_end: [
    ({ enemy }) => `The ${enemy} collapses. You feel briefly victorious.`,
    ({ enemy }) => `The ${enemy} is defeated. The dungeon is quiet for a moment.`,
    ({ enemy }) => `You stand over the fallen ${enemy}. The dungeon doesn't care.`,
  ],
  boss_defeated: [
    ({ enemy, depth }) => `The ${enemy} falls. The door ahead creaks open. Depth: ${depth}.`,
    ({ enemy, depth }) => `${enemy} is done. You descend. Depth ${depth}.`,
  ],
  poison_tick_player: [
    ({ damage }) => `Poison. -${damage} HP. Hurts less than your pride.`,
    ({ damage }) => `The poison reminds you it exists. -${damage} HP.`,
  ],
  poison_tick_enemy: [
    ({ enemy }) => `Poison eats at the ${enemy}. -1 HP.`,
    ({ enemy }) => `The ${enemy} looks poorly. The poison is working.`,
  ],
  fear_active: [
    () => `Fear grips you. Your attacks feel hollow and weak.`,
    () => `You're too scared to hit hard. (Fear debuff active)`,
  ],
  dark_magic_skip_player: [
    () => `Dark magic clouds your mind. You lose your turn.`,
    () => `You try to act. You can't. Dark magic. Rude.`,
  ],
  dark_magic_skip_enemy: [
    ({ enemy }) => `Dark magic scrambles the ${enemy}'s mind. It loses its turn.`,
    ({ enemy }) => `The ${enemy} stares blankly. Dark magic claimed its turn.`,
  ],
  double_attack: [
    () => `Your gloves crackle — double attack!`,
    () => `You swing twice. The gauntlets provide.`,
  ],
  rest: [
    ({ hp, mana }) => `You rest against cold stone. +${hp} HP, +${mana} mana.`,
    ({ hp, mana }) => `You sit in a dungeon and rest. Bold strategy. +${hp} HP, +${mana} mana.`,
  ],
  rest_ambush: [
    ({ enemy }) => `Something stirs in the dark. A ${enemy} attacks while you rest!`,
    ({ enemy }) => `Your nap is rudely interrupted by a ${enemy}. It goes first.`,
  ],
  death: [
    () => `You have died. The dungeon takes notes.`,
    () => `And that's that. The crypt claims another greedy soul.`,
    () => `You died. The Metalhead doesn't even notice.`,
  ],

  // --- Boss mechanics ---
  metalhead_play_success: [
    () => `He shreds. Something stirs in you. Mana fully restored.`,
    () => `The solo echoes through the crypt. Your mana replenishes. Beautiful, terrible.`,
  ],
  metalhead_play_fail: [
    () => `He hits a cursed chord. Fear seizes you. Bad trip.`,
    () => `The music turns wrong. A cold dread settles in. Fear debuff applied.`,
  ],
  metalhead_refuse: [
    () => `You cut it short before the first riff. He glares. Combat begins.`,
    () => `No concert today. He takes it personally.`,
  ],
  demon_sign: [
    ({ signed }) => `You sign. ${signed}/3. The Demon's smile widens. His power grows.`,
    ({ signed }) => `Paperwork signed (${signed}/3). The Demon buffs. You wonder why you're doing this.`,
  ],
  demon_escape: [
    () => `Three signatures. The bureaucracy is satisfied. The door opens. You walk through.`,
    () => `Terms accepted. The Demon nods you through. You feel relieved and slightly foolish.`,
  ],
  demon_fight_anyway: [
    () => `Three signatures. The Demon attacks anyway. Of course he does.`,
    () => `The Demon smirks. The paperwork was a trap. He attacks — fully buffed.`,
  ],
  imp_flip_win: [
    () => `Heads. Your coin, your rules. Double damage this round.`,
    () => `The flip favors you. The Imp scowls. 2x damage.`,
  ],
  imp_flip_loss: [
    () => `Tails. The house always wins. The Imp deals double damage.`,
    () => `Wrong side of the coin. The Imp grins. He hits twice as hard.`,
  ],
  imp_surrender: [
    () => `Three wins. The Imp tips his hat. "You win this one." He vanishes.`,
    () => `The Imp concedes. He cannot look you in the eye. The door is open.`,
  ],
  imp_heal: [
    () => `Three losses. The Imp laughs and fully heals. He grows stronger from your failure.`,
    () => `The Imp drinks deeply from your misfortune. Full HP. More damage.`,
  ],
  moose_limb_dodge: [
    () => `The Moose sways. Your attack grazes air. The limb survives.`,
    () => `50/50. You lost. The limb escapes your grasp.`,
  ],
  moose_limb_hit: [
    ({ remaining }) => `Limb destroyed. ${remaining} remaining. The Moose wails louder.`,
    ({ remaining }) => `One less limb. ${remaining} left. It is very unhappy about this.`,
  ],
  moose_collapse: [
    () => `All limbs gone. The Moose collapses. It can no longer attack.`,
    () => `The Moose is limbless. It stares at you in helpless, wailing rage.`,
  ],
  thing_look: [
    ({ lookCount }) => `You look at it. Your mind reels. The ramp freezes. (${lookCount}/3 looks)`,
    ({ lookCount }) => `You gaze into the dark. Something gazes back. Ramp frozen. ${lookCount}/3.`,
  ],
  thing_reveal: [
    () => `Three looks. The shape resolves. You can see its HP now. You wish you couldn't.`,
  ],
  invisibility_strike: [
    () => `You materialize from shadow — one free strike. The enemy doesn't see it coming.`,
    () => `Invisible. First hit free. The darkness serves you well.`,
  ],
};

function logEntry(type, context) {
  const ctx = context || {};
  const pool = LOG_POOLS[type];
  if (!pool) return { text: '[' + type + ']', type: 'system' };
  return { text: pool[Math.floor(Math.random() * pool.length)](ctx), type };
}
