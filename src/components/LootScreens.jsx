// Depends on: Stage.jsx (makeChoice), Terms.jsx, PictureEffects.jsx (focusOf, useReel), items.js (wording helpers, getCompartmentChance)
// Finding things: the chest and its hidden compartment, what was inside, and whether to wear it.
// Items are gold, cursed luck is purple, and a find stays black and white if you wear a better version.

var CHEST_ART = 'Assets/Chests/Chest.png';

// How each kind of item is put on and left behind. If you already wear one, the last two say which is which
var ITEM_VERBS = {
  weapon:      ['Take the weapon', 'Leave the weapon', 'Take the new weapon', 'Keep the old weapon'],
  gloves:      ['Wear the gloves', 'Leave the gloves', 'Wear the new gloves', 'Keep the old gloves'],
  shield:      ['Take the shield', 'Leave the shield', 'Take the new shield', 'Keep the old shield'],
  talisman:    ['Wear the talisman', 'Leave the talisman', 'Wear the new talisman', 'Keep the old talisman'],
  shoes:       ['Wear the shoes', 'Leave the shoes', 'Wear the new shoes', 'Keep the old shoes'],
  weaponBuff:  ['Tie it to your belt', 'Leave it here', 'Tie on the new one', 'Keep the old one'],
  lightSource: ['Carry the light', 'Leave the light', 'Take the new light', 'Keep the old light'],
};

// Picture shown while the card spins, or null. Only real surprises spin.
function useLootReel(state) {
  var key = null;
  if (state.phase === 'loot' && state.lootStep === 'chest') key = 'chest';
  if (state.phase === 'loot' && state.lootStep === 'reveal' && state.lootedItems.length === 2) key = 'bonus';
  return useReel(key);
}

// wait: set while the hidden compartment decides (see suspense in App.jsx)
function chestScene(state, act, reel, picks, suspense, wait) {
  var item = state.lootItem, worn = state.player.equipment[item.slot];
  var chance = getCompartmentChance(state.player, state.witnessEffects);
  var choice = makeChoice(picks, 'chest', 'btn-chest-leave', [
    { id: 'btn-chest-leave', label: 'Take it and go', icon: 'bag', what: 'Keep the item and the coins.',
      about: 'Keep the item and the coins. The {compartment|hidden compartment} stays shut.', pull: function() { act('CHEST_LEAVE'); } },
    { id: 'btn-chest-open', label: 'Open it', title: 'Open the hidden compartment', icon: 'lock', what: _pct(chance) + ': a second item. Otherwise {compartment|you lose this one} and at least half the coins.',
      about: _pct(chance) + ': a second item. ' + _pct(1 - chance) + ': {compartment|a trap}. You lose this one and at least half the coins.', pull: function() { suspense('compartment', function() { act('CHEST_OPEN_COMPARTMENT'); }); } },
  ], !!reel);
  return {
    key: 'chest', layout: 'wide', cls: wait ? 'chest waiting trembling' : 'chest', art: state.currentChestImage || CHEST_ART, alt: 'A chest',
    inside: (
      <React.Fragment>
        <ItemFrame item={item} art={reel} found={state.player} className="inside zone" />
        <div id="found-coins" className="frame found-coins zone"><CoinPile coins={state.chestCoins} /></div>
      </React.Fragment>
    ),
    plate: (
      <React.Fragment>
        <h2>A chest</h2>
        <p><Txt>{state.chestCoins + ' coins' + (reel ? ', and something else...' : ', and this:')}</Txt></p>
        {!reel && (
          <div id="chest-item-info" ref={function(box) { if (screenFit.phone) markMore(box); }} onScroll={function(e) { if (screenFit.phone) markMore(e.currentTarget); }}>
            <p><strong className="find">{itemTitle(item)}</strong><br /><Txt>{itemStatLine(item) + itemCompareLine(item, worn, state.player.shield) + '.'}</Txt></p>
            <p><Txt>{itemDetails(item, undefined, screenFit.phone)}</Txt></p>
            <p style={{ color: 'var(--dim)' }}><Txt>{worn ? 'You have: ' + wornTerm(worn) + '.' : 'You have nothing like it.'}</Txt></p>
          </div>
        )}
      </React.Fragment>
    ),
    cap: wait ? 'Click. Click. Something in there gives way.' : <Txt>There is a hidden compartment. Most secrets are traps. Some, however, are not.</Txt>,
    onPicture: wait && wait.end,
    strip: wait ? <p>You hold your breath.</p> : choice.bar,
    lever: wait ? { id: 'lever-skip', label: 'Force it', what: 'Now or never.', pull: wait.end } : choice.lever,
  };
}

// One found item on the big card, next to what the player wears now. leave: null if there is nothing to decide.
function itemScene(state, picks, item, wear, leave) {
  var worn = state.player.equipment[item.slot], shield = state.player.shield;
  var weaker = itemIsWeaker(item, worn, shield), verbs = ITEM_VERBS[item.slot];
  var many = item.slot === 'shoes' || item.slot === 'gloves', clothes = many || item.slot === 'talisman';
  var curse = item.cursed ? 'Every chance roll gets ' + _pct(BALANCE.curse.oddsPerItem) + ' worse. ' : '';
  var choice = leave && makeChoice(picks, 'item' + state.lootStep + state.lootedItems.length + item.name, weaker ? 'btn-discard' : 'btn-equip', [
    { id: 'btn-equip', label: (clothes ? 'Wear ' : 'Take ') + (worn ? 'the new' : many ? 'them' : 'it'), title: worn ? verbs[2] : verbs[0], pull: wear,
      about: worn ? 'You throw away the old ' + (many ? 'ones.' : 'one.') : curse,
      what: curse || 'You throw away your ' + wornTerm(worn) + '.' },
    { id: 'btn-discard', label: worn ? 'Keep the old' : 'Leave ' + (many ? 'them' : 'it'), title: worn ? verbs[3] : verbs[1], pull: leave,
      about: worn ? (many ? 'The new ones stay here.' : 'The new one stays here.') : 'Keep your luck as it is.',
      what: worn ? 'Keep your ' + wornTerm(worn) + '.' : 'Keep your luck as it is.' },
  ]);
  return {
    key: 'item' + item.name, layout: 'loot', art: itemArt(item), name: itemTitle(item),
    tone: findTone(item, state.player),
    log: <LogView entries={[{ type: 'system', text: item.cursed ? 'It is warm, and it hums when you look away.' : weaker ? 'Not bad. But you have seen better.' : worn ? 'This could be worth the space.' : 'It fits. That is the worrying part.' }].concat(state.lootStep === 'equip' ? state.combatLog : [])} />,
    under: <React.Fragment><strong><Txt>{itemStatLine(item) + itemCompareLine(item, worn, shield)}</Txt></strong><Txt>{itemDetails(item, undefined, true)}</Txt></React.Fragment>,
    right: (
      <React.Fragment>
        {worn && <ItemFrame item={worn} className="worn" />}
        {worn && <p><Txt>{'{worn_' + worn.slot + '|You have}: ' + (worn.broken ? '' : _lower(itemStatLine(worn)) + '. ') + itemDetails(worn, shield, true)}</Txt></p>}
        {choice && choice.card('btn-equip')}
        {choice && choice.card('btn-discard')}
      </React.Fragment>
    ),
    lever: choice ? choice.lever : { id: 'btn-equip', label: verbs[0], what: 'You wear nothing like it yet.', pull: wear },
  };
}
function _lower(s) { return s.replace(/^(\{\w+\|)?(Your|When|Absorbs|Poison|Dark|Fear|Masochism)/, function(m, mark, word) { return (mark || '') + word.toLowerCase(); }); }

function lootScene(state, act, reel, picks, suspense, wait) {
  if (state.lootStep === 'chest') return chestScene(state, act, reel, picks, suspense, wait);

  if (state.lootStep === 'equip') {
    return itemScene(state, picks, state.lootItem, function() { act('EQUIP_ITEM'); }, function() { act('DISCARD_ITEM'); });
  }

  // lootStep 'reveal': the trap, one item, or two
  var items = state.lootedItems;
  function goOn() { act('CHEST_REVEAL_CONTINUE'); }

  if (items.length === 0) {
    var left = state.chestCoins, had = state.lastCoinsEarned;
    return {
      key: 'trap', layout: 'loot', cls: 'dim', art: itemArt(state.lootItem), tone: itemTone(state.lootItem), name: 'Dust',
      log: <LogView entries={[{ type: 'compartment', text: 'The trap springs. Greed claimed it.' }]} />,
      under: <strong>{'This is all that is left of your ' + itemTitle(state.lootItem)}</strong>,
      right: <p><Txt>{'The compartment was empty. It usually is. The trap also destroyed ' + (left ? had - left + ' of the ' + had : 'all ' + had) + ' coins.'}</Txt></p>,
      lever: { id: 'btn-claim-loot', label: 'Move on', what: left ? 'You keep the ' + left + (left === 1 ? ' coin that is' : ' coins that are') + ' left.' : 'You leave with nothing.', pull: goOn },
    };
  }

  if (items.length === 1) {
    // An item for an empty slot goes straight on. Anything else is a decision, so both steps are answered at once.
    var asks = items[0].cursed || state.player.equipment[items[0].slot];
    return itemScene(state, picks, items[0],
      function() { goOn(); if (asks) act('EQUIP_ITEM'); },
      asks ? function() { goOn(); act('DISCARD_ITEM'); } : null);
  }

  var bonus = items[1], first = items[0], player = state.player;
  var decide = bonus.slot === first.slot || items.some(function(i) { return i.cursed || player.equipment[i.slot]; });
  return {
    key: 'bonus' + (reel ? '' : bonus.name), layout: 'loot', art: reel || itemArt(bonus), alt: 'A second item', tone: reel ? 'gold' : findTone(bonus, player), name: reel ? '' : itemTitle(bonus),
    log: <LogView entries={[{ type: 'compartment', text: 'The compartment springs open. Something glints in the dark.' }]} />,
    under: !reel && <React.Fragment><strong><Txt>{itemStatLine(bonus) + itemCompareLine(bonus, player.equipment[bonus.slot], player.shield)}</Txt></strong><Txt>{itemDetails(bonus, undefined, true)}</Txt></React.Fragment>,
    right: (
      <React.Fragment>
        <ItemFrame item={first} found={player} className="worn" />
        <p><Txt>{'You keep this too: ' + _lower(itemStatLine(first)) + '. ' + itemDetails(first)}</Txt></p>
      </React.Fragment>
    ),
    lever: { id: 'btn-claim-loot', label: 'Take both', what: decide ? 'Then choose what to wear.' : 'You wear them right away.', pull: reel ? null : goOn },
  };
}
