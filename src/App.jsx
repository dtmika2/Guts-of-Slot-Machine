// Depends on: React + ReactDOM (global UMD), state.js (initialState, gameReducer), and every file in src/components.
// App keeps the game state, picks the scene for the current phase and hands it to the Stage.

function App() {
  var _game = React.useReducer(gameReducer, initialState);
  var state = _game[0], dispatch = _game[1];
  var phase = state.phase;
  function act(type, extra) { dispatch(Object.assign({ type: type }, extra)); }

  var _bag = React.useState(false);       // backpack open
  var _met = React.useState(false);       // the enemy has been introduced
  var _seen = React.useState(false);      // the witness has appeared
  var _step = React.useState(null);       // corridor effect in progress: 'step' or 'glitch'
  var picks = React.useState(null);       // what the player set the lever to (makeChoice in Stage.jsx)
  var bagOpen = _bag[0], met = _met[0], step = _step[0];

  useMusic(phase, state.depth);
  var map = useMiniMap(state, step);
  var reel = useLootReel(state);

  // ─── Things that move on by themselves ───
  React.useEffect(function() {
    if (phase !== 'combat') _met[1](false);
    picks[1](null);
    if (phase !== 'witness') _seen[1](false);
    if (phase !== 'action_select') _bag[1](false);
    var timer;
    if (phase === 'opening_door') timer = setTimeout(function() { act('ENTER_DOOR'); }, 2000);
    // Feral threats don't wait for the player. Long introductions stay a little longer.
    if (phase === 'combat' && !state.isBoss) {
      timer = setTimeout(function() { _met[1](true); }, 1800 + 14 * (state.currentEnemy.description || '').length);
    }
    return function() { clearTimeout(timer); };
  }, [phase]);

  // Load the next pictures early, so nothing flashes when the scene changes
  React.useEffect(function() {
    var out = state.exploreOutcome;
    preload(state.exploreCorridorImages.concat(out ? [out.chestImage, out.item && itemArt(out.item), out.enemy && out.enemy.image] : [],
      [state.pendingWitness && state.pendingWitness.image, state.pendingBossEnemy && state.pendingBossEnemy.image, state.doorImage]));
  }, [state.exploreCorridorImages, state.pendingBossEnemy]);

  React.useEffect(function() {
    if (!bagOpen) return;
    function onKey(e) { if (e.key === 'Escape' && !document.getElementById('tip')) _bag[1](false); }
    document.addEventListener('keydown', onKey);
    return function() { document.removeEventListener('keydown', onKey); };
  }, [bagOpen]);

  // ─── Walking: the picture rushes past, and now and then it flickers ───
  function walk() {
    if (step) return;
    if (Math.random() < 0.20) _step[1]('glitch');
    else if (state.exploreStep < state.exploreSteps - 1 && !CALM) _step[1]('step');
    else act('EXPLORE_STEP');
  }
  function stepDone() { _step[1](null); act('EXPLORE_STEP'); }
  React.useEffect(function() {
    if (step !== 'step') return;
    var timer = setTimeout(stepDone, 380);
    return function() { clearTimeout(timer); };
  }, [step]);

  // ─── The scene ───
  var scene;
  if (phase === 'game_over') scene = deathScene(state, act);
  else if (phase === 'exploring') scene = corridorScene(state, step, walk, stepDone);
  else if (phase === 'explore_reveal') scene = arrivalScene(state, act);
  else if (phase === 'loot') scene = lootScene(state, act, reel, picks);
  else if (phase === 'opening_door') scene = doorScene(state, function() { act('ENTER_DOOR'); });
  else if (phase === 'combat') scene = met ? fightScene(state, act, picks) : introScene(state, function() { _met[1](true); });
  else if (phase === 'combat_win') scene = winScene(state, act);
  else if (phase === 'fountain') scene = fountainScene(state, act, picks);
  else if (phase === 'witness') scene = witnessScene(state, _seen[0], function() { _seen[1](true); }, act, picks);
  else if (bagOpen) scene = backpackScene(state, function() { _bag[1](false); });
  else scene = campScene(state, act, function() { _bag[1](true); }, picks);

  return <Stage scene={scene} state={state} map={map} />;
}

// The intro comes before the very first game
function Game() {
  var _intro = React.useState(introWanted);
  return _intro[0] ? <Intro onDone={function() { _intro[1](false); }} /> : <App />;
}

ReactDOM.createRoot(document.getElementById('root')).render(<Game />);
