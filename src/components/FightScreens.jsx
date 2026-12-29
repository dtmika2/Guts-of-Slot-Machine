// Depends on: Stage.jsx, Terms.jsx, combat.js (getAttackDamage, getEnemyDamage), bossFight.js (demonSignBonus), items.js
// Fights: the enemy first fills the whole picture, then shrinks into a card with everything you need to know.
// The lever starts on fighting. A doorman's offer is the card on the right and a second button below the lever.

// ─── What each doorman says and offers ──────────────────────────────────────
// who, meet: his introduction. offer(state): null once he has nothing (more) to offer, otherwise
//   head       the line above the card: what this option replaces
//   key        action sent to the reducer; disabled: true if the player can't afford it
//   icon, label, about: one line per outcome, saying what happens, when, and to whom. what: the short version for under the lever
//   fight      { key, label, what }: the other option, if it is something else than a plain attack
// progress(state): a fact with dots, [term, label, count, of, bad]

var DOORMEN = {
  metalhead: {
    who: 'He died in the middle of a solo and has not stopped playing since.',
    offer: function(s) {
      if (s.bossState.soloResolved) return null;
      var good = oddsFor(s.player, BALANCE.metalhead.playSuccess);
      return { key: 'BOSS_METALHEAD_PLAY', icon: 'note', head: 'Before the fight, one song:', label: 'Let him play', what: _pct(good) + ': all your mana back. ' + _pct(1 - good) + ': he {fear|frightens} you.',
        about: [_pct(good) + ': you get all your mana back.', _pct(1 - good) + ': he {fear|frightens} you. You deal ' + _pct(1 - enemyDebuffStrength('fear', s.depth)) + ' less damage in this fight.', 'Then you fight him either way.'],
        fight: { key: 'BOSS_METALHEAD_REFUSE', label: 'Shut him up', what: 'No song, no risk. The fight starts and you strike first.' } };
    },
  },
  demon: {
    who: 'He files every death in this crypt. Yours is already stamped.',
    offer: function(s) {
      if (s.bossState.mustFight) return null;
      return { key: 'BOSS_DEMON_SIGN', icon: 'pen', head: 'Instead of attacking:', label: 'Sign a paper', what: 'Nobody attacks. His hits get ' + demonSignBonus(s.currentEnemy) + ' stronger.',
        about: ['Nobody attacks this round, but his hits get ' + demonSignBonus(s.currentEnemy) + ' stronger for good.', 'After 3 papers: ' + _pct(oddsFor(s.player, BALANCE.demon.passChance)) + ' he lets you pass. Otherwise you must fight.'],
        fight: { key: 'ATTACK', what: 'Ends the papers.' } };
    },
    progress: function(s) { return s.bossState.mustFight ? null : ['papers', 'Signed', s.bossState.papersSigned || 0, 3]; },
  },
  imp: {
    who: 'He runs the only honest casino down here. That is what he tells everyone.',
    offer: function(s) {
      var win = oddsFor(s.player, BALANCE.imp.winChance);
      return { key: 'BOSS_IMP_FLIP', icon: 'skull', head: 'Instead of a normal attack:', label: 'Flip the coin', what: _pct(win) + ': you deal {doubleDamage|double damage}. ' + _pct(1 - win) + ': he does.',
        about: ['Win, ' + _pct(win) + ': you deal {doubleDamage|double}, he does not attack.', 'Lose, ' + _pct(1 - win) + ': you hit as usual, he deals double.', '3 wins in a row: you may pass. 3 losses: he heals fully.'],
        fight: { key: 'ATTACK', what: s.bossState.streak ? 'Ends the streak.' : '' } };
    },
    progress: function(s) {
      var n = s.bossState.streak || 0;
      return n < 0 ? ['streak', 'Losses', -n, 3, true] : ['streak', 'Wins', n, 3];
    },
  },
  moose: {
    who: 'It has been crying for longer than this crypt has had walls. Nobody asks why.',
    offer: function(s) {
      if (s.bossState.mooseCollapsed) return null;
      return { key: 'BOSS_MOOSE_LIMB', icon: 'bone', head: 'Instead of hitting its body:', label: 'Break a limb', what: _pct(1 - oddsAgainst(s.player, BALANCE.moose.limbDodge)) + ': its hits get weaker. Its HP stays the same.',
        about: [_pct(1 - oddsAgainst(s.player, BALANCE.moose.limbDodge)) + ': its hits get a quarter weaker for good. Then it attacks.', 'All 4 broken: it never attacks again. Its HP stays the same.'],
        fight: { key: 'ATTACK', what: '' } };
    },
    progress: function(s) { return ['limbs', 'Limbs', s.bossState.limbsRemaining, 4]; },
  },
  thing: {
    who: 'Nobody who has seen all of it describes it the same way.',
    offer: function(s) {
      return { key: 'BOSS_THING_LOOK', icon: 'eye', head: 'Instead of attacking:', label: 'Look at it', what: 'Nobody attacks. Its hits drop back to ' + s.currentEnemy.damage + '.',
        about: ['Nobody attacks this round.', 'Its hits drop back to ' + s.currentEnemy.damage + ' damage and do not grow for ' + BALANCE.thing.freezeRounds + ' rounds.'].concat(s.bossState.hpRevealed ? [] : 'After 3 looks you can see its HP.'),
        fight: { key: 'ATTACK', what: '' } };
    },
    progress: function(s) { return s.bossState.hpRevealed ? null : ['looks', 'Looks', s.bossState.lookCount || 0, 3]; },
  },
  toll: {
    who: 'His booth is older than the road it blocks.',
    offer: function(s) {
      var cost = s.bossState.price, broke = s.player.mana < cost, range = tollRange(s.player);
      var more = BALANCE.toll.payments - (s.bossState.paid || 0) - 1, left = s.player.mana - cost;
      return { key: 'BOSS_TOLL_PAY', icon: 'drop', head: 'Instead of attacking:', label: 'Pay ' + cost + ' mana', disabled: broke,
        what: more ? 'Nobody attacks. ' + left + ' mana left for ' + more + ' more.' : 'The last payment. He lets you pass.',
        about: broke ? ['He wants ' + cost + ' mana, and you have ' + s.player.mana + '. You have to fight.']
          : more ? ['Nobody attacks this round. He lets you pass after ' + more + ' more.', 'The next price is a surprise: ' + range[0] + ' to ' + range[1] + ' mana. If you cannot pay it, you must fight.']
          : ['This is the last payment. He lets you pass.'],
        fight: { key: 'ATTACK', what: '' } };
    },
    progress: function(s) { return ['toll', 'Paid', s.bossState.paid || 0, BALANCE.toll.payments]; },
  },
  repossessor: {
    who: 'He collects what is owed. You owe, apparently.',
    offer: function(s) {
      var item = s.player.equipment[s.bossState.demandedSlot];
      if (!item) return null; // nothing left to take, so it is a plain fight
      return { key: 'BOSS_REPO_HAND_OVER', icon: 'paper', head: 'Instead of fighting:', label: 'Hand it over', what: 'You lose your ' + wornTerm(item) + '. He lets you pass.',
        about: ['He wants your ' + wornTerm(item) + '.', 'You lose it for good, the fight ends, and he lets you pass.'],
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
    var ramp = e.id === 'thing' ? (b.rampFrozenRounds > 0 ? ', calm for ' + b.rampFrozenRounds + (b.rampFrozenRounds === 1 ? ' round' : ' rounds') : ', ' + e.ramp + ' more every round') : '';
    lines.push('Hits for ' + getEnemyDamage(state) + ' {damage|damage}' + ramp);
    if (harm[e.debuffOnHit] && state.playerDebuffs.indexOf(e.debuffOnHit) === -1) lines.push(his + ' hits can ' + harm[e.debuffOnHit] + playerDebuffText(e.debuffOnHit, state.depth));
    if (e.manaDrain > 0) lines.push(his + ' hits also take ' + e.manaDrain + ' mana');
    if (e.gearWear > 0) lines.push(his + ' hits wear one of your items down by ' + e.gearWear);
    if (e.masochismStrength) lines.push('{masochism|Masochist}: up to ' + _pct(e.masochismStrength - 1) + ' more damage as it gets hurt');
  }
  // Once it has landed, the same fact stays, as something that is happening
  state.playerDebuffs.forEach(function(d) { lines.push('You are ' + suffer[d] + playerDebuffText(d, state.depth)); });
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
    plate: <React.Fragment><h2>{e.name}</h2><p>{doorman ? DOORMEN[e.id].who : e.description}</p></React.Fragment>,
    cap: <Txt>{opening ? opening.text : ''}</Txt>,
    strip: (
      <p><Txt>{doorman
        ? 'A doorman. ' + (he ? 'He' : 'It') + ' guards the way to depth ' + (state.depth + 1) + '. There is a way past that keeps your gear intact. Every attack wears it down. ' + first
        : state.isAmbush ? 'An ambush! This feral threat found you asleep and strikes first.'
        : 'A feral threat. It has no conditions. ' + first}</Txt></p>
    ),
    lever: doorman ? { id: 'btn-meet', label: 'Step closer', what: he ? 'Hear his conditions.' : 'See what it takes.', pull: start }
      : { id: 'btn-meet', label: state.isAmbush ? 'Wake up' : 'Fight', what: 'It attacks in a moment.', pull: start },
  };
}

// ─── The fight ──────────────────────────────────────────────────────────────

function wearsGear(player) {
  return Object.keys(player.equipment).some(function(k) { return k !== 'shield' && player.equipment[k]; });
}

function fightScene(state, act, picks) {
  var e = state.currentEnemy, door = state.isBoss && DOORMEN[e.id];
  var offer = door && door.offer(state), dots = door && door.progress && door.progress(state);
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
  // The pick stays for the whole fight, so flipping the coin three times is three pulls
  var choice = offer && makeChoice(picks, 'fight', fight.id, [fight, Object.assign({}, offer, { id: idOf(offer.key), pull: function() { act(offer.key); } })]);

  return {
    key: 'fight', layout: 'fight', art: e.image, tone: door ? 'gold' : '', name: e.name,
    log: <LogView entries={state.combatLog} />,
    right: (
      <React.Fragment>
        <EnemyFacts state={state} enemy={e}>
          {enemyFactLines(state).map(function(l, i) { return <p key={i}><Txt>{l}</Txt></p>; })}
          {dots && <p><Term id={dots[0]}>{dots[1]}</Term> &nbsp;<Moons n={dots[2]} of={dots[3]} bad={dots[4]} /></p>}
          {!door && e.description && <p style={{ color: 'var(--dim)', marginTop: 16 }}>{e.description}</p>}
        </EnemyFacts>
        {offer && (
          <div>
            <p style={{ marginBottom: 6 }}>{offer.head}</p>
            {choice.card(idOf(offer.key), true)}
          </div>
        )}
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
    log: <LogView entries={state.combatLog} />,
    right: (
      <EnemyFacts state={state} enemy={peace ? e : Object.assign({}, e, { hp: 0 })} title={peace ? 'He steps aside' : 'Defeated'}>
        <p id="combat-win-coins"><Txt>{'+' + state.lastCoinsEarned + ' coins'}</Txt></p>
        {door && <p id="combat-win-depth"><Txt>{'You reach depth ' + state.depth + '. Your max HP is now ' + state.player.maxHp + '.'}</Txt></p>}
        {!door && state.combatSource === 'explore' && <p><Txt>{'Your next exploration finds a {chest|chest} ' + _pct(getExploreOdds(state).loot) + ' of the time.'}</Txt></p>}
      </EnemyFacts>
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
