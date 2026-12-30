// Depends on: Stage.jsx (Choice), Terms.jsx (Txt), PictureEffects.jsx, items.js, state.js (getFountainHealPct), glossary.js (fountainDrain)
// Everything between the camp and a fight: corridors, the door, fountains and witnesses.
// All of it keeps the original black and white.

// step: null, 'step' while the picture rushes past, 'glitch' while it flickers
function corridorScene(state, step, walk, stepDone) {
  var at = Math.min(state.exploreStep, state.exploreScenes.length - 1);
  var here = state.exploreCorridorImages[at];
  var status = <StatusList state={state} />;
  var buffed = state.player.buffs.spellActive || state.player.buffs.invisibilityActive;
  return {
    key: 'corridor' + at + (step === 'glitch' ? 'g' : ''), layout: 'wide', cls: 'walk' + (step === 'step' ? ' stepping' : ''),
    art: here, alt: 'A corridor', map: true, onPicture: walk,
    plate: buffed ? status : null,
    cap: <Txt>{state.exploreScenes[at].text}</Txt>,
    effect: step === 'glitch' ? { kind: 'glitch', from: here, onDone: stepDone, sound: 'glitch' } : null,
    strip: <Choice id="btn-keep-exploring" label="Keep walking" onPick={walk}>There may be a chest around the corner. Or something with teeth.</Choice>,
    lever: { id: 'lever-walk', label: 'Keep walking', what: 'Or just ' + clickWord() + ' the picture.', pull: walk },
  };
}

// The corridor turns into whatever was waiting at its end
function arrivalScene(state, act) {
  var outcome = state.exploreOutcome, loot = outcome.type === 'loot';
  var last = state.exploreCorridorImages[state.exploreSteps - 1];
  return {
    key: 'arrival', layout: 'wide', art: last, alt: 'A corridor', map: true,
    cap: <Txt>{state.exploreRevealText}</Txt>,
    effect: { kind: loot ? 'chest' : 'feral', from: last, to: loot ? state.exploreOutcome.chestImage || CHEST_ART : outcome.enemy.image, onDone: function() { act('EXPLORE_COMMIT'); }, sound: loot ? 'chest' : 'feral' },
    strip: <p>Something is around the corner.</p>,
    lever: { label: 'Wait', what: '', pull: null },
  };
}

function doorScene(state, enter) {
  return {
    key: 'door', layout: 'wide', art: state.doorImage, alt: 'An open door',
    effect: CALM ? null : { kind: 'door', from: state.doorImage, to: state.pendingBossEnemy.image, tone: 'gold', onDone: enter, sound: 'doorman' },
    cap: <Txt>The door swings open. Every door has a doorman.</Txt>,
    strip: <p><Txt>{'He is a clerk, not a hunter. Weaker than a feral threat, but he has conditions.'}</Txt></p>,
    lever: { id: 'decision-opt-enter', label: 'Enter', what: 'He is expecting you.', pull: enter },
  };
}

// wait: set while you drink (see suspense in App.jsx)
function fountainScene(state, act, picks, suspense, wait) {
  var heal = Math.max(1, Math.floor(state.player.maxHp * getFountainHealPct(state.depth)));
  var champion = state.witnessEffects.terribleBodybuilder;
  var drain = oddsAgainst(state.player, BALANCE.fountainDrainChance);
  var choice = makeChoice(picks, 'fountain', 'btn-drink', [
    { id: 'btn-drink', label: 'Drink', icon: 'drop', what: _pct(1 - drain) + ': +' + heal + ' HP.', pull: function() { suspense('drink', function() { act('FOUNTAIN_DRINK'); }); },
      about: _pct(1 - drain) + ': +' + heal + ' HP. ' + _pct(drain) + ': −' + fountainDrain(state) + ' mana.' + (champion ? ' Next rest: +10% ambush risk.' : '') },
    { id: 'btn-walk-away', label: 'Walk away', icon: 'leave', pull: function() { act('FOUNTAIN_SKIP'); },
      what: champion ? '+2 shield.' : 'Nothing gained, nothing risked.',
      about: champion ? 'Like a champion. +2 shield.' : 'Nothing gained, nothing risked. The dungeon respects restraint. Briefly.' },
  ]);
  return {
    key: 'fountain', layout: 'wide', art: state.fountainImage, alt: 'A fountain',
    plate: (
      <React.Fragment>
        <h2>A fountain</h2>
        <p><Txt>{'Heals ' + _pct(getFountainHealPct(state.depth)) + ' of your max HP, which is ' + heal + ' HP.'}</Txt></p>
        <p><Txt>{_pct(oddsAgainst(state.player, BALANCE.fountainDrainChance)) + ' chance that it takes ' + fountainDrain(state) + ' mana instead.'}</Txt></p>
        {champion && <p><Txt>{'After drinking, your next rest has +10% ambush risk.'}</Txt></p>}
      </React.Fragment>
    ),
    cap: wait ? 'You drink. It is cold, and it takes a while to decide.' : 'It might be safe. Most things down here aren’t.',
    effect: wait ? { kind: 'drink', from: state.fountainImage, onDone: wait.end, sound: 'water' } : null,
    cls: wait ? 'waiting' : '', onPicture: wait && wait.end,
    strip: wait ? <p>Red would be good. Blue would not.</p> : choice.bar,
    lever: wait ? { id: 'lever-skip', label: 'Swallow', what: 'Get it over with.', pull: wait.end } : choice.lever,
  };
}

// arrived: false while the corridor turns into the witness
function witnessScene(state, arrived, setArrived, act, picks) {
  var w = state.pendingWitness;
  var from = state.exploreCorridorImages[state.exploreStep - 1];
  if (!arrived) {
    return {
      key: 'witness-arrival', layout: 'wide', art: from, alt: 'A corridor', map: true,
      cap: 'Someone is already here.',
      effect: { kind: 'witness', from: from, to: w.image, onDone: setArrived, sound: 'witness' },
      strip: <p>You are not alone.</p>,
      lever: { label: 'Wait', what: '', pull: null },
    };
  }
  var hasPact = state.witnessesEncountered.indexOf(w.id) !== -1 && state.witnessEffects[w.id];
  function answer(accepted) { return function() { act('WITNESS_RESPOND', { accepted: accepted }); }; }
  var choice = hasPact
    ? makeChoice(picks, 'pact', 'btn-pact-keep', [
      { id: 'btn-pact-keep', label: 'Keep the pact', icon: 'pen', what: 'Both effects stay.', about: 'Both effects stay.', pull: answer(false) },
      { id: 'btn-pact-end', label: 'Call it off', icon: 'cross', what: 'Both effects end.', about: 'Both effects end.', pull: answer(true) },
    ])
    : makeChoice(picks, 'witness', 'btn-decline', [
      { id: 'btn-accept', label: 'Accept', icon: 'pen', what: 'Lasts until you call it off.', about: 'Both effects last until you meet again and call it off.', pull: answer(true) },
      { id: 'btn-decline', label: 'Decline', icon: 'leave', what: 'Nothing changes.', about: 'Walk away. Nothing changes.', pull: answer(false) },
    ]);
  var deal = <React.Fragment><p><Txt>{w.good}</Txt></p><p><Txt>{'But: ' + w.bad.charAt(0).toLowerCase() + w.bad.slice(1)}</Txt></p></React.Fragment>;
  return {
    key: 'witness', layout: 'wide', cls: 'witness', art: w.image, alt: w.name,
    // On a phone the pact stands right above the two cards, so that the face stays free
    plate: !screenFit.phone && (
      <React.Fragment>
        <h2>{w.name}</h2>
        <p><Txt>{hasPact ? 'You have a pact with this witness:' : 'A witness of the dungeon’s truths offers you a pact:'}</Txt></p>
        {deal}
      </React.Fragment>
    ),
    cap: screenFit.phone ? <React.Fragment><h2>{w.name}</h2><p><Txt>{hasPact ? 'You have a pact with this witness:' : 'This witness offers you a pact:'}</Txt></p>{deal}</React.Fragment>
      : hasPact ? '“You again. Regrets?”' : '“I have seen what is down there. I can help you. Mostly.”',
    strip: choice.bar,
    lever: choice.lever,
  };
}
