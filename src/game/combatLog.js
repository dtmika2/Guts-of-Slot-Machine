const LOG_POOLS = {

  // ─── Generic combat ───────────────────────────────────────────────────────

  combat_start: [
    ({ enemy }) => `${enemy} notices you. This is unfortunate.`,
    ({ enemy }) => `${enemy} bars your path. It looks unfriendly.`,
    ({ enemy }) => `You encounter ${enemy}. Not pleased to see you.`,
    ({ enemy }) => `${enemy} turns. It has been waiting.`,
    ({ enemy }) => `${enemy} steps into the torchlight. Neither of you wanted this.`,
  ],

  player_hit: [
    ({ enemy, damage }) => `You hit ${enemy} for ${damage} damage. Unimpressed.`,
    ({ enemy, damage }) => `You strike ${enemy}. ${damage} damage. Progress, technically.`,
    ({ enemy, damage }) => `Your attack lands. ${damage} to ${enemy}.`,
    ({ enemy, damage }) => `${damage} damage. ${enemy} takes note. Unfavorably.`,
    ({ enemy, damage }) => `${enemy} staggers. ${damage} damage dealt.`,
    ({ enemy, damage }) => `You swing. ${damage} damage to ${enemy}. Neither of you are happy about this.`,
  ],

  player_spell_hit: [
    ({ enemy, damage }) => `You smite ${enemy}. ${damage} damage.`,
    ({ enemy, damage }) => `${enemy} takes ${damage} damage. The smite crackles impressively.`,
    ({ enemy, damage }) => `Mana discharged. ${damage} damage to ${enemy}. Worth it.`,
  ],

  enemy_hit: [
    ({ enemy, damage }) => `${enemy} hits you for ${damage} damage.`,
    ({ enemy, damage }) => `${damage} damage from ${enemy}. That'll leave a mark.`,
    ({ enemy, damage }) => `Ouch. ${enemy} deals ${damage} damage. Unpleasant.`,
    ({ enemy, damage }) => `${enemy} connects. ${damage} damage. You were not ready.`,
    ({ enemy, damage }) => `${damage} damage taken from ${enemy}. This is going poorly.`,
  ],

  player_dodge: [
    ({ enemy }) => `You dodge ${enemy}'s attack. Mostly by falling over.`,
    ({ enemy }) => `${enemy} misses. You pretend this was intentional.`,
    ({ enemy }) => `Somehow, you avoid it. ${enemy} is annoyed.`,
  ],

  enemy_dodge: [
    ({ enemy }) => `${enemy} sidesteps your attack. Smug about it.`,
    ({ enemy }) => `Your attack misses ${enemy}. Embarrassing.`,
    ({ enemy }) => `It moves before you connect. ${enemy} is faster than it looks.`,
  ],

  shield_absorb_player: [
    ({ damage }) => `Your shield absorbs ${damage} damage.`,
    ({ damage }) => `The blow glances off your shield. ${damage} blocked.`,
    ({ damage }) => `Shield holds. ${damage} damage deflected. For now.`,
  ],

  shield_absorb_enemy: [
    ({ damage }) => `${damage} damage absorbed by the enemy's shield.`,
    ({ damage }) => `The enemy's shield takes ${damage}. It still stands.`,
  ],

  combat_end: [
    ({ enemy }) => `${enemy} collapses. You feel briefly victorious.`,
    ({ enemy }) => `${enemy} is defeated. The dungeon is quiet for a moment.`,
    ({ enemy }) => `You stand over the fallen ${enemy}. The dungeon doesn't care.`,
    ({ enemy }) => `${enemy} goes down. Another obstacle cleared. Temporarily.`,
  ],

  boss_defeated: [
    ({ enemy, depth }) => `${enemy} falls. The door ahead creaks open. Depth: ${depth}.`,
    ({ enemy, depth }) => `${enemy} is done. You descend. Depth ${depth}.`,
    ({ enemy, depth }) => `${enemy} is defeated. The dungeon deepens. Depth ${depth}.`,
  ],

  depth_hp_gain: [
    ({ gain, maxHp }) => `The dungeon hardens you. +${gain} max HP (now ${maxHp}).`,
    ({ gain, maxHp }) => `Depth reached. You feel less fragile. +${gain} max HP.`,
    ({ gain, maxHp }) => `Something in you grows. +${gain} max HP. Don't get used to it.`,
  ],

  poison_tick_player: [
    ({ damage }) => `Poison. -${damage} HP. Hurts less than your pride.`,
    ({ damage }) => `The poison reminds you it exists. -${damage} HP.`,
    ({ damage }) => `A dull burn. Poison ticks. -${damage} HP.`,
  ],

  poison_tick_enemy: [
    ({ enemy, damage }) => `Poison eats at ${enemy}. -${damage} HP.`,
    ({ enemy, damage }) => `${enemy} looks poorly. The poison is working. -${damage} HP.`,
    ({ enemy, damage }) => `${enemy} writhes. Poison taking hold. -${damage} HP.`,
  ],

  fear_active: [
    () => `Fear grips you. Your attacks feel hollow and weak.`,
    () => `You're too scared to hit hard. Fear takes the weight out of it.`,
    () => `Hands trembling. Your strike is weaker than usual.`,
  ],

  masochism_active: [
    () => `Pain sharpens you. The next hit lands harder.`,
    () => `It hurts. You swing harder because of it.`,
    () => `Something in you breaks a little further. The blow lands heavier for it.`,
  ],

  dark_magic_skip_player: [
    () => `Dark magic clouds your mind. You lose your turn.`,
    () => `You try to act. You can't. Dark magic. Rude.`,
    () => `Your thoughts scatter. Dark magic swallows the moment. Turn lost.`,
  ],

  dark_magic_skip_enemy: [
    ({ enemy }) => `Dark magic scrambles ${enemy}'s mind. It loses its turn.`,
    ({ enemy }) => `${enemy} stares blankly. Dark magic claimed its turn.`,
    ({ enemy }) => `${enemy} hesitates. Dark magic is doing something awful to it.`,
  ],

  double_attack: [
    () => `Your gloves crackle. Double damage!`,
    () => `Your gloves hit twice in one swing. Double damage.`,
    () => `The gloves surge. This one deals double damage.`,
  ],

  rest: [
    ({ hp, mana }) => `You rest against cold stone. +${hp} HP, +${mana} mana.`,
    ({ hp, mana }) => `You sit in a dungeon and rest. Bold strategy. +${hp} HP, +${mana} mana.`,
    ({ hp, mana }) => `A moment of quiet. +${hp} HP, +${mana} mana. Don't get used to it.`,
    ({ hp, mana }) => `You catch your breath. The dungeon allows it. For now. +${hp} HP, +${mana} mana.`,
  ],

  rest_ambush: [
    ({ enemy }) => `Something stirs in the dark. ${enemy} attacks while you rest!`,
    ({ enemy }) => `Your nap is rudely interrupted by ${enemy}. It goes first.`,
    ({ enemy }) => `${enemy} found you. Resting here was a mistake.`,
  ],

  death: [
    () => `You have died. The dungeon takes notes.`,
    () => `And that's that. The crypt claims another greedy soul.`,
    () => `You died. The Metalhead doesn't even notice.`,
    () => `It ends here. The dungeon is patient. You were not.`,
    () => `Dead. The depth stands as your epitaph.`,
  ],

  // ─── Gear and loot odds ───────────────────────────────────────────────────

  item_broken: [
    ({ item }) => `${item} breaks. It had one job left. It declined.`,
    ({ item }) => `${item} falls apart in your hands. Gone.`,
    ({ item }) => `That was the last of ${item}. The dungeon keeps the pieces.`,
  ],
  shield_broken: [
    ({ item }) => `${item} is broken. What's left covers about an elbow.`,
    ({ item }) => `${item} cracks. It will still stop something. Not much.`,
  ],
  loot_scent: [
    () => `Your presence can be smelled and creatures start to notice you. ${_pct(-BALANCE.loot.perChest)} fewer chests at this depth.`,
  ],
  loot_closer: [
    () => `You must be close, the loot must be around the corner! +${_pct(BALANCE.loot.perCombat)} chance of a chest.`,
  ],

  // ─── Boss mechanics ───────────────────────────────────────────────────────

  metalhead_play_success: [
    () => `He shreds. Something stirs in you. Mana fully restored.`,
    () => `The solo echoes through the crypt. Your mana replenishes. Beautiful, terrible.`,
    () => `The riff lands. You feel it in your chest. All mana restored.`,
  ],
  metalhead_play_fail: [
    () => `He hits a cursed chord. Fear seizes you. Bad trip.`,
    () => `The music turns wrong. A cold dread settles in. Fear takes hold.`,
    () => `A diminished seventh. On purpose. Fear washes over you.`,
  ],
  metalhead_refuse: [
    () => `You cut it short before the first riff. He glares. Combat begins.`,
    () => `No concert today. He takes it personally.`,
    () => `You silence him before the solo. He respects nothing about this.`,
  ],

  demon_sign: [
    ({ signed }) => `You sign. ${signed}/3. The Demon's smile widens. His power grows.`,
    ({ signed }) => `Paperwork signed (${signed}/3). He hits harder now. You wonder why you're doing this.`,
    ({ signed }) => `Another signature. ${signed}/3. The ink dries. His damage increases.`,
  ],
  demon_mood_up: [
    ({ chance }) => `He nods at your handwriting. His mood improves. ${chance}% that he lets you pass.`,
    ({ chance }) => `"All in order," he mutters. You did not expect that. ${chance}% that he lets you pass.`,
  ],
  demon_mood_down: [
    ({ chance }) => `He finds a mistake on page four. ${chance}% that he lets you pass.`,
    ({ chance }) => `"Wrong form," he sighs, and files it anyway. ${chance}% that he lets you pass.`,
  ],
  demon_escape: [
    () => `Three signatures. The bureaucracy is satisfied. The door opens. You walk through.`,
    () => `Terms accepted. The Demon nods you through. You feel relieved and slightly foolish.`,
    () => `Contract fulfilled. The Demon waves you past without looking up from his files.`,
  ],
  demon_fight_anyway: [
    () => `Three signatures. The Demon attacks anyway. Of course he does.`,
    () => `The Demon smirks. The paperwork was a trap. He attacks, and he hits harder now.`,
    () => `"Small print," says the Demon, and attacks.`,
  ],

  imp_flip_win: [
    () => `Heads. Your coin, your rules. Double damage, and he forfeits his turn.`,
    () => `The flip favors you. The Imp scowls and keeps his hands to himself. 2x damage.`,
    () => `Heads. The Imp's face falls. You deal double damage while he recounts his chips.`,
  ],
  imp_flip_loss: [
    () => `Tails. The house always wins. The Imp deals double damage.`,
    () => `Wrong side of the coin. The Imp grins. He hits twice as hard.`,
    () => `Tails. "The house," the Imp reminds you, "always wins."`,
  ],
  imp_surrender: [
    () => `Three wins. The Imp tips his hat. "You win this one." He vanishes.`,
    () => `The Imp concedes. He cannot look you in the eye. The door is open.`,
    () => `Three for you. The Imp pockets his coin. "Alright, alright." He's gone.`,
  ],
  imp_heal: [
    () => `Two for the house. The Imp laughs and fully heals. He grows stronger from your failure.`,
    () => `The Imp drinks deeply from your misfortune. Full HP. More damage.`,
    () => `Two for the house. The Imp cackles. Full HP restored. His damage increases.`,
  ],

  moose_limb_dodge: [
    () => `The Moose sways. Your attack grazes air. The limb survives.`,
    () => `You're unlucky. The limb escapes your grasp.`,
    () => `The limb flinches but holds. The Moose wails in defiance.`,
  ],
  moose_limb_hit: [
    ({ remaining }) => `Limb destroyed. ${remaining} remaining. The Moose wails louder.`,
    ({ remaining }) => `One less limb. ${remaining} left. It is very unhappy about this.`,
    ({ remaining }) => `You tear it free. The Moose screams. ${remaining} limbs left.`,
  ],
  moose_collapse: [
    () => `All limbs gone. The Moose collapses. It can no longer attack.`,
    () => `The Moose is limbless. It stares at you in helpless, wailing rage.`,
    () => `It crumbles. All four limbs gone. The wailing continues. Just... quieter.`,
  ],

  thing_look: [
    ({ lookCount }) => `You stare at it until it has a shape. It is as weak as before.${_looks(lookCount)}`,
    ({ lookCount }) => `You gaze into the dark. Something gazes back, and loses its strength.${_looks(lookCount)}`,
    ({ lookCount }) => `You peer behind the wall. You wish you hadn't. The shadows let go of it.${_looks(lookCount)}`,
  ],
  thing_reveal: [
    () => `Three looks. The shape resolves. You can see its HP now. You wish you couldn't.`,
    () => `You've looked too long. It becomes real, and so does its HP. That's not good.`,
  ],

  toll_paid: [
    ({ paid, amount }) => `${amount} mana leaves you, one jar at a time. ${paid}/3 paid. He does not say thank you.`,
    ({ paid, amount }) => `The Toll Collector weighs ${amount} of your mana. "Acceptable." ${paid}/3 paid.`,
    ({ paid, amount }) => `${amount} mana gone. He stamps your hand. ${paid}/3 paid. It does not wash off.`,
  ],
  toll_short: [
    ({ amount, had }) => `He wanted ${amount} mana. You had ${had}. He keeps it, and it does not count.`,
    ({ amount, had }) => `"${amount}," says the Toll Collector. You had ${had}. "Then this was a donation." It does not count.`,
  ],
  toll_last: [
    ({ amount }) => `"One more," says the Toll Collector. "${amount} mana. Exactly."`,
    ({ amount }) => `The Toll Collector holds up the last bill. It says ${amount} mana.`,
  ],
  toll_pass: [
    () => `Paid in full. The barrier lifts. No receipt.`,
    () => `"Next," says the Toll Collector. There is nobody behind you.`,
  ],
  gear_worn: [
    ({ items, amount }) => `He pries at ${items.join(' and ')}. -${amount} durability${items.length > 1 ? ' each' : ''}.`,
    ({ items, amount }) => `The crowbar finds ${items.join(' and ')}. -${amount} durability${items.length > 1 ? ' each' : ''}.`,
  ],
  repo_hand_over: [
    ({ item }) => `You hand over ${item}. He ticks a box and steps aside.`,
    ({ item }) => `${item} joins the collection on his coat. "Pleasure doing business."`,
  ],

  invisibility_strike: [
    () => `You materialize from shadow — one free strike. The enemy doesn't see it coming.`,
    () => `Invisible. First hit free. The darkness serves you well.`,
    () => `Out of nothing, you strike. The enemy had no warning.`,
  ],

  // ─── Enemy-specific: combat_start ─────────────────────────────────────────

  combat_start_metalhead: [
    () => `The Metalhead looks up from his guitar. He sees you. He keeps playing.`,
    () => `The skeleton stands between you and the exit. He doesn't seem to care.`,
    () => `A dead man with a guitar. He died mid-solo. He hasn't stopped.`,
  ],
  combat_start_demon: [
    () => `The Demon glances up from his forms. Your death has been filed.`,
    () => `"You're late," the Demon says. He was expecting you. You were not.`,
    () => `The Demon sighs. Another adventurer. He reaches for fresh paperwork.`,
    () => `"Please take a number," says the Demon. You are number one. The last one.`,
  ],
  combat_start_imp: [
    () => `The Imp sees you. His smile widens. He reaches for a coin.`,
    () => `"Oh good," says the Imp. "A fresh mark." You don't like his tone.`,
    () => `The Casino Imp spins a chip on his finger. He was waiting for you specifically.`,
  ],
  combat_start_moose: [
    () => `The Moose turns. It sees you. It begins to cry. You feel guilty already.`,
    () => `The Moose is weeping, as it always does. Then it sees you. It weeps harder.`,
    () => `You have disturbed The Wailing Moose. It did not need more reasons to wail.`,
    () => `The Moose turns toward you. Large, wet eyes. It's crying. It will also kill you.`,
  ],
  combat_start_thing: [
    () => `Something is behind the wall. You can't quite see it. It can see you.`,
    () => `You peer into the dark. The dark peers back. Neither of you blink.`,
    () => `There's something there. You can feel it. You almost see it. Don't look.`,
    () => `The wall shifts. Something breathes behind it. You're not sure it's breathing.`,
  ],

  combat_start_toll: [
    () => `The booth light flickers on. "Exact change only," says the Toll Collector.`,
    () => `A palm slides out of the booth. It is not offering to shake hands.`,
    () => `The Toll Collector points at a sign. The sign says PAY. It has no other words.`,
  ],
  combat_start_repossessor: [
    () => `"You are four hundred years behind on payments," says the Repossessor.`,
    () => `The Repossessor looks at your gear, then at his clipboard. Then at your gear.`,
    () => `A tall man in a coat full of other people's things. He has room for more.`,
  ],

  // ─── Enemy-specific: player_hit ───────────────────────────────────────────

  player_hit_metalhead: [
    ({ damage }) => `You hit the Metalhead for ${damage} damage. He doesn't notice.`,
    ({ damage }) => `${damage} damage. The skeleton headbangs through it.`,
    ({ damage }) => `${damage} damage to the Metalhead. He hits a power chord in response.`,
  ],
  player_hit_demon: [
    ({ damage }) => `${damage} damage. The Demon makes a note of it. Literally. He writes it down.`,
    ({ damage }) => `You attack. ${damage} damage. The Demon sighs. "This is going in your file."`,
    ({ damage }) => `${damage} damage. The Demon stamps a form. You don't want to know what it says.`,
  ],
  player_hit_imp: [
    ({ damage }) => `${damage} damage. The Imp scowls. No flip, just pain.`,
    ({ damage }) => `You land ${damage} damage. The Imp recalculates. He's annoyed.`,
    ({ damage }) => `${damage} to the Imp. He checks the odds. They've shifted. He doesn't like it.`,
  ],
  player_hit_moose: [
    ({ damage }) => `${damage} damage. The Moose weeps. You feel guilty. You attack anyway.`,
    ({ damage }) => `You swing. The Moose wails louder. ${damage} damage. This is uncomfortable.`,
    ({ damage }) => `${damage} damage to the Moose. It cries harder. You are a monster.`,
  ],
  player_hit_thing: [
    ({ damage }) => `${damage} damage, probably. You can't really see what you're hitting.`,
    ({ damage }) => `You strike at the shape. ${damage} damage. The wall doesn't react. Or does it.`,
    ({ damage }) => `${damage} damage to the Thing. You think. It's hard to tell with this one.`,
  ],

  // ─── Enemy-specific: enemy_hit ────────────────────────────────────────────

  enemy_hit_metalhead: [
    ({ damage }) => `The Metalhead swings. ${damage} damage. His form is surprisingly good.`,
    ({ damage }) => `A bony fist connects. ${damage} damage. He never stopped playing.`,
    ({ damage }) => `Guitar meets face. ${damage} damage. He used it as a weapon. Of course he did.`,
  ],
  enemy_hit_demon: [
    ({ damage }) => `The Demon strikes. ${damage} damage. "Please sign the injury waiver," he says.`,
    ({ damage }) => `The Demon hits you for ${damage} damage. Then stamps a form.`,
    ({ damage }) => `${damage} damage. "I'll need you to initial here," says the Demon, pointing to your wound.`,
  ],
  enemy_hit_imp: [
    ({ damage }) => `The Imp darts in. ${damage} damage. Fast for someone so smug.`,
    ({ damage }) => `${damage} damage from the Imp. He winks at you. You hate him.`,
    ({ damage }) => `The Imp hits for ${damage}. "Dealer's advantage," he says.`,
  ],
  enemy_hit_moose: [
    ({ damage }) => `The Moose charges through its tears. ${damage} damage. Crying and dangerous.`,
    ({ damage }) => `${damage} damage. The Moose hits you and weeps about it.`,
    ({ damage }) => `A hoof connects. ${damage} damage. The Moose apologizes with its eyes. You are not comforted.`,
  ],
  enemy_hit_thing: [
    ({ damage }) => `${damage} damage. You're not sure what touched you.`,
    ({ damage }) => `Something from behind the wall. ${damage} damage. You can't describe it. You try not to.`,
    ({ damage }) => `${damage} damage. You felt it before you saw it. You still haven't seen it.`,
  ],

  // ─── Enemy-specific: combat_end ───────────────────────────────────────────

  combat_end_metalhead: [
    () => `The Metalhead falls. The guitar hits the floor. One last chord. Silence.`,
    () => `The skeleton collapses. Somewhere in the crypt, a concert is cancelled.`,
  ],
  combat_end_demon: [
    () => `The Demon slumps over his forms. Unsigned. He'll refile from hell.`,
    () => `The Demon is defeated. His paperwork scatters. Nobody files it.`,
    () => `The Demon falls. The bureaucracy ends here. You feel nothing. You feel everything.`,
  ],
  combat_end_imp: [
    () => `The Imp hits the floor. The coin rolls away. The house loses.`,
    () => `The Imp is gone. His casino remains. You feel vaguely ripped off.`,
    () => `Three down. The Imp goes still. You count your coin. You have none.`,
  ],
  combat_end_moose: [
    () => `The Moose stops wailing. Silence fills the corridor. You feel terrible.`,
    () => `The Moose falls. The crying stops. You're not sure that's better.`,
    () => `It's over. The Moose lies still. The dungeon is very quiet.`,
  ],
  combat_end_thing: [
    () => `The shape behind the wall goes still. You don't look. You keep moving.`,
    () => `It stops. You don't know if it's dead. You leave anyway.`,
    () => `Something ends. Whether it dies or retreats, you never learn. You don't want to.`,
  ],

};

function logEntry(type, context) {
  const ctx = context || {};
  // Check for enemy-specific pool first (e.g. 'player_hit_metalhead')
  const specificKey = ctx.enemyId ? type + '_' + ctx.enemyId : null;
  const pool = (specificKey && LOG_POOLS[specificKey]) || LOG_POOLS[type];
  if (!pool) return { text: '[' + type + ']', type: 'system' };
  return { text: pool[Math.floor(Math.random() * pool.length)](ctx), type, damage: ctx.damage }; // damage: the whole hit, even if there was less HP left
}

// How close the player is to seeing the Thing's HP
function _looks(n) { return n <= 3 ? ' ' + 'Observed ' + n + '/3.' : ''; }
