// Depends on: Stage.jsx (StatusList, itemArt, ...), Terms.jsx, items.js, witnesses.js, glossary.js
// The backpack: seven cards, one per slot. Click a card to read about it below.

var SLOT_CARDS = [
  { key: 'weapon',      title: 'Weapon',   term: 'weapon' },
  { key: 'gloves',      title: 'Gloves',   term: 'gloves' },
  { key: 'weaponBuff',  title: 'Belt',     term: 'belt', none: 'Empty belt' },
  { key: 'shield',      title: 'Shield',   term: 'shield' },
  { key: 'shoes',       title: 'Shoes',    term: 'shoes' },
  { key: 'talisman',    title: 'Talisman', term: 'talisman' },
  { key: 'lightSource', title: 'Light',    term: 'light' },
];

function Backpack({ state }) {
  var player = state.player, worn = player.equipment;
  var _c = React.useState(function() { return (SLOT_CARDS.filter(function(s) { return worn[s.key]; })[0] || SLOT_CARDS[0]).key; });
  var chosen = _c[0], setChosen = _c[1];
  var card = SLOT_CARDS.filter(function(s) { return s.key === chosen; })[0], item = worn[chosen];
  var pacts = WITNESSES.filter(function(w) { return state.witnessEffects[w.id]; });
  var busy = player.buffs.spellActive || player.buffs.invisibilityActive;

  // On a phone each column of the notes scrolls by itself
  var notes = React.useRef(null);
  function check() { [].forEach.call(notes.current.children, markMore); }
  React.useLayoutEffect(function() { [].forEach.call(notes.current.children, function(c) { c.scrollTop = 0; }); }, [chosen]);
  React.useLayoutEffect(check);

  return (
    <React.Fragment>
      <div id="inventory-body" className="pack zone">
        {SLOT_CARDS.map(function(s) {
          var it = worn[s.key];
          return (
            <div key={s.key} id={'inventory-slot-' + s.key} className={'slot' + (it ? ' ' + itemTone(it) : ' empty') + (s.key === chosen ? ' chosen' : '')}>
              <div className={'frame' + (it && it.cursed ? ' curse' : '')} style={{ inset: 0 }}>
                <div className="pic"><img src={pic(it ? itemArt(it) : SLOT_IMAGES[s.key])} alt="" style={{ objectPosition: focusOf(it ? itemArt(it) : '').card }} /></div>
              </div>
              <button type="button" className="pick" aria-pressed={s.key === chosen} onClick={function() { playSound('pick'); setChosen(s.key); }}>{it ? itemTitle(it) : s.none || 'No ' + s.title.toLowerCase()}</button>
            </div>
          );
        })}
      </div>

      <div id="inventory-panel" className="frame notes zone" ref={notes} onScrollCapture={check}>
        <div id="inventory-item">
          <h3>{item ? itemTitle(item) : card.none || 'No ' + card.title.toLowerCase()}</h3>
          <p><Txt>{item ? (item.broken ? '' : itemStatLine(item) + '.') : GLOSSARY[card.term].text}</Txt></p>
          {item && <p><Txt>{itemDetails(item, player.shield)}</Txt></p>}
          {chosen === 'talisman' && item && <p>{GLOSSARY.talisman.now(state)}</p>}
        </div>
        <div>
          <h3>You</h3>
          <p id="inventory-dexterity"><Txt>{'Dexterity ' + getDexterity(player) + ' of ' + BALANCE.dexterity.base + '. You open hidden compartments ' + _pct(getCompartmentChance(player, state.witnessEffects)) + ' of the time.'}</Txt></p>
          <p><Txt>{'You deal ' + getAttackDamage(state).damage + ' {damage|damage} per attack.'}</Txt></p>
          {busy && <div style={{ marginTop: 7 }}><StatusList state={state} /></div>}
        </div>
        <div id="inventory-witnesses">
          <h3>Pacts</h3>
          {pacts.length === 0
            ? <p><Txt>None. A witness may offer you one while you explore.</Txt></p>
            : pacts.map(function(w) { return <p key={w.id}><Term id={'pact_' + w.id}>{w.name}</Term></p>; })}
        </div>
      </div>
    </React.Fragment>
  );
}

function backpackScene(state, close) {
  return {
    key: 'bag', layout: 'bag', art: 'Assets/Backpack.png', alt: 'Your backpack',
    children: <Backpack state={state} />,
    strip: <Choice id="btn-inventory-close" label="Close the backpack" onPick={close}>{clickWord(true) + ' a card to read about it. Everything here is worn, nothing is carried twice.'}</Choice>,
    lever: { id: 'lever-close', label: 'Close', what: 'Back to your camp.', pull: close },
  };
}
