// Counts what the player does, for the menu. Remembered in this browser under 'records'.
// Depends on nothing. The rules know nothing about this: Moments.jsx reports every change of the game.
//
//   runStats       numbers of the current run
//   metIn          ids of the witnesses met in the current run, records.met: in all runs. The number 'met' counts them
//   records.all    the same numbers over all runs; depth and coins are the best of a single run
//   records.best   the best runs: { coins, depth, killer, when, last }. last: the run that ended most recently

var STATS = [
  ['depth', 'Deepest depth'], ['coins', 'Coins'], ['pulls', 'Lever pulled'], ['explores', 'Explored'], ['rests', 'Rested'],
  ['feral', 'Feral threats killed'], ['doormen', 'Doormen killed'], ['peace', 'Doormen who let you pass'], ['dealt', 'Damage dealt'],
  ['chests', 'Chests found'], ['compartments', 'Hidden compartments opened'], ['traps', 'Traps sprung'], ['broken', 'Items broken'], ['deaths', 'Deaths'],
  ['witnesses', 'Witnesses encountered'], ['met', 'Different witnesses met'],
];
var BEST_RUNS = 8;

function _noStats() { return STATS.reduce(function(all, s) { all[s[0]] = 0; return all; }, {}); }
var runStats = _noStats(), records = { all: _noStats(), best: [], met: [] }, metIn = [];
try {
  var _kept = JSON.parse(localStorage.getItem('records') || '{}');
  Object.assign(records.all, _kept.all);
  records.best = _kept.best || [];
  records.met = _kept.met || [];
} catch (e) { /* starts from zero */ }
function _saveRecords() {
  try { localStorage.setItem('records', JSON.stringify(records)); } catch (e) { /* only this visit counts */ }
}

function countStat(name, n) {
  var add = n === undefined ? 1 : n;
  runStats[name] += add;
  records.all[name] += add;
}

function countStep(prev, action, next) {
  var type = action.type, before = prev.currentEnemy, after = next.currentEnemy || next.defeatedEnemy;
  if (type === 'RESTART') { runStats = _noStats(); metIn = []; return; }
  if (type === 'EXPLORE') countStat('explores');
  if (type === 'REST') countStat('rests');
  if (type === 'CHEST_OPEN_COMPARTMENT') countStat(next.lootRevealTrap ? 'traps' : 'compartments');
  if (next.phase === 'loot' && prev.phase !== 'loot') countStat('chests');
  if (next.phase === 'witness' && prev.phase !== 'witness') {
    countStat('witnesses');
    [metIn, records.met].forEach(function(met) { if (met.indexOf(next.pendingWitness.id) === -1) met.push(next.pendingWitness.id); });
    runStats.met = metIn.length;
    records.all.met = records.met.length;
  }
  if (prev.phase === 'combat') {
    if (before && after && before.id === after.id) countStat('dealt', Math.max(0, before.hp - Math.max(0, after.hp)));
    countStat('broken', next.combatLog.slice(prev.combatLog.length).filter(function(e) { return e.type === 'item_broken' || e.type === 'shield_broken'; }).length);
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
