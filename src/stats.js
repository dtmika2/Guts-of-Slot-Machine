// Counts what the player does, for the menu. Remembered in this browser under 'records'.
// Depends on nothing. The rules know nothing about this: Moments.jsx reports every change of the game.
//
//   runStats       numbers of the current run
//   seenIn.met, seenIn.ferals     who was met in the current run: ids of witnesses, names of feral threats
//   records.met, records.ferals   the same in all runs. The numbers 'met' and 'ferals' count them
//   records.killed ids of the doormen killed. records.done: achievements (achievements.js)
//   records.all    the same numbers over all runs; depth and coins are the best of a single run
//   records.best   the best runs: { coins, depth, killer, when, last }. last: the run that ended most recently

// The page shows them in two columns: the way, and who was on it
var STAT_COLUMNS = [[
  ['depth', 'Deepest depth'], ['coins', 'Coins'], ['walked', 'Meters walked'], ['explores', 'Explored'], ['rests', 'Rested'], ['pulls', 'Lever pulled'],
  ['chests', 'Chests found'], ['compartments', 'Hidden compartments opened'], ['traps', 'Traps sprung'], ['deaths', 'Deaths'],
], [
  ['feral', 'Feral threats killed'], ['ferals', 'Different feral threats met'], ['doormen', 'Doormen killed'], ['peace', 'Doormen who let you pass'], ['dealt', 'Damage dealt'],
  ['useful', 'Spells that helped'], ['wasted', 'Spells wasted'], ['broken', 'Items broken'],
  ['witnesses', 'Witnesses encountered'], ['met', 'Different witnesses met'],
]];
var STATS = STAT_COLUMNS[0].concat(STAT_COLUMNS[1]);
var BEST_RUNS = 8;

function _noStats() { return STATS.reduce(function(all, s) { all[s[0]] = 0; return all; }, {}); }
var runStats = _noStats(), records = { all: _noStats(), best: [], met: [], ferals: [], killed: [], done: [] }, seenIn = { met: [], ferals: [] };

// Takes over what was kept, from this browser or from a file. Anything that does not belong there is left out.
function _readRecords(kept) {
  STATS.forEach(function(s) { records.all[s[0]] = Math.max(0, Math.round(Number((kept.all || {})[s[0]])) || 0); });
  ['met', 'ferals', 'killed', 'done'].forEach(function(k) { records[k] = [].concat(kept[k] || []).filter(function(id) { return typeof id === 'string'; }); });
  records.best = [].concat(kept.best || []).filter(function(r) { return r && isFinite(r.coins) && isFinite(r.depth); }).slice(0, BEST_RUNS).map(function(r) {
    return Object.assign({ coins: +r.coins, depth: +r.depth, killer: String(r.killer), when: String(r.when) }, r.last && { last: true });
  });
}
try { _readRecords(JSON.parse(localStorage.getItem('records') || '{}')); } catch (e) { /* starts from zero */ }
function _saveRecords() {
  try { localStorage.setItem('records', JSON.stringify(records)); } catch (e) { /* only this visit counts */ }
}

// The same as a file, to take it to another browser (menu). The current run is not in it, or a file could undo a death.
function recordsFile() { return JSON.stringify({ game: 'Guts of Slot Machine', records: records }); }
// Returns false if this is not such a file
function readRecordsFile(text) {
  try {
    var file = JSON.parse(text);
    if (file.game !== 'Guts of Slot Machine' || !file.records) return false;
    _readRecords(file.records);
  } catch (e) { return false; }
  _saveRecords();
  return true;
}

function countStat(name, n) {
  var add = n === undefined ? 1 : n;
  runStats[name] += add;
  records.all[name] += add;
}

// kind: 'met' or 'ferals'
function _countSeen(kind, who) {
  [seenIn[kind], records[kind]].forEach(function(list) { if (list.indexOf(who) === -1) list.push(who); });
  runStats[kind] = seenIn[kind].length;
  records.all[kind] = records[kind].length;
}

// A spell helped if it was used up in a fight. Smite has to hit for that. Resting or finding a chest wastes both.
function _countSpells(prev, next, news) {
  var had = prev.player.buffs, has = next.player.buffs, fight = prev.phase === 'combat';
  if (had.spellActive && !has.spellActive) countStat(fight && news.some(function(e) { return e.type === 'player_spell_hit'; }) ? 'useful' : 'wasted');
  if (had.invisibilityActive && !has.invisibilityActive) countStat(fight ? 'useful' : 'wasted');
}

function countStep(prev, action, next) {
  var type = action.type, before = prev.currentEnemy, after = next.currentEnemy || next.defeatedEnemy;
  if (type === 'RESTART') { runStats = _noStats(); seenIn = { met: [], ferals: [] }; return; }
  var news = prev.phase === 'combat' ? next.combatLog.slice(prev.combatLog.length) : [];
  _countSpells(prev, next, news);
  if (type === 'EXPLORE') countStat('explores');
  if (type === 'REST') countStat('rests');
  if (type === 'CHEST_OPEN_COMPARTMENT') countStat(next.lootRevealTrap ? 'traps' : 'compartments');
  if (next.phase === 'loot' && prev.phase !== 'loot') countStat('chests');
  if (next.phase === 'witness' && prev.phase !== 'witness') {
    countStat('witnesses');
    _countSeen('met', next.pendingWitness.id);
  }
  if (next.phase === 'combat' && prev.phase !== 'combat' && !next.isBoss) _countSeen('ferals', next.currentEnemy.name);
  if (prev.phase === 'combat') {
    if (before && after && before.id === after.id) countStat('dealt', Math.max(0, before.hp - Math.max(0, after.hp)));
    countStat('broken', news.filter(function(e) { return e.type === 'item_broken' || e.type === 'shield_broken'; }).length);
    if (next.phase === 'combat_win') countStat(next.pendingPhase !== 'fountain' ? 'feral' : next.peacefulWin ? 'peace' : 'doormen');
  }
  ['depth', 'coins'].forEach(function(k) {
    runStats[k] = next[k];
    records.all[k] = Math.max(records.all[k], next[k]);
  });
  if (next.phase === 'game_over' && prev.phase !== 'game_over') {
    countStat('deaths');
    records.best.forEach(function(r) { delete r.last; });
    records.best.push({ coins: next.coins, depth: next.depth, killer: next.currentEnemy.name, when: new Date().toLocaleDateString(), last: true });
    records.best.sort(function(a, b) { return b.coins - a.coins || b.depth - a.depth; });
    records.best = records.best.slice(0, BEST_RUNS);
  }
  _saveRecords();
}
