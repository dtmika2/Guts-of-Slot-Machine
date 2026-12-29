// Depends on: React (global UMD), Stage.jsx (useStageFit), SystemButtons.jsx, coin.js, PictureEffects.jsx (CALM, preload)
// The slide show before the very first game. Story and storyboard: docs/intro.md
// It plays once per browser. Add ?intro to the address to see it again.

// One line per picture, in order. zoom: [from, to], towards spot. over: lies on the picture before it like a double exposure.
// lines: the story, as [ms after the picture starts, text, start and end in Voice.mp3 in seconds]. They stay until the next ones, [] ends them.
// drum: a deep beat instead of the voice.
// flash: a short flash of light with this strength. Keep it below .35, and at least half a second between two.
var INTRO_SHOTS = [
  { art: 'the initial offer', lines: [[500, 'An ancient deity offered you a game.', .04, 2.75], [3700, 'The stake was your life.', 3.27, 5.1]], ms: 5700, fade: 1000, zoom: [1, 1.16], spot: '63% 50%' },
  // Playing, faster and faster, and closer and closer to the light
  { art: 'roll of person playing', lines: [[100, 'You played.', 5.79, 6.6], [1150, 'And played.', 7.19, 8.13], [2150, 'And played.', 8.77, 10.05]], ms: 950, fade: 400, zoom: [1, 1.1], spot: '50% 32%' },
  { art: 'roll of person playing 2', ms: 720, fade: 90, zoom: [1.1, 1.2], spot: '50% 32%' },
  { art: 'roll of person playing 3', ms: 600, fade: 90, zoom: [1.2, 1.32], spot: '50% 32%' },
  { art: 'roll of person playing 4', ms: 530, fade: 90, zoom: [1.32, 1.46], spot: '50% 32%' },
  { art: 'roll of person playing 5', ms: 530, fade: 90, zoom: [1.46, 1.62], spot: '50% 32%' },
  { art: 'becoming tired', lines: [[150, 'Until the play...', 10.97, 12.3], [1650, 'drained you.', 12.46, 14.05]], ms: 1550, fade: 350, zoom: [1.08, 1.04], spot: '45% 50%' },
  { art: 'fallen asleep into despair', ms: 2200, fade: 600, zoom: [1.04, 1], spot: '50% 60%' },
  // Waking up somewhere else
  { art: 'Way to castle', lines: [[350, 'You woke up in an unfamiliar place,', 14.6, 16.95], [3000, 'until you realised...', 17.28, 18.6]], ms: 4500, fade: 800, zoom: [1, 1.03], spot: '27% 20%' },
  { art: 'Castle is actually a casino tomb', lines: [[150, 'You are inside of the machine!', 18.89, 20.7]], ms: 2500, fade: 450, zoom: [1, 1.1], spot: '56% 38%' },
  // Exploring against playing: uneven on purpose, faster and closer until it breaks
  { art: 'exploration against play intense overlap8', lines: [[250, 'You are the driving force behind the reels.', 21.03, 23.8]], ms: 900, fade: 500, zoom: [1, 1.07], spot: '50% 50%' },
  { art: 'exploration against play intense overlap4', ms: 420, fade: 300, zoom: [1, 1.06], spot: '50% 65%', over: true },
  { art: 'exploration against play intense overlap9', ms: 640, fade: 260, zoom: [1, 1.06], spot: '50% 50%' },
  { art: 'exploration against play intense overlap11', ms: 460, fade: 200, zoom: [1, 1.06], spot: '52% 35%' },
  { art: 'exploration against play intense overlap', ms: 340, fade: 160, zoom: [1, 1.06], spot: '50% 45%', over: true },
  { art: 'exploration against play intense overlap5', ms: 300, fade: 120, zoom: [1, 1.08], spot: '50% 50%', over: true },
  { art: 'exploration against play intense overlap10', ms: 480, fade: 150, zoom: [1, 1.08], spot: '50% 45%' },
  { art: 'exploration against play intense overlap2', ms: 360, fade: 90, zoom: [1, 1.1], spot: '50% 48%', over: true, flash: .14 },
  { art: 'exploration against play intense overlap7', lines: [[150, 'Every step you take spins the slots.', 24.17, 26.8]], ms: 420, fade: 120, zoom: [1.05, 1.13], spot: '40% 40%' },
  { art: 'exploration against play intense overlap', ms: 240, fade: 60, zoom: [1.1, 1.16], spot: '30% 45%' },
  { art: 'exploration against play intense overlap5', ms: 260, fade: 60, zoom: [1.1, 1.18], spot: '50% 50%', over: true, flash: .18 },
  { art: 'exploration against play intense overlap12', ms: 340, fade: 90, zoom: [1.1, 1.18], spot: '50% 25%' },
  { art: 'exploration against play intense overlap4', ms: 220, fade: 60, zoom: [1.2, 1.26], spot: '50% 30%', over: true },
  { art: 'exploration against play intense overlap2', ms: 240, fade: 60, zoom: [1.15, 1.25], spot: '50% 48%', over: true, flash: .22 },
  { art: 'exploration against play intense overlap6', ms: 320, fade: 70, zoom: [1.15, 1.25], spot: '50% 20%' },
  { art: 'exploration against play intense overlap8', ms: 220, fade: 50, zoom: [1.5, 1.6], spot: '52% 45%' },
  { art: 'exploration against play intense overlap5', ms: 220, fade: 50, zoom: [1.3, 1.4], spot: '50% 48%', flash: .26 },
  { art: 'exploration against play intense overlap12', ms: 220, fade: 50, zoom: [1.6, 1.72], spot: '50% 14%' },
  { art: 'exploration against play intense overlap', ms: 220, fade: 50, zoom: [1.4, 1.5], spot: '30% 45%', over: true },
  { art: 'exploration against play intense overlap2', ms: 440, fade: 50, zoom: [1.4, 1.9], spot: '50% 48%', flash: .32 },
  // The machine gets its result
  { art: 'dying 1', lines: [[600, 'And when you die...', 27.18, 28.2]], ms: 1000, fade: 250, zoom: [1.08, 1.03], spot: '55% 50%' },
  { art: 'dying 2', ms: 1500, fade: 500, zoom: [1.03, 1], spot: '50% 60%' },
  { art: 'exploration against play intense overlap3', lines: [[300, '...somebody wins.', 28.73, 30.0]], ms: 2000, fade: 500, zoom: [1, 1.5], spot: '50% 40%' },
  { page: <h1>Guts of Slot Machine</h1>, lines: [], drum: true, ms: 3000, fade: 90 },
  { page: <p>Reach the furthest depths, be a good hero and earn the human some spin coins.</p>, lines: [[500, '', 32.46, 37.14]], ms: 6000, fade: 800 },
].filter(function(shot) { return !CALM || shot.lines || shot.ms > 700; }); // no quick cuts with reduced motion
if (CALM) INTRO_SHOTS.forEach(function(shot) { // so every picture has to wait for its own lines
  shot.ms = (shot.lines || []).reduce(function(ms, l) { return Math.max(ms, l[0] + (l[3] - l[2]) * 1000 + 200); }, Math.max(1500, shot.ms));
});
var INTRO_READY = Math.min(8, INTRO_SHOTS.length); // starts when this many pictures are loaded, the rest follows meanwhile

function introArt(shot) { return 'Assets/Intro/' + shot.art + '.png'; }

// ─── Sound ───
// Browsers only allow sound after a click, that is why the intro starts with a coin.
var introVoice = null, introMusic = null; // decoded sounds. If one is missing, the intro does without it
var INTRO_MUSIC_LOUD = 4; // the recording is very quiet

function loadIntroSounds(done) {
  function load(file) {
    return fetch('Assets/Intro/' + file).then(function(r) { return r.arrayBuffer(); })
      .then(function(data) { return new OfflineAudioContext(2, 44100, 44100).decodeAudioData(data); }).catch(function() { return null; });
  }
  Promise.all([load('Voice.mp3'), load('Background.aac')]).then(function(all) { introVoice = all[0]; introMusic = all[1]; done(); });
}

// Lies under the whole intro. Returns its volume, so that it can fade out on the last slide
function playIntroMusic(ctx, out) {
  var source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = introMusic;
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(INTRO_MUSIC_LOUD, ctx.currentTime + 1);
  source.connect(gain).connect(out);
  source.start();
  return gain.gain;
}

function playIntroLine(ctx, out, when, from, to) {
  var source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = introVoice;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(1, when + .02);
  gain.gain.setValueAtTime(1, when + to - from - .06);
  gain.gain.linearRampToValueAtTime(0, when + to - from);
  source.connect(gain).connect(out);
  source.start(when, from, to - from);
}

// The coin hits the slot, then rattles down inside the machine
function playIntroCoin(ctx, out, when) {
  [[0, 1, .5], [.21, .7, .3], [.33, .45, .22], [.42, .3, .18], [.49, .2, .3]].forEach(function(hit, n) { // seconds, volume, length
    [2310, 3870, 5230, 7110].forEach(function(hz, i) {
      var tone = ctx.createOscillator(), gain = ctx.createGain(), t = when + hit[0];
      tone.frequency.value = hz * (1 - n * .04);
      gain.gain.setValueAtTime(.16 * hit[1] / (i + 1), t);
      gain.gain.exponentialRampToValueAtTime(.0001, t + hit[2] / (1 + i * .4));
      tone.connect(gain).connect(out);
      tone.start(t); tone.stop(t + hit[2]);
    });
  });
}

// One deep drum with a skin that slackens, a short thud of noise, and an echo that dies away
function playIntroDrum(ctx, out, when) {
  var bus = ctx.createGain(), echo = ctx.createDelay(1), back = ctx.createGain();
  echo.delayTime.value = .46; back.gain.value = .32; bus.gain.value = .78;
  bus.connect(out); bus.connect(echo); echo.connect(back).connect(echo); back.connect(out);
  [[95, 38, .85, 1.5], [170, 62, .3, .5]].forEach(function(d) { // from Hz, to Hz, volume, seconds
    var skin = ctx.createOscillator(), gain = ctx.createGain();
    skin.frequency.setValueAtTime(d[0], when);
    skin.frequency.exponentialRampToValueAtTime(d[1], when + .16);
    gain.gain.setValueAtTime(d[2], when);
    gain.gain.exponentialRampToValueAtTime(.001, when + d[3]);
    skin.connect(gain).connect(bus);
    skin.start(when); skin.stop(when + d[3]);
  });
  var noise = ctx.createBuffer(1, ctx.sampleRate * .1, ctx.sampleRate), data = noise.getChannelData(0);
  for (var i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 4);
  var thud = ctx.createBufferSource(), low = ctx.createBiquadFilter(), soft = ctx.createGain();
  thud.buffer = noise; low.type = 'lowpass'; low.frequency.value = 700; soft.gain.value = .5;
  thud.connect(low).connect(soft).connect(bus);
  thud.start(when);
}

function introWanted() {
  if (/[?&]intro\b/.test(location.search)) return true;
  try { return !localStorage.getItem('intro-seen'); } catch (e) { return false; }
}

var INTRO_IDLE = 1000; // ms
function Intro({ onDone }) {
  var stage = useStageFit(), began = React.useRef(0);
  var _loaded = React.useState({}), _at = React.useState(-1), _bye = React.useState(false), _go = React.useState(false), _heard = React.useState(false), sound = React.useRef(null);
  var loaded = _loaded[0], at = _at[0], bye = _bye[0], go = _go[0];
  var muted = useMuted();
  var ready = 0; // pictures loaded without a gap, from the first one on
  while (ready < INTRO_SHOTS.length && loaded[ready]) ready++;

  React.useEffect(function() {
    var alive = true;
    INTRO_SHOTS.forEach(function(shot, i) {
      function done() { if (alive) _loaded[1](function(old) { return Object.assign({}, old, { [i]: true }); }); }
      if (!shot.art) return done();
      var img = new Image();
      img.src = introArt(shot);
      img.decode().then(done, done); // a missing picture must not stop the show
    });
    preload(['Assets/Camp.png']);
    loadIntroSounds(function() { if (alive) _heard[1](true); });
    return function() { alive = false; if (sound.current) sound.current.ctx.close(); };
  }, []);

  // Once the coin is in, the buttons and the mouse pointer leave after a second without input
  var _paid = React.useState(false), _idle = React.useState(false), paid = _paid[0];
  React.useEffect(function() {
    if (!paid) return;
    var timer, last = '';
    function awake(e) {
      // Browsers also report a move when only the picture under a resting mouse has changed
      if (e && e.type === 'pointermove') { if (last === e.screenX + ',' + e.screenY) return; last = e.screenX + ',' + e.screenY; }
      clearTimeout(timer);
      _idle[1](false);
      timer = setTimeout(function() { _idle[1](true); }, INTRO_IDLE);
    }
    var events = ['pointermove', 'pointerdown', 'keydown'];
    events.forEach(function(n) { document.addEventListener(n, awake); });
    awake();
    return function() { clearTimeout(timer); events.forEach(function(n) { document.removeEventListener(n, awake); }); };
  }, [paid]);

  // The coin keeps the very first version of this function, so it must not read state
  function insert() {
    _paid[1](true);
    var ctx = new (window.AudioContext || window.webkitAudioContext)(), out = ctx.createGain(), mute = ctx.createGain();
    out.connect(mute).connect(ctx.destination);
    mute.gain.value = soundMuted ? 0 : 1;
    ctx.resume();
    sound.current = { ctx: ctx, out: out, mute: mute.gain };
    playIntroCoin(ctx, out, ctx.currentTime + (COIN_GLIDE + COIN_PUSH / 2) / 1000);
  }
  function start() {
    if (introMusic) sound.current.music = playIntroMusic(sound.current.ctx, sound.current.out);
    _go[1](true);
  }
  // On a touch screen only letting go counts as a click, and by then the coin may already be falling
  function wake() { if (sound.current) sound.current.ctx.resume(); }

  React.useEffect(function() { if (sound.current) sound.current.mute.value = muted ? 0 : 1; }, [muted]);

  // The voice and the drum start together with their picture
  React.useEffect(function() {
    if (at < 0 || !sound.current) return;
    var ctx = sound.current.ctx, out = sound.current.out, now = ctx.currentTime + .02;
    if (introVoice) (INTRO_SHOTS[at].lines || []).forEach(function(l) { playIntroLine(ctx, out, now + l[0] / 1000, l[2], l[3]); });
    if (INTRO_SHOTS[at].drum) playIntroDrum(ctx, out, now);
    if (at === INTRO_SHOTS.length - 1 && sound.current.music) sound.current.music.setTargetAtTime(0, now + INTRO_SHOTS[at].ms / 1000 - 2.5, .8);
  }, [at]);

  // On to the next picture when the time is up and it is loaded
  React.useEffect(function() {
    if (bye || !go || (at < INTRO_SHOTS.length - 1 && ready < at + 2)) return;
    var left = at < 0 ? 0 : began.current + INTRO_SHOTS[at].ms - performance.now();
    var timer = setTimeout(function() {
      began.current = performance.now();
      if (at < INTRO_SHOTS.length - 1) _at[1](at + 1); else _bye[1](true);
    }, Math.max(0, left));
    return function() { clearTimeout(timer); };
  }, [at, ready, bye, go]);

  React.useEffect(function() {
    if (!bye) return;
    if (sound.current) sound.current.out.gain.setTargetAtTime(0, sound.current.ctx.currentTime, .12);
    try { localStorage.setItem('intro-seen', '1'); } catch (e) { /* it simply plays again next time */ }
    var timer = setTimeout(onDone, 600);
    return function() { clearTimeout(timer); };
  }, [bye]);

  function skip() { _bye[1](true); }
  React.useEffect(function() {
    function onKey(e) { if (e.key === 'Escape') skip(); }
    document.addEventListener('keydown', onKey);
    return function() { document.removeEventListener('keydown', onKey); };
  }, []);

  var said = {};
  for (var t = 0; t <= at; t++) if (INTRO_SHOTS[t].lines) said = INTRO_SHOTS[t];
  var lines = (said.lines || []).filter(function(l) { return l[1]; });

  return (
    <div id="intro" ref={stage} className={(bye ? 'bye' : '') + (_idle[0] ? ' idle' : '')}>
      {INTRO_SHOTS.map(function(shot, i) {
        var cls = 'shot' + (i <= at ? ' on' : '') + (shot.over ? ' over' : ''), style = { transitionDuration: shot.fade + 'ms' };
        if (shot.page) return <div key={i} className={cls + ' page'} style={style}>{shot.page}</div>;
        // Keeps zooming at the same speed while the next picture fades in
        var time = shot.ms + 900, from = shot.zoom[0], to = from + (shot.zoom[1] - from) * time / shot.ms;
        Object.assign(style, { '--from': from, '--to': to, transformOrigin: shot.spot, animationDuration: time + 'ms' });
        return <div key={i} className={cls} style={style}>{i < ready && <img src={introArt(shot)} alt="" />}</div>;
      })}
      {at >= 0 && INTRO_SHOTS[at].flash && <i key={at} className="flash" style={{ '--peak': INTRO_SHOTS[at].flash }} />}
      <p id="intro-text" className={lines.length ? 'on' : ''} aria-live="polite">
        {lines.map(function(l) { return <span key={said.art + l[0]} style={{ animationDelay: l[0] + 'ms' }}>{l[1] + ' '}</span>; })}
      </p>
      {at < 1 && _heard[0] && ready >= INTRO_READY && <IntroCoin gone={go} onInsert={insert} onDone={start} onPointerUp={wake} />}
      <SystemButtons />
      <button type="button" id="btn-skip-intro" onClick={skip}>Skip</button>
    </div>
  );
}

// A slot in the dark, a coin, and what to do with it
function IntroCoin({ gone, onInsert, onDone, onPointerUp }) {
  var buttonRef = React.useRef(null), canvasRef = React.useRef(null);
  React.useEffect(function() { return makeCoin(buttonRef.current, canvasRef.current, onInsert, onDone); }, []);
  return (
    <button type="button" id="btn-start-intro" ref={buttonRef} className={gone ? 'gone' : ''} onPointerUp={onPointerUp}>
      <canvas ref={canvasRef} aria-hidden="true" />
      Insert a coin
    </button>
  );
}
