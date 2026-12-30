// Depends on: React (global UMD), state.js (initialState, gameReducer), combat.js (enemyDebuffStrength), sound.js, stats.js, achievements.js, save.js, Achievements.jsx (showAward), lever.js (LEVER_GOLD), PictureEffects.jsx (CALM), Stage.jsx (ItemFrame)
// What you see and hear when something happens.
//
//   useGame     runs the reducer and shows a fight round in two beats: your hit, then the answer
//   CUES        one line per kind of log entry: its sound and its effect
//   BreakLayer  the card of an item that breaks
//   fx, shake   small pixel effects on top of the stage (FxLayer)
//
// The rules know nothing about this. A round is decided at once, only showing it takes time.

// ─── Log entry → moment ─────────────────────────────────────────────────────
// breaks: the item is shown breaking (BreakLayer). sound: one of SOUNDS. fx: list of [kind, spot]. shake: 'you' or 'enemy'. ms: how long before the next one starts.

var CUES = {
  player_hit:             { sound: 'hit', fx: [['wound', 'enemy']], shake: 'enemy' },
  player_spell_hit:       { sound: 'spellHit', fx: [['glow', 'enemy'], ['wound', 'enemy']], shake: 'enemy' },
  double_attack:          { sound: 'first', fx: [['wound', 'enemy']], ms: 130 },
  enemy_dodge:            { sound: 'dodge' },
  shield_absorb_enemy:    { sound: 'block', fx: [['sparks', 'enemy']] },
  poison_tick_enemy:      { sound: 'poison' },
  dark_magic_skip_player: { sound: 'dark', ms: 220 },
  poison_tick_player:     { sound: 'poison', ms: 220 },
  invisibility_strike:    { sound: 'invisibility', ms: 160 },
  item_broken:            { breaks: true, sound: 'crack', fx: [['pieces', 'card']] },

  enemy_hit:              { sound: 'hurt', fx: [['blood', 'you']], shake: 'you' },
  player_dodge:           { sound: 'dodge' },
  shield_absorb_player:   { sound: 'block', fx: [['sparks', 'shield']] },
  shield_broken:          { breaks: true, sound: 'crack', fx: [['pieces', 'shield']] },
  dark_magic_skip_enemy:  { sound: 'dark' },
  gear_worn:              { sound: 'crack' },

  metalhead_play_success: { sound: 'guitar', fx: [['refill', 'mana']] },
  metalhead_play_fail:    { sound: 'wrongNote' },
  metalhead_refuse:       { sound: 'stringSnap' },
  demon_sign:             { sound: 'stamp', ms: 420 },
  demon_fight_anyway:     { sound: 'doorman' },
  imp_flip_win:           { sound: 'flip', ms: 420 },
  imp_flip_loss:          { sound: 'flip', ms: 420 },
  imp_heal:               { sound: 'laugh' },
  moose_limb_hit:         { sound: 'bone', fx: [['bone', 'enemy']], shake: 'enemy' },
  moose_limb_dodge:       { sound: 'dodge' },
  thing_look:             { sound: 'hum' },
  toll_paid:              { sound: 'mana', fx: [['drain', 'mana']], ms: 300 },
  toll_short:             { sound: 'drained', fx: [['drain', 'mana']], ms: 300 },
  repo_hand_over:         { sound: 'paper', ms: 420 },
};

// The first of these begins the enemy's half of a round
var ANSWERS = ['enemy_hit', 'player_dodge', 'shield_absorb_player', 'dark_magic_skip_enemy', 'gear_worn'];
// These lines belong to the result, not to the last blow
var RESULTS = ['combat_end', 'boss_defeated', 'depth_hp_gain', 'loot_closer', 'death'];
var BONY = ['metalhead', 'sp', 'pope']; // skeletons don't bleed

// Moments that come from an action itself
var ACTION_SOUNDS = {
  EXPLORE: 'setoff', OPEN_DOOR: 'door', ENTER_DOOR: 'doorman', CAST_SPELL: 'spell', USE_INVISIBILITY: 'invisibility',
  CHEST_LEAVE: 'take', EQUIP_ITEM: 'equip', DISCARD_ITEM: 'discard', FOUNTAIN_SKIP: 'setoff', COMBAT_WIN_CONTINUE: 'setoff', RESTART: 'insert',
};
function actionCues(prev, action, next) {
  var type = action.type;
  if (ACTION_SOUNDS[type]) return [{ sound: ACTION_SOUNDS[type] }];
  if (type === 'REST') return next.phase === 'combat' ? [{ sound: 'feral' }] : []; // falling asleep is heard before that (CampScreen.jsx)
  if (type === 'CHEST_OPEN_COMPARTMENT') return next.lootRevealTrap ? [{ sound: 'trap', fx: [['pieces', 'card']], shake: 'enemy' }] : [{ sound: 'spring' }];
  if (type === 'CHEST_REVEAL_CONTINUE') return next.player.equipment !== prev.player.equipment ? [{ sound: 'equip' }] : [];
  if (type === 'WITNESS_RESPOND') return [{ sound: action.accepted ? 'stamp' : 'setoff' }];
  if (type === 'EXPLORE_STEP') return CALM ? [{ sound: 'step' }] : []; // otherwise the mini-map does the steps
  if (type === 'FOUNTAIN_DRINK') {
    return next.combatLog[0].type === 'death' ? [{ sound: 'sour', fx: [['drain', 'mana']] }] : [{ sound: 'heal', fx: [['refill', 'you']] }];
  }
  return [];
}

// ─── A round in beats ───────────────────────────────────────────────────────

var BEAT = 400;       // ms from your hit to the answer
var LAST_BLOW = 750;  // ms the final blow stays before the result

// gear: what the player wore before this round
function logCues(entries, enemy, gear) {
  function has(type) { return entries.some(function(e) { return e.type === type; }); }
  return entries.filter(function(e) {
    // A hit that the shield took completely is logged twice. It only sounds like the shield.
    return CUES[e.type] && !(e.type === 'enemy_hit' && has('shield_absorb_player')) && !(e.type === 'player_hit' && has('shield_absorb_enemy'));
  }).map(function(e) {
    var cue = CUES[e.type];
    if (!cue.fx) return cue;
    var broken = cue.breaks && Object.keys(gear).map(function(k) { return gear[k]; }).filter(function(i) { return i && e.text.indexOf(i.name) !== -1; })[0];
    return Object.assign({}, cue, { broken: broken, fx: cue.fx.map(function(f) { return [f[0] === 'wound' ? (BONY.indexOf(enemy.id) !== -1 ? 'bone' : 'blood') : f[0], f[1]]; }) });
  });
}
// Poison, dark magic and fear have no log line of their own when they take hold
var TAKES_HOLD = { poison: { sound: 'poison' }, darkMagic: { sound: 'dark' }, fear: { sound: 'fear' } };
function newDebuffs(before, after) {
  return after.filter(function(d) { return before.indexOf(d) === -1 && TAKES_HOLD[d]; }).map(function(d) { return TAKES_HOLD[d]; });
}
function cuesTime(cues) { return cues.slice(0, -1).reduce(function(ms, c) { return ms + (c.ms || 110); }, 0); }

// The states to show one after the other: [{ state, cues, hold }]. The last one is always the real one.
function framesOf(prev, action, next) {
  var fresh = prev.phase === 'combat' ? next.combatLog.slice(prev.combatLog.length) : [];
  if (!fresh.length || ['combat', 'combat_win', 'game_over'].indexOf(next.phase) === -1) return [{ state: next, cues: actionCues(prev, action, next) }];

  var over = next.phase !== 'combat';
  var blow = fresh.filter(function(e) { return RESULTS.indexOf(e.type) === -1; });
  var cut = blow.findIndex(function(e) { return ANSWERS.indexOf(e.type) !== -1; });
  var mine = logCues(cut === -1 ? blow : blow.slice(0, cut), prev.currentEnemy, prev.player.equipment);
  var answer = cut === -1 ? [] : logCues(blow.slice(cut), prev.currentEnemy, prev.player.equipment);
  var foe = next.currentEnemy || next.defeatedEnemy, frames = [];
  if (!over) {
    mine = mine.concat(newDebuffs(prev.enemyDebuffs, next.enemyDebuffs));
    answer = answer.concat(newDebuffs(prev.playerDebuffs, next.playerDebuffs));
  }

  // Your half: the enemy has lost HP, you have only felt your poison
  if (mine.length && (cut !== -1 || over)) {
    var bitten = blow.some(function(e) { return e.type === 'poison_tick_player'; }) ? enemyDebuffStrength('poison', prev.depth) : 0;
    var healed = blow.some(function(e) { return e.type === 'imp_heal'; });
    frames.push({
      cues: mine, hold: cuesTime(mine) + (cut === -1 ? LAST_BLOW : BEAT),
      state: Object.assign({}, prev, {
        combatLog: prev.combatLog.concat(cut === -1 ? blow : blow.slice(0, cut)),
        currentEnemy: Object.assign({}, prev.currentEnemy, { hp: healed ? prev.currentEnemy.hp : foe.hp, debuffStrengths: foe.debuffStrengths }),
        enemyDebuffs: over ? prev.enemyDebuffs : next.enemyDebuffs,
        player: Object.assign({}, prev.player, { hp: Math.max(0, prev.player.hp - bitten), buffs: next.player.buffs }),
      }),
    });
    mine = [];
  }
  if (!over) return frames.concat({ state: next, cues: mine.concat(answer) });

  // The final blow, before the result
  if (cut !== -1) {
    frames.push({
      cues: mine.concat(answer), hold: cuesTime(mine.concat(answer)) + LAST_BLOW,
      state: Object.assign({}, next, {
        phase: 'combat', combatLog: prev.combatLog.concat(blow), isBoss: prev.isBoss, bossState: prev.bossState,
        depth: prev.depth, coins: prev.coins, currentEnemy: Object.assign({}, prev.currentEnemy, { hp: foe.hp, debuffStrengths: foe.debuffStrengths }),
      }),
    });
  }
  var end = next.phase === 'game_over' ? [{ sound: 'death' }] : [{ sound: next.peacefulWin ? 'peace' : 'win', ms: 380 }];
  if (next.depth > prev.depth) end.push({ sound: 'depth' });
  return frames.concat({ state: next, cues: end });
}

function playCues(cues) {
  var ms = 0;
  cues.forEach(function(c) {
    var late = c.broken ? CRACK_AFTER : 0; // the card has to be there before it cracks
    if (c.broken) setTimeout(function() { showBreak(c.broken); }, ms);
    if (c.sound) playSound(c.sound, (ms + late) / 1000);
    if ((c.fx || c.shake) && !CALM) setTimeout(function() {
      (c.fx || []).forEach(function(f) { fx(f[0], f[1]); });
      if (c.shake) shake(c.shake);
    }, ms + late);
    ms += c.ms || 110;
  });
}

// Returns [state to show, act]. act(type, extra) is the only way to change the game.
function useGame() {
  var _shown = React.useState(loadRun), real = React.useRef(_shown[0]);
  var waiting = React.useRef([]), timer = React.useRef(null);

  function next() {
    var frame = waiting.current.shift();
    _shown[1](frame.state);
    playCues(frame.cues);
    (frame.won || []).forEach(showAward);
    if (waiting.current.length) timer.current = setTimeout(next, frame.hold);
  }
  function act(type, extra) {
    var action = Object.assign({ type: type }, extra), prev = real.current, state = gameReducer(prev, action);
    clearTimeout(timer.current);
    if (state === prev) { // not possible right now. If a round is still being shown, jump to its end.
      if (waiting.current.length) { waiting.current = waiting.current.slice(-1); next(); }
      return;
    }
    real.current = state;
    countStep(prev, action, state);
    waiting.current = framesOf(prev, action, state);
    waiting.current[waiting.current.length - 1].won = checkAchievements(prev, action, state); // not before the player sees why
    saveRun(state);
    next();
  }
  return [_shown[0], act];
}

var COIN_FLIGHT = 420; // ms

// ─── Pixel effects ──────────────────────────────────────────────────────────
// One canvas over the whole stage, half its size, so its pixels are as big as those of the lever.

var FX_SPOTS = { enemy: [280, 150], card: [262, 250], you: [40, 312], shield: [71, 296], mana: [497, 312], basin: [270, 208], heap: [80, 248], counter: [607, 42] };
var FX_KINDS = {
  // n: how many, speed: pixels per second, up: extra speed upwards, fall: gravity, life: seconds, size: largest pixel
  blood:  { n: 24, colors: ['#a23a30', '#a23a30', '#6b241d'], speed: 100, up: 30, fall: 260, life: .6, size: 4 }, // the red of the HP orb
  bone:   { n: 12, colors: ['#f3ebda', '#bdb4a2', '#8a8274'], speed: 90, up: 40, fall: 280, life: .55, size: 3 },
  sparks: { n: 14, colors: ['#ffffff', '#f8e8bd', '#d8b36c'], speed: 150, up: 20, fall: 60, life: .28, size: 1 },
  pieces: { n: 14, colors: ['#bd9450', '#8d6a30', '#5c421b'], speed: 70, up: 60, fall: 300, life: .75, size: 4 },
  water:  { n: 5, colors: ['#ffffff', '#bdb4a2'], speed: 30, up: 60, fall: 240, life: .5, size: 2 },
  drain:  { n: 14, colors: ['#34528f', '#5f7fc0'], speed: 26, up: 50, fall: -20, life: .8, size: 2 },
  refill: { n: 18, from: 'basin', life: .75, size: 2 }, // flies into its orb, in the colour of the orb
  coin:   { n: 1, from: 'heap', life: COIN_FLIGHT / 1000 }, // from the chest's heap to the counter
  glow:   { ring: true, life: .4 },
};
// On a phone everything lies somewhere else: the middle of these, or [where, how far down in it]
var FX_PLACES = { enemy: ['#view', .38], card: ['#view', .35], you: ['#orb-hp', .4], shield: ['#shield, #orb-hp', .5], mana: ['#orb-mp', .4], basin: ['#view', .72], heap: ['#view', .35], counter: ['#stat-coins', .5] };
var FX_PHONE = .8; // canvas pixels per unit of the stage
function _fxSpot(spot) {
  if (!screenFit.phone) return FX_SPOTS[spot];
  var p = FX_PLACES[spot], el = document.querySelector(p[0]), stage = document.getElementById('app-shell').getBoundingClientRect();
  if (!el) return [0, 0];
  var b = el.getBoundingClientRect(), k = FX_PHONE / screenFit.k;
  return [(b.left + b.width / 2 - stage.left) * k, (b.top + b.height * p[1] - stage.top) * k];
}
var _bits = [], _fxCanvas = null, _fxFrame = null;

function fx(kind, spot) {
  if (CALM || !_fxCanvas) return;
  var k = FX_KINDS[kind], at = _fxSpot(spot);
  if (k.ring) _bits.push({ ring: true, x: at[0], y: at[1], age: 0, life: k.life });
  else {
    var wide = spot === 'enemy' ? 50 : 8, cx = at[0] + (Math.random() - .5) * wide, cy = at[1] + (Math.random() - .5) * wide;
    for (var i = 0; i < k.n; i++) {
      var turn = Math.random() * 2 * Math.PI, speed = Math.random() * k.speed;
      var bit = { x: cx, y: cy, age: 0, life: k.life * (.6 + Math.random() * .4), size: 1 + Math.floor(Math.random() * k.size) };
      if (k.from) {
        var home = _fxSpot(k.from);
        bit.home = [home[0] + (Math.random() - .5) * 60, home[1] + (Math.random() - .5) * 16];
        Object.assign(bit, { to: at, age: -Math.random() * .35, life: k.life, color: spot === 'mana' ? '#5f7fc0' : '#a23a30' });
        if (kind === 'coin') Object.assign(bit, { coin: true, age: 0, turn: Math.random() * 3 });
      } else {
        Object.assign(bit, { vx: Math.cos(turn) * speed, vy: Math.sin(turn) * speed - k.up, fall: k.fall, color: k.colors[i % k.colors.length] });
      }
      _bits.push(bit);
    }
  }
  if (!_fxFrame) { var last = performance.now(); _fxFrame = requestAnimationFrame(function(now) { _drawBits(now, last); }); }
}

function _drawBits(now, last) {
  var ctx = _fxCanvas && _fxCanvas.getContext('2d'), dt = Math.max(0, Math.min(.05, (now - last) / 1000));
  if (ctx) ctx.clearRect(0, 0, _fxCanvas.width, _fxCanvas.height);
  _bits = ctx ? _bits.filter(function(b) { return (b.age += dt) < b.life; }) : [];
  _bits.forEach(function(b) {
    var p = b.age / b.life;
    if (p < 0) return;
    if (b.ring) { // a ring of loose pixels
      ctx.fillStyle = '#f8e8bd';
      for (var i = 0; i < 90; i++) if ((i * 7) % 10 > p * 10) ctx.fillRect(Math.round(b.x + Math.cos(i / 45 * Math.PI) * p * 105), Math.round(b.y + Math.sin(i / 45 * Math.PI) * p * 105), 2, 2);
      return;
    }
    if (b.to) {
      var q = p * p * (3 - 2 * p);
      b.x = b.home[0] + (b.to[0] - b.home[0]) * q;
      b.y = b.home[1] + (b.to[1] - b.home[1]) * q - Math.sin(p * Math.PI) * 40;
    } else {
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.fall * dt;
    }
    if (b.coin) { _drawFlyingCoin(ctx, Math.round(b.x), Math.round(b.y), Math.abs(Math.cos(b.turn + b.age * 14))); return; }
    var size = p > .7 ? Math.max(1, b.size - 1) : b.size;
    ctx.fillStyle = b.color;
    ctx.fillRect(Math.round(b.x), Math.round(b.y), size, size);
  });
  _fxFrame = _bits.length ? requestAnimationFrame(function(t) { _drawBits(t, now); }) : null;
}

// face: 1 seen from the front, 0 from the side
function _drawFlyingCoin(ctx, x, y, face) {
  var wide = Math.max(1, Math.round(4 * face));
  for (var dy = -4; dy <= 4; dy++) for (var dx = -wide; dx <= wide; dx++) {
    var d = dx * dx / (wide * wide + .5) + dy * dy / 17;
    if (d > 1) continue;
    ctx.fillStyle = LEVER_GOLD[d > .55 ? (dx + dy < 0 ? 6 : 3) : 4];
    ctx.fillRect(x + dx, y + dy, 1, 1);
  }
}

function FxLayer() {
  var ref = React.useRef(null);
  React.useEffect(function() { _fxCanvas = ref.current; return function() { _fxCanvas = null; }; }, []);
  var fit = useScreenFit(), k = fit.phone ? FX_PHONE : .5;
  return <canvas id="fx" ref={ref} width={Math.round(fit.w * k)} height={fit.h * k} aria-hidden="true" />;
}

// you: the whole stage jolts. enemy: only its picture.
function shake(who) {
  var el = document.getElementById(who === 'you' ? 'app-shell' : 'view');
  if (CALM || !el || !el.animate) return;
  var far = who === 'you' ? 5 : 3;
  el.animate([[0, 0], [-far, 2], [far * .8, -2], [-far * .4, 1], [0, 0]].map(function(p) { return { translate: p[0] + 'px ' + p[1] + 'px' }; }), { duration: 200 });
}

// ─── An item breaks ─────────────────────────────────────────────────────────
// Its card jumps up over the enemy, cracks and falls apart. A broken shield only cracks, because it still does something.
// The steps are timed in style.css (.breakage).

var CRACK_AFTER = 320, BREAK_TIME = 2000; // ms
var _addBreak = null, _breakCount = 0;
function showBreak(item) { if (_addBreak) _addBreak(item); }

function BreakLayer() {
  var _list = React.useState([]);
  React.useEffect(function() {
    _addBreak = function(item) {
      var id = ++_breakCount;
      _list[1](function(old) { return old.concat({ id: id, item: item }); });
      setTimeout(function() { _list[1](function(old) { return old.filter(function(b) { return b.id !== id; }); }); }, BREAK_TIME);
    };
    return function() { _addBreak = null; };
  }, []);
  return (
    <div id="breaks" className="breaks">
      {_list[0].map(function(b) {
        var shield = b.item.slot === 'shield';
        return (
          <div key={b.id} className={'breakage' + (shield ? ' cracked' : '')}>
            <div className="half first"><ItemFrame item={b.item} className="card" /></div>
            <div className="half second" aria-hidden="true"><ItemFrame item={b.item} className="card" /></div>
            <svg viewBox="0 0 200 250" aria-hidden="true"><path d="M104 0L88 45 116 90 84 138 114 185 92 250" /></svg>
            <p>{shield ? 'Your shield breaks' : 'It breaks'}</p>
          </div>
        );
      })}
    </div>
  );
}

// ─── Coins ──────────────────────────────────────────────────────────────────

// The counter runs up to its new value. Coins from a chest fly there from their heap, one per step.
// waiting: coins still in the chest. Returns [value to show, what was gained or 0, the heap next to the card or null]
function useCount(value, waiting) {
  var _at = React.useState(value), _gain = React.useState(0), _heap = React.useState(null);
  var last = React.useRef(value), chest = React.useRef(waiting);
  React.useLayoutEffect(function() {
    var from = last.current, gain = value - from, timers = [], fly = chest.current > 0 && !CALM;
    last.current = value;
    if (gain <= 0) { _at[1](value); _gain[1](0); _heap[1](null); return; }
    var steps = CALM ? 1 : Math.min(gain, 14);
    function later(ms, f) { timers.push(setTimeout(f, ms)); }
    _gain[1](gain);
    _heap[1](fly ? { all: gain, left: gain } : null);
    for (var i = 1, ms = 30; i <= steps; ms += 45 + i * 4, i++) (function(n) {
      if (fly) later(ms, function() { _heap[1]({ all: gain, left: gain - Math.round(gain * n / steps) }); fx('coin', 'counter'); });
      later(ms + COIN_FLIGHT, function() { _at[1](from + Math.round(gain * n / steps)); playSound('coin'); });
    })(i);
    later(ms + COIN_FLIGHT, function() { _heap[1](null); });
    later(ms + COIN_FLIGHT + 1600, function() { _gain[1](0); });
    return function() { timers.forEach(clearTimeout); };
  }, [value]);
  React.useLayoutEffect(function() { chest.current = waiting; });
  return [_at[0], _gain[0], _heap[0] || (waiting > 0 ? { all: waiting, left: waiting } : null)];
}

// A heap of coins in five sizes: up to this many coins, this many in the picture
var PILE_SIZES = [[30, 5], [60, 11], [100, 20], [150, 32], [Infinity, 48]];

// left: how many are still there. The heap shrinks from the top.
function CoinPile({ coins, left }) {
  var ref = React.useRef(null);
  React.useEffect(function() {
    var ctx = ref.current.getContext('2d'), w = ref.current.width, h = ref.current.height;
    var n = PILE_SIZES.filter(function(p) { return coins < p[0]; })[0][1];
    var show = left === undefined ? n : Math.ceil(n * left / coins);
    ctx.clearRect(0, 0, w, h);
    for (var rest = n, row = 0, wide = Math.ceil(Math.sqrt(2 * n + .25) - .5); rest > 0; row++) {
      var count = Math.min(rest, wide);
      for (var i = 0; i < count && show > 0; i++, show--) {
        var odd = Math.sin((row * 17 + i * 5 + n) * 12.9) * 43758.5; odd -= Math.floor(odd);
        coinAt(Math.round(w / 2 + (i - (count - 1) / 2) * 7 + (odd - .5) * 3), h - 6 - row * 4 + Math.round(odd), odd);
      }
      rest -= count;
      wide--;
    }
    function coinAt(x, y, odd) {
      for (var dy = -2; dy <= 4; dy++) for (var dx = -5; dx <= 5; dx++) {
        var top = dx * dx / 30 + dy * dy / 6 <= 1, side = dx * dx / 30 + (dy - 2) * (dy - 2) / 6 <= 1;
        if (!top && !side) continue;
        var rim = top && dx * dx / 16 + dy * dy / 2.5 > 1;
        ctx.fillStyle = LEVER_GOLD[top ? (rim ? (dx + dy < 0 ? 6 : 5) : odd > .5 ? 4 : 3) : Math.abs(dx) === 5 || dy === 4 ? 1 : dx % 2 ? 3 : 2];
        ctx.fillRect(x + dx, y + dy, 1, 1);
      }
    }
  }, [coins, left]);
  return <canvas id="coin-pile" ref={ref} width="88" height="48" role="img" aria-label="The coins from this chest" />;
}
