// Remembers the current run in this browser under 'run', so a refresh goes on where the player was.
// Depends on: state.js (initialState), stats.js (runStats, seenIn), achievements.js (_feats)
// It is written after every action, as soon as the rules have decided. A refresh can never undo a bad flip.
// A death ends the run, so there is nothing left to go on with.

// Raise this when the shape of the state or of an item changes, or when a picture gets a new name. Older runs are then dropped.
var SAVE_VERSION = 1;

function saveRun(state) {
  try {
    if (state.phase === 'game_over') localStorage.removeItem('run');
    else localStorage.setItem('run', JSON.stringify({ version: SAVE_VERSION, state: state, runStats: runStats, seenIn: seenIn, feats: _feats }));
  } catch (e) { /* then a refresh starts over */ }
}

function dropRun() { try { localStorage.removeItem('run'); } catch (e) { /* there was none */ } }

// The state to start with: the run from last time, or a new one
function loadRun() {
  try {
    var kept = JSON.parse(localStorage.getItem('run'));
    if (!kept || kept.version !== SAVE_VERSION) return initialState;
    runStats = Object.assign(_noStats(), kept.runStats);
    seenIn = kept.seenIn;
    _feats = Object.assign(_noFeats(), kept.feats);
    return Object.assign({}, initialState, kept.state);
  } catch (e) { return initialState; }
}
