// Depends on: stats.js (records), items.js (SLOTS, cursedCount), witnesses.js, enemies.js (ENEMIES)
// What the player can achieve, for the menu. Won ones are kept in records.done (stats.js).
// The rules know nothing about this: Moments.jsx calls checkAchievements after every change of the game.
//
//   goal    what to do, in one sentence
//   image   the icon is a square cut out of it. at: how far right and down the cut lies, in percent. zoom: 1 = as high as the picture
//   won     (state now, state before, action, _feats) => true once it is done. It may also look at records, which cover all runs
//   count   how far the player is, for goals that take more than one run
//   secret  stays a question mark as long as this returns true

var ACHIEVEMENTS = [
  { id: 'door', name: 'One down', goal: 'Get past your first doorman.', image: 'Opened Doors/Door 1.png', at: [92, 40], zoom: 1.2,
    won: function(s, was) { return _wonDoor(s, was); } },
  { id: 'dressed', name: 'Fully dressed', goal: 'Have a full inventory: wear something in all ' + SLOTS.length + ' slots.', image: 'Backpack.png', at: [48, 50], zoom: 1,
    won: function(s) { return SLOTS.every(function(k) { return s.player.equipment[k]; }); } },
  { id: 'sleeper', name: 'Heavy sleeper', goal: 'Rest 6 times in a row without being ambushed.', image: 'Camp.png', at: [36, 60], zoom: 1.1,
    won: function(s) { return s.consecutiveRests >= 6; } },
  { id: 'spellbound', name: 'Spellbound', goal: 'In one run, kill 15 enemies in fights you started with Smite or Invisibility ready.', image: 'Loot/Lighting Orb.png', at: [50, 35], zoom: 1.1,
    won: function(s, was, action, feats) { return feats.cast >= 15; }, count: function() { return _feats.cast + ' of 15'; } },
  { id: 'regular', name: 'Regular customer', goal: 'Die 10 times. The human outside appreciates it.', image: 'Intro/dying 2.png', at: [52, 60], zoom: 1.5,
    won: function() { return records.all.deaths >= 10; }, count: function() { return records.all.deaths + ' of 10'; } },
  { id: 'digits', name: 'Double digits', goal: 'Land a single hit of 75 damage. A tier D weapon and a strong masochism item are a good start.', image: 'Loot/Berserker Greataxe.png', at: [40, 30], zoom: 1.1,
    won: function(s, was) { return _newEntries(s, was).some(function(e) { return /^player_(spell_)?hit$/.test(e.type) && e.damage >= 75; }); } },

  { id: 'thread', name: 'By a thread', goal: 'Win a fight with exactly 1 HP left.', image: 'Loot/Bandages of a Dead Man.png', at: [50, 50], zoom: 1,
    won: function(s, was) { return _wonFight(s, was) && !s.peacefulWin && s.player.hp === 1; } },
  { id: 'moose', name: 'Sorry, moose', goal: 'Break all 4 limbs of the Wailing Moose, then kill it.', image: 'Boss enemies/Moose.png', at: [70, 30], zoom: 1.2,
    won: function(s, was) { return _wonFight(s, was) && !!was.bossState.mooseCollapsed; } },
  { id: 'bare', name: 'Nothing to lose', goal: 'Kill a doorman at depth 5 or deeper while wearing nothing at all.', image: 'Loot/Skinned Hands.png', at: [50, 40], zoom: 1,
    won: function(s, was) { return _wonDoor(s, was) && !s.peacefulWin && was.depth >= 5 && SLOTS.every(function(k) { return !was.player.equipment[k]; }); } },
  { id: 'hit', name: 'Overkill', goal: 'Take 40 HP from an enemy in one round, and survive the fight.', image: 'Loot/Weak Hammer.png', at: [45, 50], zoom: 1,
    won: function(s, was, action, feats) { return feats.heavy && _wonFight(s, was); } },
  { id: 'coins', name: 'High roller', goal: 'Have 3000 coins in one run.', image: 'Intro/roll of person playing 2.png', at: [50, 50], zoom: 1.2,
    won: function(s) { return s.coins >= 3000; } },
  { id: 'dry', name: 'Stone sober', goal: 'Reach depth 10 without drinking from a fountain.', image: 'Loot/Half Empty Booze.png', at: [50, 50], zoom: 1,
    won: function(s, was, action, feats) { return s.depth >= 10 && !feats.drank; } },

  { id: 'talker', name: 'Smooth talker', goal: 'In one run, make the Demon, the Imp, the Toll Collector and the Repossessor let you pass.', image: 'Boss enemies/Imp casino owner.png', at: [50, 40], zoom: 1.4,
    won: function(s, was, action, feats) { return feats.passed.length >= 4; }, count: function() { return _feats.passed.length + ' of 4'; } }, // only these four ever do
  { id: 'house', name: 'Full house', goal: 'Over all your runs, kill each of the ' + ENEMIES.length + ' doormen.', image: 'Boss enemies/Dead Metalhead Skeleton.png', at: [50, 40], zoom: 1.3,
    won: function() { return records.killed.length >= ENEMIES.length; }, count: function() { return records.killed.length + ' of ' + ENEMIES.length; } },
  { id: 'jury', name: 'Full jury', goal: 'Over all your runs, meet all ' + WITNESSES.length + ' witnesses.', image: 'Witnesses/The Knowlagable Lich.png', at: [55, 30], zoom: 1.3,
    won: function() { return records.met.length >= WITNESSES.length; }, count: function() { return records.met.length + ' of ' + WITNESSES.length; }, secret: function() { return !records.met.length; } },
  { id: 'cursed', name: 'Born unlucky', goal: 'Wear 5 items with cursed luck at once, for a curse of 5%.', image: 'Loot/Eye of the Abyss.png', at: [50, 60], zoom: 1.1,
    won: function(s) { return cursedCount(s.player) >= 5; } },
  { id: 'top', name: 'Top shelf', goal: 'Wear an item of tier E, the highest there is.', image: 'Loot/Dragon Scale Aegis.png', at: [50, 45], zoom: 1,
    won: function(s) { return SLOTS.some(function(k) { return s.player.equipment[k] && s.player.equipment[k].tier === 'E'; }); } },
  { id: 'deep', name: 'The guts', goal: 'Reach depth 33.', image: 'Boss enemies/The thing behind the wall.png', at: [72, 35], zoom: 1.4,
    won: function() { return records.all.depth >= 33; } },
];

function _wonFight(s, was) { return was.phase === 'combat' && s.phase === 'combat_win'; }
function _wonDoor(s, was) { return _wonFight(s, was) && s.pendingPhase === 'fountain'; }
function _newEntries(s, was) { return was.phase === 'combat' ? s.combatLog.slice(was.combatLog.length) : []; }
function _roundDamage(s, was) {
  var before = was.currentEnemy, after = s.currentEnemy || s.defeatedEnemy;
  return was.phase === 'combat' && before && after && before.id === after.id ? before.hp - Math.max(0, after.hp) : 0;
}

// What this run has to remember. cast: enemies killed after a prepared start, ready: this fight had one. heavy: the big round came in this fight. drank: from a fountain. passed: ids of the doormen who let the player pass
function _noFeats() { return { cast: 0, ready: false, heavy: false, drank: false, passed: [] }; }
var _feats = _noFeats();

// Returns the achievements won by this step
function checkAchievements(was, action, s) {
  if (action.type === 'RESTART') { _feats = _noFeats(); return []; }
  if (s.phase === 'combat' && was.phase !== 'combat') {
    _feats.ready = s.player.buffs.spellActive || s.player.buffs.invisibilityActive;
    _feats.heavy = false;
  }
  if (_roundDamage(s, was) >= 40) _feats.heavy = true;
  if (_wonFight(s, was) && !s.peacefulWin && _feats.ready) _feats.cast++;
  if (action.type === 'FOUNTAIN_DRINK') _feats.drank = true;
  if (_wonDoor(s, was)) {
    var list = s.peacefulWin ? _feats.passed : records.killed;
    if (list.indexOf(was.currentEnemy.id) === -1) list.push(was.currentEnemy.id);
  }
  var won = ACHIEVEMENTS.filter(function(a) { return records.done.indexOf(a.id) === -1 && a.won(s, was, action, _feats); });
  won.forEach(function(a) { records.done.push(a.id); });
  if (won.length || _wonDoor(s, was)) _saveRecords();
  return won;
}
