// Depends on: balance.js, enemies.js, items.js, combat.js, exploration.js, state.js, witnesses.js
// Every term a player can click, and the code that finds terms in a text.
//
// GLOSSARY[id] = {
//   title    shown at the top of the window
//   text     what it means: what happens, when, and to whom
//   see      ids of related terms
//   words    these words are underlined by themselves wherever they appear (first time per text)
//   now      optional function(state): one more line with the player's numbers right now
// }
// In any text, {id|word} makes a word clickable by hand.

var GLOSSARY = {
  // ─── You ───
  hp: { title: 'HP', text: 'Health points. At 0 you die and the run is over. Rest or drink from fountains to get some back.', see: ['maxHp', 'shield', 'rest', 'fountain'] },
  maxHp: { title: 'Max HP', words: ['max HP'], text: 'The most HP you can have. It grows a little with every door you pass.', see: ['hp', 'doorman', 'depth'] },
  mana: { title: 'Mana', words: ['mana'], text: 'Pays for your two spells, Smite and Invisibility. Resting gives you 0 to 3. A talisman earns it while you fight.', see: ['spell', 'invisibility', 'rest', 'talisman'] },
  damage: { title: 'Damage', text: 'What an attack takes from the other side. Yours is 5, plus the bonus of your weapon. A shield takes it before HP does.', see: ['weapon', 'shield', 'doubleDamage'],
    now: function(s) { return 'Your next attack: ' + getAttackDamage(s).damage + ' damage.'; } },
  shield: { title: 'Shield', words: ['shield'], text: 'Absorbs damage before your HP does. An attack it absorbs completely cannot poison or frighten you, or put dark magic on you. It does not refill.', see: ['brokenShield', 'hp', 'dodge'],
    now: function(s) { return s.player.shield > 0 ? 'Yours can absorb ' + s.player.shield + ' more damage.' : ''; } },
  brokenShield: { title: 'Broken shield', text: 'A shield breaks when its points run out. From then on it absorbs a little damage at the start of every fight: '
    + BALANCE.brokenShieldPoints.A + ' for tier A, up to ' + BALANCE.brokenShieldPoints.D + ' for tier D.', see: ['shield', 'tier'] },
  dexterity: { title: 'Dexterity', words: ['dexterity'], text: 'How nimble you are. It starts at ' + BALANCE.dexterity.base + ' and everything you wear weighs it down: a shield by 3, a weapon by 2, anything else by 1. It decides how well you open hidden compartments.', see: ['compartment', 'shield', 'weapon'],
    now: function(s) { return 'You have ' + getDexterity(s.player) + '. Opening a compartment works ' + _pct(getCompartmentChance(s.player, s.witnessEffects)) + ' of the time.'; } },
  coins: { title: 'Coins', words: ['coins'], text: 'You collect them from chests and fights. They cannot be spent down here. When you die, the human playing the machine wins them.', see: ['chest'] },

  // ─── What you can do ───
  explore: { title: 'Exploring', text: 'You walk a few corridors and end up at a chest, a feral threat, or once in a while a witness. Every chest you find makes the next one a little rarer, every fight a little more likely. This starts over behind each door.', see: ['chest', 'feral', 'witness', 'light'],
    now: function(s) { var o = getExploreOdds(s); return 'Next time: ' + _pct(o.loot) + ' chest, ' + _pct(o.combat) + ' feral threat, ' + _pct(o.witness) + ' witness.'; } },
  rest: { title: 'Rest', text: 'Heals ' + _pct(BALANCE.restHeal) + ' of your max HP and gives 0 to 3 mana. You may be ambushed, and a spell you prepared is lost.', see: ['ambush', 'hp', 'mana', 'concentration'] },
  ambush: { title: 'Ambush', words: ['ambushed', 'ambush'], text: 'A feral threat finds you while you rest and strikes first. The risk grows with every rest in a row. Exploring or opening a door starts it over.', see: ['rest', 'feral'],
    now: function(s) { return 'Your next rest: ' + _pct(getAmbushChance(s)) + ' risk.'; } },
  spell: { title: 'Smite', words: ['smite'], text: 'A spell. Costs 1 mana. Your next attack deals 150% damage. Cast it before you meet someone, because you cannot cast during a fight.', see: ['mana', 'concentration', 'damage'],
    now: function(s) { return s.witnessEffects.bigHeadedBoy ? 'Your pact makes it 120%.' : ''; } },
  invisibility: { title: 'Invisibility', words: ['invisibility', 'invisible'], text: 'Costs 3 mana. In your next fight you strike first, and the enemy cannot answer that round.', see: ['mana', 'concentration'],
    now: function(s) { return s.witnessEffects.bigHeadedBoy ? 'Your pact makes it cost 1 mana.' : ''; } },
  concentration: { title: 'Concentration', words: ['concentration'], text: 'Smite and Invisibility wait for your next fight. You lose them if you rest, or if exploring leads to a chest. Behind a door they never go to waste.', see: ['spell', 'invisibility', 'doorman'] },

  // ─── Places and people ───
  depth: { title: 'Depth', words: ['depth'], text: 'How far down you are. Every door takes you one deeper. Enemies get tougher, and chests hold better items.', see: ['doorman', 'tier', 'maxHp'] },
  doorman: { title: 'Doorman', words: ['doormen', 'doorman'], text: 'He guards the door to the next depth. Fight him, or use his own rules against him. Every attack you make in this fight wears your gear down. His offers never do. If he lets you pass, you get the same coins, max HP and fountain as for a win.', see: ['depth', 'durability', 'feral'] },
  feral: { title: 'Feral threat', words: ['feral threats', 'feral threat'], text: 'The things that roam the corridors. They have no conditions and hit hard, but fighting them never wears your gear down.', see: ['explore', 'ambush', 'doorman'] },
  chest: { title: 'Chest', text: 'Holds coins and one item. Every chest also has a hidden compartment. A spell you prepared is lost when you find one.', see: ['compartment', 'tier', 'coins', 'explore'] },
  compartment: { title: 'Hidden compartment', words: ['hidden compartments', 'hidden compartment'], text: 'A gamble in every chest. If it opens, you keep your item and get a second one. If the trap springs, your item crumbles to dust, and with it at least half of the coins in this chest, often all of them. Coins you already carry are safe.', see: ['dexterity', 'chest'],
    now: function(s) { return 'It opens ' + _pct(getCompartmentChance(s.player, s.witnessEffects)) + ' of the time for you.'; } },
  fountain: { title: 'Fountain', words: ['fountains', 'fountain'], text: 'Behind every door there is one. It heals you, but sometimes it takes mana instead.', see: ['hp', 'mana', 'doorman'],
    now: function(s) { return 'Here it heals ' + _pct(getFountainHealPct(s.depth)) + ' of your max HP. ' + _pct(oddsAgainst(s.player, BALANCE.fountainDrainChance)) + ' chance that it takes ' + fountainDrain(s) + ' mana.'; } },
  witness: { title: 'Witness', words: ['witnesses', 'witness'], text: 'Someone who has been down here too long. Offers you a pact: one thing gets better, another gets worse. Meet them again and you can call it off.', see: ['explore'] },

  // ─── Items ───
  durability: { title: 'Durability', words: ['durability'], text: 'How many attacks on doormen an item survives. At 0 it breaks for good. Fights with feral threats never wear it down.', see: ['doorman', 'tier', 'shield'] },
  tier: { title: 'Tier', words: ['tier'], text: 'How good an item is, from A (weakest) to D (strongest). Deeper down you find better tiers. Tier E exists only as cursed luck.', see: ['depth', 'durability', 'cursed'] },
  cursed: { title: 'Cursed luck', words: ['cursed luck'], text: 'This item is as good as one tier higher. But every chance roll in the game is ' + _pct(BALANCE.curse.oddsPerItem) + ' worse for you, for each cursed item you wear.', see: ['tier'],
    now: function(s) { var n = cursedCount(s.player); return n ? 'You wear ' + n + ', so ' + _pct(n * BALANCE.curse.oddsPerItem) + ' worse now.' : ''; } },
  weapon: { title: 'Weapon', text: 'Adds damage to every attack.', see: ['damage', 'durability'] },
  gloves: { title: 'Gloves', text: 'Give each of your attacks a chance to deal double damage.', see: ['doubleDamage', 'durability'] },
  belt: { title: 'Belt', text: 'One spot for four kinds of items: poison, dark magic, fear and masochism. Any other spot takes only one kind, so there are 16 items for your belt instead of 4. You can wear one at a time: a new one replaces the old one, even if it is of another kind.', see: ['poison', 'darkMagic', 'fear', 'masochism'] },
  shoes: { title: 'Shoes', text: 'Give you a chance to dodge.', see: ['dodge', 'durability'] },
  talisman: { title: 'Talisman', words: ['talisman'], text: 'Turns the damage you deal into mana. The count carries over from one fight to the next.', see: ['mana', 'damage'],
    now: function(s) { var t = s.player.equipment.talisman; return t ? (t.manaPerDamage - s.player.talismanProgress) + ' more damage until the next mana.' : ''; } },
  light: { title: 'Light', text: 'When exploring, you find a chest instead of an enemy more often.', see: ['explore', 'chest'] },

  // ─── Fighting ───
  dodge: { title: 'Dodge', words: ['dodges', 'dodge'], text: 'To avoid an attack completely: no damage, and nothing else that comes with it.', see: ['shoes', 'shield'] },
  doubleDamage: { title: 'Double damage', words: ['double damage'], text: 'The attack counts twice. Smite and gloves can both work on the same attack.', see: ['gloves', 'spell', 'damage'] },
  poison: { title: 'Poison', words: ['poisoned', 'poisons', 'poison'], text: 'Whoever is poisoned loses HP every round until the fight ends. A shield does not stop it. The first hit that costs HP brings it, and it starts to bite in the round after that.', see: ['hp', 'shield', 'belt'] },
  darkMagic: { title: 'Dark magic', words: ['dark magic'], text: 'Whoever suffers from it has a chance to lose each of their turns until the fight ends. The first hit that costs HP brings it.', see: ['shield', 'belt'] },
  fear: { title: 'Fear', words: ['frightened', 'frightens', 'frighten', 'fear'], text: 'Whoever is frightened deals less damage until the fight ends. The first hit that costs HP brings it.', see: ['damage', 'shield', 'belt'] },
  masochism: { title: 'Masochism', words: ['masochism', 'masochist'], text: 'The lower your HP, the harder you hit. The bonus starts below 80% HP, grows with every wound, and is complete at 20% HP. Healing makes it smaller again. It is one of the four kinds of belt items, and the only one that changes you and not the enemy. The Goat has it too.', see: ['hp', 'damage', 'belt'] },
  round: { title: 'Round', text: 'You act, then the enemy does. Some doormen skip their turn if you take their offer.', see: ['doorman'] },

  // ─── Doormen ───
  streak: { title: 'The bet', text: 'Every flip counts for you or for him, in any order. 3 for you, and the Imp lets you pass. Only 2 for him, and he heals completely, hits harder, and his count starts over. Yours stays. Once he has 1, every flip is a risk: it may be time to stop.', see: ['doorman', 'doubleDamage'] },
  papers: { title: 'Papers', text: 'Every signature makes the Demon hit harder for the rest of the fight. The first two also change his mood: the chance that he lets you pass goes up or down by ' + _pct(BALANCE.demon.moodShift) + '. After the third he decides. You can attack in between and sign the rest later, but he keeps the strength he has.', see: ['doorman'] },
  limbs: { title: 'Limbs', text: 'Each limb the Moose loses takes a quarter of its first strength off its hits. Once all four are gone, it cannot attack any more, and you can finish it in peace. It keeps its HP until then.', see: ['doorman', 'damage'] },
  looks: { title: 'Observing it', text: 'You give up your attack for that round, but it still hits you. Its strength goes back to the start at once and stays there for ' + BALANCE.thing.freezeRounds + ' rounds. After that it is concealed again and grows. After 3 times you also see its HP.', see: ['doorman', 'damage'] },
  toll: { title: 'The toll', text: 'After ' + BALANCE.toll.payments + ' payments the barrier lifts. He does not attack while you pay. A payment costs from ' + _pct(BALANCE.toll.minPrice) + ' to ' + _pct(BALANCE.toll.maxPrice) + ' of your max mana, and you see how much when it is gone. If you have less than he wants, he takes it all and it does not count. Only the last price is named before you pay, and it stays the same.', see: ['mana', 'shield', 'doorman'] },
  claim: { title: 'His claim', text: 'He wants the most valuable thing you wear. Hand it over and he lets you pass. If you fight, about half of his attacks go for you. The other half go for two of your items at once, but never the shield: each loses ' + BALANCE.repo.gearWear + ' durability, and you lose no HP.', see: ['durability', 'shield', 'doorman'] },
};

// Every witness is a term too, so the backpack can list them by name
WITNESSES.forEach(function(w) {
  GLOSSARY['pact_' + w.id] = { title: w.name, text: w.good + ' But: ' + w.bad.charAt(0).toLowerCase() + w.bad.slice(1), see: ['witness'] };
});

function fountainDrain(state) { return state.witnessEffects.knowableLich ? 6 : 5; }

// ─── Items the player wears ─────────────────────────────────────────────────
// {worn_slot|name} explains the item in that slot, with its numbers right now.

function wornTerm(item) { return '{worn_' + item.slot + '|' + itemTitle(item) + '}'; }
function isTerm(id) { return !!GLOSSARY[id] || /^worn_/.test(id); }

// The entry behind a term, or null
function termEntry(id, state) {
  if (!/^worn_/.test(id)) return GLOSSARY[id] || null;
  var item = state.player.equipment[id.slice(5)];
  return item && {
    title: itemTitle(item), item: item, text: item.broken ? '' : itemStatLine(item) + '.',
    see: [item.slot === 'shield' ? 'shield' : 'durability', 'tier'].concat(item.slot === 'weaponBuff' ? 'belt' : [], item.cursed ? 'cursed' : []),
    now: function(s) { return plainText(itemDetails(item, s.player.shield)); },
  };
}

// ─── Finding terms in a text ────────────────────────────────────────────────

var _termOfWord = {};
var _termPattern = (function() {
  var escape = function(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var words = [];
  Object.keys(GLOSSARY).forEach(function(id) {
    (GLOSSARY[id].words || []).forEach(function(w) { _termOfWord[w.toLowerCase()] = id; words.push(w); });
  });
  words.sort(function(a, b) { return b.length - a.length; });
  // Item names come first, so the "Iron Shield" in a name is not mistaken for the term
  var names = [];
  Object.keys(ITEM_DATA).forEach(function(slot) { ITEM_DATA[slot].forEach(function(i) { names.push(escape(i.name)); }); });
  return new RegExp('\\{(\\w+)\\|([^}]+)\\}|(' + names.join('|') + ')|\\b(' + words.join('|') + ')\\b', 'gi');
})();

// Splits a text into plain strings and { term, text } pieces.
function splitTerms(text) {
  var out = [], seen = {}, at = 0, m;
  _termPattern.lastIndex = 0;
  while ((m = _termPattern.exec(text))) {
    var term = m[1] || (m[4] && _termOfWord[m[4].toLowerCase()]), shown = m[2] || m[0];
    if (m[3] || (seen[term] && !m[1])) continue; // a name, or a repeated word: leave it in the text
    if (m.index > at) out.push(text.slice(at, m.index));
    out.push(isTerm(term) && !seen[term] ? { term: term, text: shown } : shown);
    seen[term] = true;
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

function plainText(text) {
  return splitTerms(text).map(function(p) { return p.text || p; }).join('');
}
