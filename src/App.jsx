// Depends on: React + ReactDOM (global UMD) and every file in src/components.
// App picks the scene for the current phase and hands it to the Stage. The game state lives in useGame (Moments.jsx).

function App() {
  var _game = useGame();
  var state = _game[0], act = _game[1];
  var phase = state.phase;

  var _bag = React.useState(false);       // backpack open
  var _met = React.useState(false);       // the enemy has been introduced
  var _seen = React.useState(false);      // the witness has appeared
  var _step = React.useState(null);       // corridor effect in progress: 'step' or 'glitch'
  var picks = React.useState(null);       // what the player set the lever to (makeChoice in Stage.jsx)
  var _wait = React.useState(null);       // a moment of suspense, see below
  var bagOpen = _bag[0], met = _met[0], step = _step[0], wait = _wait[0];

  useScreenFit(); // some scenes are put together differently on a phone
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
    if (phase === 'opening_door' && CALM) timer = setTimeout(function() { act('ENTER_DOOR'); }, 2000);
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

  // ─── Suspense: the result waits a moment, unless the player pulls or clicks again ───
  // The scene gets { kind, end } and shows it. The rules decide only when it is over.
  // kind: 'compartment', 'drink' or 'rest'
  function suspense(kind, then) {
    if (CALM) return then();
    var over = false;
    _wait[1]({ kind: kind, end: function() { if (!over) { over = true; _wait[1](null); then(); } } });
  }
  React.useEffect(function() {
    if (!wait) return;
    var timers;
    if (wait.kind === 'compartment') {
      timers = [0, 300, 540, 720, 850].map(function(ms) { return setTimeout(function() { playSound('lock'); }, ms); }).concat(setTimeout(wait.end, 1000));
    } else if (wait.kind === 'rest') { // when it is completely dark (.night in style.css)
      timers = [setTimeout(wait.end, 750)];
    } else { // the picture effect ends it
      timers = [100, 300, 500, 700, 900].map(function(ms) { return setTimeout(function() { fx('water', 'basin'); }, ms); });
    }
    return function() { timers.forEach(clearTimeout); };
  }, [wait]);

  // Cursed luck hums when you see it
  var found = phase === 'loot' && !reel && (state.lootStep === 'reveal' ? state.lootedItems[state.lootedItems.length - 1] : state.lootItem);
  var curse = found && found.cursed ? found : null;
  React.useEffect(function() { if (curse) playSound('cursed', .15); }, [curse]);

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
  function openBag(open) { playSound('bag'); _bag[1](open); }
  var scene;
  if (phase === 'game_over') scene = deathScene(state, act);
  else if (phase === 'exploring') scene = corridorScene(state, step, walk, stepDone);
  else if (phase === 'explore_reveal') scene = arrivalScene(state, act);
  else if (phase === 'loot') scene = lootScene(state, act, reel, picks, suspense, wait);
  else if (phase === 'opening_door') scene = doorScene(state, function() { act('ENTER_DOOR'); });
  else if (phase === 'combat') scene = met ? fightScene(state, act, picks) : introScene(state, function() { _met[1](true); });
  else if (phase === 'combat_win') scene = winScene(state, act);
  else if (phase === 'fountain') scene = fountainScene(state, act, picks, suspense, wait);
  else if (phase === 'witness') scene = witnessScene(state, _seen[0], function() { _seen[1](true); }, act, picks);
  else if (bagOpen) scene = backpackScene(state, function() { openBag(false); });
  else scene = campScene(state, act, function() { openBag(true); }, picks, suspense, wait);

  return <Stage scene={scene} state={state} map={map} />;
}

// If a saved run cannot be shown (from an older version, for example), it is dropped and a new one starts.
class RunGuard extends React.Component {
  constructor(props) { super(props); this.state = { broken: 0 }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { dropRun(); this.setState(function(s) { return { failed: false, broken: s.broken + 1 }; }); }
  render() { return this.state.failed || this.state.broken > 1 ? null : <React.Fragment key={this.state.broken}>{this.props.children}</React.Fragment>; }
}

// The intro comes before the very first game. The menu can play it again, and the game waits behind it meanwhile.
function Game() {
  var _intro = React.useState(introWanted), _begun = React.useState(!_intro[0]);
  React.useEffect(function() {
    function replay() { holdMusic(true); _intro[1](true); }
    window.addEventListener('replayintro', replay);
    return function() { window.removeEventListener('replayintro', replay); };
  }, []);
  React.useEffect(function() { if (!_intro[0]) loadEverything(); }, [_intro[0]]); // the intro starts this itself, once it has loaded
  function done() { holdMusic(false); _intro[1](false); _begun[1](true); }
  return (
    <React.Fragment>
      {_begun[0] && <div style={{ display: _intro[0] ? 'none' : 'contents' }}><RunGuard><App /></RunGuard></div>}
      {_intro[0] && <Intro onDone={done} />}
      <TurnScreen />
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Game />);
