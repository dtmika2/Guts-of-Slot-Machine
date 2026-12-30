// Depends on: Stage.jsx (Choice, Icon, makeChoice), Terms.jsx (Txt), items.js (getExploreOdds, _pct), exploration.js (getAmbushChance)
// The camp: where the player decides what to do next. Everything about this screen is in this file.
//
//   under the lever        CAMP_PATHS: pick one, then pull the lever to do it. On a phone between HP and mana, with their icons
//   bar below the picture  CAMP_SPELLS: cast right away with a click
//   corner of the picture  the backpack

var CAMP_ART = 'Assets/Camp.png';
var CAMP_QUIET = 'The dungeon stretches before you, damp and indifferent.';

// about: what the lever will do while this one is picked
var CAMP_PATHS = [
  { action: 'EXPLORE', id: 'btn-explore', icon: 'torch', label: 'Explore', about: function(s) { var o = getExploreOdds(s); return _pct(o.loot) + ' {chest|chest}, ' + _pct(o.combat) + ' {feral|feral threat}.'; } },
  { action: 'REST', id: 'btn-rest', icon: 'tent', label: 'Rest', about: function(s) { return '+' + _pct(BALANCE.restHeal) + ' HP, 0–3 mana. ' + _pct(getAmbushChance(s)) + ' {ambush|ambush} risk.'; } },
  { action: 'OPEN_DOOR', id: 'btn-open-door', icon: 'door', label: 'Open the door', about: function(s) { return 'A {doorman|doorman} guards the way to depth ' + (s.depth + 1) + '.'; } },
];
var CAMP_FIRST_PICK = 'btn-explore';

var CAMP_SPELLS = [
  { action: 'CAST_SPELL', icon: 'spark', label: 'Smite',
    ready: function(s) { return s.player.buffs.spellActive; }, cost: function() { return 1; },
    about: function(s) { return 'next attack deals ' + _pct(getSpellMult(s)) + ' damage'; } },
  { action: 'USE_INVISIBILITY', icon: 'hood', label: 'Invisibility',
    ready: function(s) { return s.player.buffs.invisibilityActive; }, cost: function(s) { return s.witnessEffects.bigHeadedBoy ? 1 : 3; },
    about: function() { return 'a free first round in your next fight'; } },
];

function CampSpells({ state, act }) {
  return (
    <div id="camp-spells" className="spells">
      {CAMP_SPELLS.map(function(s) {
        var ready = s.ready(state), cost = s.cost(state);
        return (
          <Choice card key={s.action} id={'btn-' + s.action.toLowerCase().replace(/_/g, '-')} icon={s.icon} label={s.label} lit={ready}
            disabled={ready || cost > state.player.mana} onPick={function() { act(s.action); }}>
            <Txt>{ready ? (screenFit.phone ? 'Ready. {concentration|Lost} if you rest or find a chest.' : 'Ready. {concentration|Lost if you rest or find a chest}.') : cost + ' mana: ' + s.about(state) + '.'}</Txt>
          </Choice>
        );
      })}
    </div>
  );
}

// What just happened, in one or two lines. After a fight only its last line, because the fight had its own log.
function campNews(log) {
  var fought = log.some(function(e) { return e.type === 'round_divider'; });
  var lines = fought ? log.slice(-1) : log;
  return lines.map(function(e) { return e.text; }).join(' ') || CAMP_QUIET;
}

// wait: set while the player falls asleep (see suspense in App.jsx)
function campScene(state, act, openBackpack, picks, suspense, wait) {
  function rest() { playSound('rest'); suspense('rest', function() { act('REST'); }); }
  var choice = makeChoice(picks, 'camp', CAMP_FIRST_PICK, CAMP_PATHS.map(function(p) {
    return { id: p.id, label: p.label, icon: p.icon, what: p.about(state), pull: p.action === 'REST' ? rest : function() { act(p.action); } };
  }));
  return {
    key: 'camp', layout: 'wide', cls: wait ? 'camp asleep' : 'camp',
    art: CAMP_ART, alt: 'Your camp, with a tent and a fire',
    cap: <Txt>{campNews(state.combatLog)}</Txt>,
    strip: <CampSpells state={state} act={act} />,
    children: <button type="button" id="btn-backpack" className="frame corner zone" onClick={openBackpack}><Icon name="bag" />Backpack</button>,
    lever: wait ? Object.assign({}, choice.lever, { pull: wait.end }) : choice.lever,
  };
}
