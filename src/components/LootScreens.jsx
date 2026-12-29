// Depends on: Stage.jsx (makeChoice), Terms.jsx, PictureEffects.jsx (focusOf, useReel), items.js (wording helpers, getCompartmentChance)
// Finding things: the chest and its hidden compartment, what was inside, and whether to wear it.
// Items are gold, cursed luck is purple, and a find stays black and white if you wear a better version.

var CHEST_ART = 'Assets/Chests/Chest.png';

// How each kind of item is put on, and what it is called when you leave it
var ITEM_VERBS = {
  weapon:      ['Take the weapon', 'Leave the weapon'],
  gloves:      ['Wear the gloves', 'Leave the gloves'],
  shield:      ['Take the shield', 'Leave the shield'],
  talisman:    ['Wear the talisman', 'Leave the talisman'],
  shoes:       ['Wear the shoes', 'Leave the shoes'],
  weaponBuff:  ['Tie it to your belt', 'Leave it here'],
  lightSource: ['Carry the light', 'Leave the light'],
};

// Picture shown while the card spins, or null. Only real surprises spin.
function useLootReel(state) {
  var key = null;
  if (state.phase === 'loot' && state.lootStep === 'chest') key = 'chest' + state.coins;
  if (state.phase === 'loot' && state.lootStep === 'reveal' && state.lootedItems.length === 2) key = 'bonus' + state.coins;
  return useReel(key);
}

function chestScene(state, act, reel, picks) {
  var item = state.lootItem, worn = state.player.equipment[item.slot];
  var chance = getCompartmentChance(state.player, state.witnessEffects);
  var choice = makeChoice(picks, 'chest', 'btn-chest-leave', [
    { id: 'btn-chest-leave', label: 'Take it and go', icon: 'bag', what: 'Keep what you found.',
      about: 'Keep what you found. The {compartment|hidden compartment} stays shut.', pull: function() { act('CHEST_LEAVE'); } },
    { id: 'btn-chest-open', label: 'Open it', title: 'Open the hidden compartment', icon: 'lock', what: _pct(chance) + ': a second item. Otherwise {compartment|you lose this one}.',
      about: _pct(chance) + ': a second item. ' + _pct(1 - chance) + ': {compartment|a trap}, and you lose this one.', pull: function() { act('CHEST_OPEN_COMPARTMENT'); } },
  ], !!reel);
  return {
    key: 'chest', layout: 'wide', art: state.currentChestImage || CHEST_ART, alt: 'A chest',
    inside: <ItemFrame item={item} art={reel} className="inside zone" />,
    plate: (
      <React.Fragment>
        <h2>A chest</h2>
        <p><Txt>{state.lastCoinsEarned + ' coins' + (reel ? ', and something else...' : ', and this:')}</Txt></p>
        {!reel && (
          <div id="chest-item-info">
            <p><strong className="find">{itemTitle(item)}</strong><br /><Txt>{itemStatLine(item) + itemCompareLine(item, worn, state.player.shield) + '.'}</Txt></p>
            <p><Txt>{itemDetails(item)}</Txt></p>
            <p style={{ color: 'var(--dim)' }}>{worn ? 'You have: ' + itemTitle(worn) + '.' : 'You have nothing like it.'}</p>
          </div>
        )}
      </React.Fragment>
    ),
    cap: <Txt>There is a hidden compartment. Most secrets are traps. Some, however, are not.</Txt>,
    strip: choice.bar,
    lever: choice.lever,
  };
}

// One found item on the big card, next to what the player wears now. leave: null if there is nothing to decide.
function itemScene(state, picks, item, wear, leave) {
  var worn = state.player.equipment[item.slot], shield = state.player.shield;
  var weaker = itemIsWeaker(item, worn, shield), verbs = ITEM_VERBS[item.slot];
  var many = item.slot === 'shoes' || item.slot === 'gloves', clothes = many || item.slot === 'talisman';
  var curse = item.cursed ? 'Every chance roll gets ' + _pct(BALANCE.curse.oddsPerItem) + ' worse. ' : '';
  var choice = leave && makeChoice(picks, 'item' + state.lootStep + state.lootedItems.length + item.name, weaker ? 'btn-discard' : 'btn-equip', [
    { id: 'btn-equip', label: (clothes ? 'Wear ' : 'Take ') + (many ? 'them' : 'it'), title: verbs[0], pull: wear,
      about: worn ? 'You throw away the one above.' : curse,
      what: curse || 'You throw away your ' + itemTitle(worn) + '.' },
    { id: 'btn-discard', label: 'Leave ' + (many ? 'them' : 'it'), title: verbs[1], pull: leave,
      about: worn ? 'You keep the one above.' : 'Keep your luck as it is.',
      what: worn ? 'Keep your ' + itemTitle(worn) + '.' : 'Keep your luck as it is.' },
  ]);
  return {
    key: 'item' + item.name, layout: 'loot', art: itemArt(item), name: itemTitle(item),
    tone: item.cursed ? 'purple' : weaker ? '' : 'gold',
    log: <LogView entries={[{ type: 'system', text: item.cursed ? 'It is warm, and it hums when you look away.' : weaker ? 'Not bad. But you have seen better.' : worn ? 'This could be worth the space.' : 'It fits. That is the worrying part.' }].concat(state.lootStep === 'equip' ? state.combatLog : [])} />,
    under: <React.Fragment><strong><Txt>{itemStatLine(item) + itemCompareLine(item, worn, shield)}</Txt></strong><Txt>{itemDetails(item, undefined, true)}</Txt></React.Fragment>,
    right: (
      <React.Fragment>
        {worn && <ItemFrame item={worn} className="worn" />}
        {worn && <p><Txt>{'You have: ' + (worn.broken ? '' : _lower(itemStatLine(worn)) + '. ') + itemDetails(worn, shield)}</Txt></p>}
        {choice && choice.card('btn-equip')}
        {choice && choice.card('btn-discard')}
      </React.Fragment>
    ),
    lever: choice ? choice.lever : { id: 'btn-equip', label: verbs[0], what: 'You wear nothing like it yet.', pull: wear },
  };
}
function _lower(s) { return /^(Your|When|Absorbs)/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }

function lootScene(state, act, reel, picks) {
  if (state.lootStep === 'chest') return chestScene(state, act, reel, picks);

  if (state.lootStep === 'equip') {
    return itemScene(state, picks, state.lootItem, function() { act('EQUIP_ITEM'); }, function() { act('DISCARD_ITEM'); });
  }

  // lootStep 'reveal': the trap, one item, or two
  var items = state.lootedItems;
  function goOn() { act('CHEST_REVEAL_CONTINUE'); }

  if (items.length === 0) {
    return {
      key: 'trap', layout: 'loot', cls: 'dim', art: itemArt(state.lootItem), tone: itemTone(state.lootItem), name: 'Dust',
      log: <LogView entries={[{ type: 'system', text: 'The trap springs. Greed claimed it.' }]} />,
      under: <strong>{'This is all that is left of your ' + itemTitle(state.lootItem)}</strong>,
      right: <p>The compartment was empty. It usually is.</p>,
      lever: { id: 'btn-claim-loot', label: 'Move on', what: 'You keep the coins.', pull: goOn },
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
    key: 'bonus' + (reel ? '' : bonus.name), layout: 'loot', art: reel || itemArt(bonus), alt: 'A second item', tone: reel ? 'gold' : itemTone(bonus), name: reel ? '' : itemTitle(bonus),
    log: <LogView entries={[{ type: 'system', text: 'The compartment springs open. Something glints in the dark.' }]} />,
    under: !reel && <React.Fragment><strong><Txt>{itemStatLine(bonus) + itemCompareLine(bonus, player.equipment[bonus.slot], player.shield)}</Txt></strong><Txt>{itemDetails(bonus, undefined, true)}</Txt></React.Fragment>,
    right: (
      <React.Fragment>
        <ItemFrame item={first} className="worn" />
        <p><Txt>{'You keep this too: ' + _lower(itemStatLine(first)) + '. ' + itemDetails(first)}</Txt></p>
      </React.Fragment>
    ),
    lever: { id: 'btn-claim-loot', label: 'Take both', what: decide ? 'Then choose what to wear.' : 'You wear them right away.', pull: reel ? null : goOn },
  };
}
