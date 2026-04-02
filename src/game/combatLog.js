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
};

function logEntry(type, context) {
  const ctx = context || {};
  const pool = LOG_POOLS[type];
  if (!pool) return { text: '[' + type + ']', type: 'system' };
  return { text: pool[Math.floor(Math.random() * pool.length)](ctx), type };
}
