// Depends on: Stage.jsx, Terms.jsx, combat.js (getAttackDamage, getEnemyDamage), bossFight.js (demonSignBonus), items.js
// Fights: the enemy first fills the whole picture, then shrinks into a card with everything you need to know.
// The lever starts on fighting. A doorman's offer is the card on the right and a second button below the lever.

// ─── What each doorman says and offers ──────────────────────────────────────
// who: his introduction. rule: his twist, explained before the fight to someone who has never met him. It has to say
//   what the offer is good for AND what speaks against it, because that is the decision. offer(state): null once he has nothing (more) to offer, otherwise
//   key        action sent to the reducer; disabled: true if the player can't afford it
//   icon, label, about: the mechanic explained by a person, not a list of numbers. Numbers only where they come with a reason. what: the short version for under the lever
//   once       true if the lever goes back to the attack after it
//   fight      { key, label, what }: the other option, if it is something else than a plain attack
// progress(state): facts with dots, a list of [term, label, count, of, bad]

// Items the Repossessor can damage: everything worn except the shield
function _repoTargets(s) {
  return Object.keys(s.player.equipment).filter(function(k) { return k !== 'shield' && s.player.equipment[k]; }).length;
}

var DOORMEN = {
  metalhead: {
    who: 'He died in the middle of a solo and has not stopped playing since.',
    rule: 'Nobody gets past him without a solo or a fight. The solo can fill you with mana, or make your ears bleed. You have to fight him afterwards either way.',
    offer: function(s) {
      if (s.bossState.soloResolved) return null;
      var bad = _pct(1 - oddsFor(s.player, BALANCE.metalhead.playSuccess));
      return { key: 'BOSS_METALHEAD_PLAY', icon: 'note', label: 'Let him play', what: 'Then you fight him, with full mana or with bleeding ears.',
        about: ['If you listen to his solo, you get all your mana back.' + (s.player.mana >= s.player.maxMana ? ' But you have all of it already.' : ''),
          'But with a chance of ' + bad + ' your eardrums bleed instead. If that happens, you panic and get {fear|frightened}: you deal ' + _pct(1 - enemyDebuffStrength('fear', s.depth)) + ' less damage in the fight that follows.'],
        fight: { key: 'BOSS_METALHEAD_REFUSE', label: 'Shut him up', what: 'No solo, no risk. The fight starts and you strike first.' } };
    },
  },
  demon: {
    who: 'He files every death in this crypt. Yours is already stamped.',
    rule: 'He prefers paperwork to violence. With enough signatures he may let you walk past, but each of them gives him more power over you.',
    offer: function(s) {
      var b = s.bossState;
      if (b.mustFight) return null;
      var signed = b.papersSigned || 0, chance = _pct(oddsFor(s.player, b.passChance));
      var denied = chance === '100%' ? '' : 'If not, your request is denied and you have to fight.';
      return { key: 'BOSS_DEMON_SIGN', icon: 'pen', label: 'Sign a paper', what: 'Nobody attacks, but his hits get ' + demonSignBonus(s.currentEnemy) + ' stronger.',
        about: !signed ? ['Maybe some paperwork instead of a fight? Sign 3 papers. Each changes his mood and makes him hit harder.',
            'After the third, the chance that he is satisfied and lets you walk past is ' + chance + '. ' + denied]
          : [(b.mood > 0 ? 'He liked the last one. ' : 'He did not like the last one. ') + 'The chance that he will be satisfied is now ' + chance + '. ' + denied,
            signed === 1 ? 'Two more papers. The next one changes his mood again.' : 'One more paper, and he decides.'],
        fight: { key: 'ATTACK', what: 'The papers can wait.' } };
    },
    progress: function(s) { return s.bossState.mustFight ? [] : [['papers', 'Signed', s.bossState.papersSigned || 0, 3]]; },
  },
  imp: {
    who: 'He runs the only honest casino down here. That is what he tells everyone.',
    rule: 'He never turns down a bet. Flip coins with him and you may win your way past. But the house likes to win too.',
    offer: function(s) {
      var win = oddsFor(s.player, BALANCE.imp.winChance);
      return { key: 'BOSS_IMP_FLIP', icon: 'skull', label: 'Flip the coin', what: _pct(win) + ': you deal {doubleDamage|double damage}. ' + _pct(1 - win) + ': he does.',
        about: [_pct(win) + ': you deal {doubleDamage|double}, and he does not attack. ' + _pct(1 - win) + ': you hit as usual, and he hits for ' + getEnemyDamage(s, 2) + '.',
          'Feeling lucky? Win ' + BALANCE.imp.playerNeeds + ' flips and you may pass, no matter what. But he needs only ' + BALANCE.imp.impNeeds + ' to heal completely and hit harder.',
          'A tip? Normal attacks wear your gear down. Flips do not.'],
        fight: { key: 'ATTACK', what: '' } };
    },
    progress: function(s) { return [['streak', 'You', s.bossState.wins, BALANCE.imp.playerNeeds], ['streak', 'He', s.bossState.losses, BALANCE.imp.impNeeds, true]]; },
  },
  moose: {
    who: 'It has been crying for longer than this crypt has had walls. Nobody asks why.',
    rule: 'It has more HP than any other doorman, but it stands on four thin legs. Without them it is harmless.',
    offer: function(s) {
      if (s.bossState.mooseCollapsed) return null;
      var hit = _pct(1 - oddsAgainst(s.player, BALANCE.moose.limbDodge));
      return { key: 'BOSS_MOOSE_LIMB', icon: 'bone', label: 'Go for a limb', what: hit + ' chance to break it. The Moose keeps its HP.',
        about: ['Instead of a normal fight, you can chip away at its limbs. Each one it loses makes its hits a quarter weaker, and when there are none left, the Moose can neither defend itself nor attack.',
          'You hit a limb ' + hit + ' of the time. But the Moose keeps its HP, and ' + (s.player.buffs.invisibilityActive ? 'it will hit back once it can see you.' : 'it hits back until the last one is gone.')],
        fight: { key: 'ATTACK', what: '' } };
    },
    progress: function(s) { return [['limbs', 'Limbs', s.bossState.limbsRemaining, 4]]; },
  },
  thing: {
    who: 'Nobody who has seen all of it describes it the same way.',
    rule: 'It feeds on shadows. As long as you cannot see it properly, it grows stronger, and you do not even know how much HP it has left.',
    offer: function(s) {
      var unseen = s.player.buffs.invisibilityActive, grow = _pct(BALANCE.thing.rampPct), calm = s.bossState.rampFrozenRounds, hidden = !s.bossState.hpRevealed;
      return { key: 'BOSS_THING_LOOK', once: true, icon: 'eye', label: 'Observe it', what: (unseen ? 'Nobody attacks.' : 'You do not attack, but it does.') + ' Its strength goes back to +0%.',
        about: (calm > 0 ? ['Now you can see it, so its hits do not grow. The shadows are back in ' + calm + (calm === 1 ? ' round.' : ' rounds.')]
          : ['The Thing feeds on shadows. While concealed, its hits grow by ' + grow + ' every round.',
            'Observe it instead of attacking: it goes back to +0% and stays visible for ' + BALANCE.thing.freezeRounds + ' rounds.' + (unseen ? '' : ' It still hits you, though.')])
          .concat(hidden ? 'Observe it 3 times and you see its HP.' : []),
        fight: { key: 'ATTACK', what: '' } };
    },
    progress: function(s) { return s.bossState.hpRevealed ? [] : [['looks', 'Observed', s.bossState.lookCount || 0, 3]]; },
  },
  toll: {
    who: 'His booth is older than the road it blocks.',
    rule: 'He lets you pass for 3 payments in mana. He names only the price of the last one beforehand, so you can run dry halfway. And what you pay is missing for your spells.',
    offer: function(s) {
      var range = tollRange(s.player), last = s.bossState.lastPrice, broke = s.player.mana < tollNeeds(s), more = BALANCE.toll.payments - s.bossState.paid - 1;
      return { key: 'BOSS_TOLL_PAY', icon: 'drop', label: 'Pay him', disabled: broke, what: 'It costs ' + (last || range[0] + ' to ' + range[1]) + ' of your ' + s.player.mana + ' mana.',
        about: last ? ['Only one payment left, and this time he names his price: ' + last + ' mana.',
            broke ? 'You have only ' + s.player.mana + '. Until you have enough, you have to fight.' : 'Pay it, and he lets you pass. Nobody attacks this round.']
          : broke ? ['You have no mana left to pay him. You have to fight.']
          : ['Nobody attacks this round. He lets you pass after ' + more + ' more.',
            'The price is a surprise: ' + range[0] + ' to ' + range[1] + ' mana. You only find out when it is gone. He names only the last one beforehand.'].concat(
            s.player.mana < range[1] ? 'If he wants more than you have, he keeps it all and it does not count.' : []),
        fight: { key: 'ATTACK', what: '' } };
    },
    progress: function(s) { return [['toll', 'Paid', s.bossState.paid, BALANCE.toll.payments]]; },
  },
  repossessor: {
    who: 'He collects what is owed. You owe, apparently.',
    rule: 'He thinks everything belongs to him. Give him the best thing you wear and he is gone. If you do not, he will try to break it all.',
    offer: function(s) {
      var item = s.player.equipment[s.bossState.demandedSlot];
      if (!item) return null; // nothing left to take, so it is a plain fight
      return { key: 'BOSS_REPO_HAND_OVER', icon: 'paper', label: 'Hand it over', what: 'You lose your ' + wornTerm(item) + '. He lets you pass.',
        about: ['He thinks everything belongs to him. What he cannot have, he would rather see broken.',
          'He wants your ' + wornTerm(item) + '. Give it to him, the fight ends, and he lets you pass.',
          'If you do not, he goes not only for your health, but also for your {claim|gear}' + (_repoTargets(s) > 1 ? ', two items at once.' : '.')],
        fight: { key: 'ATTACK', what: '' } };
    },
  },
};

// ─── Facts about the enemy ──────────────────────────────────────────────────

function EnemyFacts({ state, enemy, title, children }) {
  var doorman = enemy.isBossVariant;
  var hidden = enemy.id === 'thing' && doorman && !state.bossState.hpRevealed && enemy.hp > 0 && state.phase !== 'combat_win';
  return (
    <div id="combat-enemy-facts" className="facts">
      <h2 className="only-phone">{enemy.name}</h2>
      <h3 id="combat-enemy-tag">{title || <Term id={doorman ? 'doorman' : 'feral'}>{doorman ? 'Doorman' : 'Feral threat'}</Term>}</h3>
      <div id="combat-enemy-hp">
        <div className="line"><Term id="hp">HP</Term><span>{hidden ? 'unknown' : enemy.hp + ' of ' + enemy.maxHp}</span></div>
        <div className={'meter' + (hidden ? ' unknown' : '')}><i style={{ width: hidden ? '100%' : Math.max(0, enemy.hp / enemy.maxHp * 100) + '%' }} /></div>
      </div>
      {children}
    </div>
  );
}

// Everything that changes how the fight goes, one line each
function isHe(state) { return state.isBoss && state.currentEnemy.id !== 'moose' && state.currentEnemy.id !== 'thing'; }

function enemyFactLines(state) {
  var e = state.currentEnemy, b = state.bossState, me = state.player, lines = [];
  var his = isHe(state) ? 'His' : 'Its', it = isHe(state) ? 'He' : 'It';
  var harm = { poison: '{poison|poison} you: ', darkMagic: 'put {darkMagic|dark magic} on you: ', fear: '{fear|frighten} you: ' };
  var suffer = { poison: '{poison|poisoned}: ', darkMagic: 'under {darkMagic|dark magic}: ', fear: '{fear|frightened}: ' };
  if (state.isBoss && b.mooseCollapsed) {
    lines.push('It cannot attack any more.');
  } else {
    var grown = e.id === 'thing' ? ' (+' + _pct(Math.round((e.currentDamage - e.damage) / e.ramp) * BALANCE.thing.rampPct) + ')' : '';
    lines.push('Hits for ' + getEnemyDamage(state) + ' {damage|damage}' + grown);
    if (harm[e.debuffOnHit] && state.playerDebuffs.indexOf(e.debuffOnHit) === -1) lines.push(his + ' hits can ' + harm[e.debuffOnHit] + playerDebuffText(e.debuffOnHit, state.depth));
    var targets = e.gearWear > 0 ? _repoTargets(state) : 0;
    if (targets) lines.push('Half of his attacks cost ' + (targets > 1 ? 'two of your {claim|items} ' : 'your last {claim|item} ') + e.gearWear + ' {durability|durability}' + (targets > 1 ? ' each' : ''));
    if (e.masochismStrength) lines.push('{masochism|Masochist}: the more it is hurt, the harder it hits, up to ' + getEnemyDamage(Object.assign({}, state, { currentEnemy: Object.assign({}, e, { hp: 0 }) })));
  }
  // Once it has landed, the same fact stays, as something that is happening
  // On a phone it is already written on the picture, next to your HP (StatusList)
  if (!screenFit.phone) state.playerDebuffs.forEach(function(d) { lines.push('You are ' + suffer[d] + playerDebuffText(d, state.depth)); });
  if (e.dodgeChance > 0) lines.push('{dodge|Dodges} ' + _pct(oddsAgainst(me, e.dodgeChance)) + ' of your attacks');
  state.enemyDebuffs.forEach(function(d) {
    var v = e.debuffStrengths[d];
    if (d === 'poison') lines.push(it + ' is {poison|poisoned}: loses ' + v + ' HP every round');
    if (d === 'darkMagic') lines.push(it + ' is under {darkMagic|dark magic}: ' + _pct(oddsFor(me, v)) + ' chance to lose each turn');
    if (d === 'fear') lines.push(it + ' is {fear|frightened}: deals ' + _pct(1 - v) + ' less damage');
  });
  return lines;
}

// ─── The enemy appears ──────────────────────────────────────────────────────
// Doormen wait for the player. Feral threats do not (App moves on by itself).

function introScene(state, start) {
  var e = state.currentEnemy, doorman = state.isBoss, he = isHe(state);
  var opening = state.combatLog[state.combatLog.length - 1];
  var first = 'You strike first' + (state.player.buffs.invisibilityActive ? ', and ' + (he ? 'he' : 'it') + ' cannot answer: you are {invisibility|invisible}.' : '.');
  return {
    key: 'intro', layout: 'wide', cls: 'intro', art: e.image, tone: doorman ? 'gold' : '', name: e.name,
    // A phone has no room for a plate next to the face: the name goes to the text at the foot. What is left out there comes in the fight
    plate: !screenFit.phone && <React.Fragment><h2>{e.name}</h2><p>{doorman ? DOORMEN[e.id].who : e.description}</p></React.Fragment>,
    cap: screenFit.phone ? <React.Fragment><h2>{e.name}</h2><p>{doorman ? DOORMEN[e.id].who : <Txt>{opening ? opening.text : ''}</Txt>}</p></React.Fragment>
      : <Txt>{opening ? opening.text : ''}</Txt>,
    strip: (
      <p><Txt>{doorman
        ? (DOORMEN[e.id].offer(state) ? DOORMEN[e.id].rule : 'He came to take something, but you wear nothing. So he wants a fight.') + (wearsGear(state.player) ? ' Attacking a doorman {durability|wears your gear down}.' : '') + ' ' + first
        : state.isAmbush ? 'An ambush! This feral threat found you asleep and strikes first.'
        : 'A feral threat. It has no conditions. ' + first}</Txt></p>
    ),
    lever: doorman ? { id: 'btn-meet', label: 'Step closer', what: he ? 'Hear his conditions.' : 'See what it takes.', pull: start }
      : { id: 'btn-meet', label: state.isAmbush ? 'Wake up' : 'Fight', what: 'It attacks in a moment.', pull: start },
  };
}

// ─── The space below the facts on a phone ───────────────────────────────────
// It is either his offer or the log. Before the first round it explains the offer. After that it shows what happened,
// and the offer again whenever the player picks it. A tap on the log makes it larger.

function PhoneSpace({ log, offer, picked, tap }) {
  var _big = React.useState(false), big = _big[0], told = React.useRef(null);
  var rounds = log.filter(function(e) { return e.type === 'round_divider'; }).length;
  if (!told.current || told.current.tap !== tap) told.current = { tap: tap, rounds: rounds }; // the pick is new: when was it made?
  var explain = offer && (!rounds || (picked && told.current.rounds === rounds));
  React.useEffect(function() { _big[1](false); }, [explain]);
  var box = React.useRef(null);
  function check() { markMore(box.current); }
  React.useLayoutEffect(function() { box.current.scrollTop = 0; }, [log.length, explain]);
  React.useLayoutEffect(check);
  if (explain) return <div className="space" key="offer" ref={box} onScroll={check}>{offer}</div>;
  return (
    <div className={'space logged' + (big ? ' big' : '')} key="log" ref={box} onScroll={check} onClick={function(e) { if (!e.target.closest('[data-t]')) _big[1](!big); }}>
      <LogView entries={log} />
      <span className="grow"><Icon name={big ? 'shrink' : 'grow'} /></span>
    </div>
  );
}

// ─── The fight ──────────────────────────────────────────────────────────────

function wearsGear(player) {
  return Object.keys(player.equipment).some(function(k) { return k !== 'shield' && player.equipment[k]; });
}

function fightScene(state, act, picks) {
  var e = state.currentEnemy, door = state.isBoss && DOORMEN[e.id];
  var offer = door && door.offer(state), dots = (door && door.progress && door.progress(state)) || [];
  var hidden = state.player.buffs.invisibilityActive;
  // Poison bites before the attack, and masochism depends on HP
  var bite = state.playerDebuffs.indexOf('poison') === -1 ? 0 : enemyDebuffStrength('poison', state.depth);
  var hit = getAttackDamage(Object.assign({}, state, { player: Object.assign({}, state.player, { hp: Math.max(1, state.player.hp - bite) }) })).damage;

  var attack = (offer && offer.fight) || { key: 'ATTACK', what: '' };
  var asleep = state.isAmbush && !hidden;
  var what = attack.label ? attack.what
    : asleep ? 'It strikes first.'
    : ['You strike first: ' + hit + ' damage.', attack.what, hidden || state.bossState.mooseCollapsed ? (isHe(state) ? 'He' : 'It') + ' cannot answer.' : '', door && wearsGear(state.player) ? '{durability|Wears your gear}.' : ''].filter(Boolean).join(' ');

  function idOf(key) { return key === 'ATTACK' ? 'btn-attack' : 'btn-' + key.toLowerCase().replace(/_/g, '-'); }
  var fight = { id: idOf(attack.key), label: attack.label || (asleep ? 'Wake up' : 'Attack'), what: what, pull: function() { act(attack.key); } };
  // The pick stays from round to round, so flipping the coin three times is three pulls, except for offers with `once`
  var choice = offer && makeChoice(picks, 'fight', fight.id, [fight, Object.assign({}, offer, { id: idOf(offer.key), pull: function() { act(offer.key); if (offer.once) picks[1](null); } })]);

  return {
    key: 'fight', layout: 'fight', art: e.image, tone: door ? 'gold' : '', name: e.name,
    log: !screenFit.phone && <LogView entries={state.combatLog} />,
    right: (
      <React.Fragment>
        <EnemyFacts state={state} enemy={e}>
          {enemyFactLines(state).map(function(l, i) { return <p key={i}><Txt>{l}</Txt></p>; })}
          {dots.length > 0 && <p className="dots">{dots.map(function(d) { return <span key={d[1]}><Term id={d[0]}>{d[1]}</Term> <Moons n={d[2]} of={d[3]} bad={d[4]} /></span>; })}</p>}
          {!door && e.description && <p style={{ color: 'var(--dim)', marginTop: 16 }}>{e.description}</p>}
        </EnemyFacts>
        {screenFit.phone
          ? <PhoneSpace log={state.combatLog} offer={offer && choice.card(idOf(offer.key), true)} picked={offer && choice.lever.label === offer.label} tap={picks[0]} />
          : offer && choice.card(idOf(offer.key), true)}
      </React.Fragment>
    ),
    lever: choice ? choice.lever : fight,
  };
}

// ─── After the fight ────────────────────────────────────────────────────────

function winScene(state, act) {
  var e = state.defeatedEnemy, door = state.pendingPhase === 'fountain', peace = state.peacefulWin && door;
  return {
    key: 'win', layout: 'fight', cls: peace ? '' : 'dim', art: e.image, tone: door ? 'gold' : '', name: e.name,
    log: !screenFit.phone && <LogView entries={state.combatLog} />,
    right: (
      <React.Fragment>
      <EnemyFacts state={state} enemy={peace ? e : Object.assign({}, e, { hp: 0 })} title={peace ? 'He steps aside' : 'Defeated'}>
        <p id="combat-win-coins"><Txt>{'+' + state.lastCoinsEarned + ' coins'}</Txt></p>
        {door && <p id="combat-win-depth"><Txt>{'You reach depth ' + state.depth + '. Your max HP is now ' + state.player.maxHp + '.'}</Txt></p>}
        {!door && state.combatSource === 'explore' && <p><Txt>{'Your next exploration finds a {chest|chest} ' + _pct(getExploreOdds(state).loot) + ' of the time.'}</Txt></p>}
      </EnemyFacts>
      {screenFit.phone && <PhoneSpace log={state.combatLog} />}
      </React.Fragment>
    ),
    lever: { id: 'btn-combat-win-continue', label: door ? 'Go deeper' : 'Move on', what: door ? 'A {fountain|fountain} waits behind the door.' : 'Back to your camp.', pull: function() { act('COMBAT_WIN_CONTINUE'); } },
  };
}

// ─── Death ──────────────────────────────────────────────────────────────────

var EPITAPHS = [
  'Here lies an adventurer. Greed was the cause of death.',
  'They ventured deep. They should have stopped earlier.',
  'The dungeon remembers. Nobody else will.',
  'Depth was the goal. Death was the result.',
  'They thought one more floor couldn’t hurt. It could.',
  'A promising start. A predictable end.',
  'The crypt has seen worse. Actually, no it hasn’t.',
];
// The human outside wins what you gathered and sends it to his niece. She thanks him, and never learns that you existed.
var PAYOUT_QUIPS = [
  'Three skulls. Somebody outside cheers.',
  'The machine pays out. Not to you.',
  'Somebody wins. It was never going to be you.',
  'Your life, turned into spin coins. The human is already spending them.',
  'The human takes your coins and never learns your name.',
  'You died for a stranger’s lucky day.',
  'The reels stop, the lights flash, and a stranger fills his pockets.',
  'You gave your life. The human got your coins and a free drink.',
  'You are dead. The human’s niece, however, is doing great.',
  'The coins make it out. You don’t. The human’s niece sends her regards. To him, not you.',
  'Gone. The human’s niece will think of him, not you, every time she spends your coins.',
  'Death claims the brave. The human’s niece claims the coins.',
  'The fortune outlives the fool. The human’s niece is already making plans.',
  'A fine haul for someone who didn’t survive to spend it. The human’s niece thanks him for his sacrifice. Not you.',
  'You died rich and brave. The human’s niece is just rich.',
  'The machine kept your body. The human’s niece got everything else.',
  'The human sends your coins to his niece. She thanks him, not you.',
  'The human’s niece will never learn that you existed.',
  'The human’s niece writes a thank-you card. It is not addressed to you.',
  'The human’s niece asks where the coins came from. “Luck”, he says.',
  'The human is his niece’s favourite uncle now. You are welcome.',
];

function LastWords({ state }) {
  var _w = React.useState(function() {
    return [EPITAPHS, PAYOUT_QUIPS].map(function(list) { return list[Math.floor(Math.random() * list.length)]; });
  });
  var skull = React.useRef(null);
  React.useEffect(function() { drawSkull(skull.current); }, []);
  var coins = state.coins || 0, doors = state.depth;
  return (
    <div id="death-screen" className="death zone">
      <canvas ref={skull} aria-hidden="true" />
      <h2 id="death-title">You died</h2>
      <p id="death-epitaph">{_w[0][0]}</p>
      <div className="totals">
        <div className="frame"><Term id="depth">Final depth</Term><b id="death-depth-number">{doors}</b><p>{doors === 0 ? 'No doors opened' : doors + (doors === 1 ? ' door' : ' doors') + ' opened'}</p></div>
        <div className="frame"><Term id="coins">Coins gathered</Term><b id="death-coins-number">{coins}</b><p>{coins === 0 ? 'The human wins nothing' : 'The human wins them all'}</p></div>
      </div>
      <p id="death-killer">{'Killed by ' + state.currentEnemy.name}</p>
      <p id="death-quip">{coins === 0 ? 'Nothing for the human’s niece. The human sighs and looks for another coin.' : _w[0][1]}</p>
    </div>
  );
}

// Your killer stays behind the result, almost black
function deathScene(state, act) {
  var e = state.currentEnemy;
  return {
    key: 'death', layout: 'wide', cls: 'over', art: e.image, alt: '', tone: state.isBoss ? 'gold' : '',
    children: <LastWords state={state} />,
    lever: { id: 'btn-restart', label: 'Insert another coin', what: 'Start over at depth 0.', pull: function() { act('RESTART'); } },
  };
}
