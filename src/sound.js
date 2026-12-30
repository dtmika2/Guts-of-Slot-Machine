// Every sound effect of the game, made in the browser. Listen to them in docs/sounds.html.
// Depends on nothing, so that the listening page can use it on its own.
//
//   playSound(name, delay)   plays one of SOUNDS, delay in seconds
//   soundSettings            { muted, music, effects }, volumes from 0 to 1
//   setSound({ ... })        changes them, remembers them and tells everyone ('soundchange' on window)

var SOUND_STANDARD = { muted: false, music: .55, effects: .8 };
var soundSettings = Object.assign({}, SOUND_STANDARD);
try {
  var _saved = JSON.parse(localStorage.getItem('sound') || '{}');
  if (localStorage.getItem('muted') === '1') _saved.muted = true; // from before there were volumes
  localStorage.removeItem('muted');
  Object.assign(soundSettings, _saved);
} catch (e) { /* the choice is just not remembered */ }

function setSound(change) {
  Object.assign(soundSettings, change);
  try { localStorage.setItem('sound', JSON.stringify(soundSettings)); } catch (e) { /* same */ }
  window.dispatchEvent(new Event('soundchange'));
}

// ─── The sounds ─────────────────────────────────────────────────────────────
// A list of layers: [wave, from Hz, to Hz, seconds, volume, starts after, swells for]
// wave: square, triangle, sine, sawtooth, or noise through a filter: low, band, high.

var SOUNDS = {
  // The machine
  // The lever is the voice of the machine: clicks on the way down, a heavy clunk, and the spring. Nothing in it rings, it is heard all the time
  ratchet: [['band', 2700, 1900, .02, .5], ['square', 330, 240, .02, .1]],
  lever:   [['low', 1100, 80, .18, 1.1], ['square', 98, 44, .15, .28], ['band', 2300, 900, .04, .5, .045]],
  award:   [['triangle', 294, 294, .22, .2], ['triangle', 440, 440, .24, .2, .13], ['triangle', 587, 587, .7, .24, .26], ['low', 500, 90, .12, .5, .26]],
  leverBack: [['band', 700, 2300, .2, .25, 0, .1], ['low', 800, 250, .05, .5, .2]],
  pick:    [['band', 2100, 1700, .025, .75], ['square', 420, 380, .03, .13]],
  page:    [['high', 2600, 4200, .06, .25]],
  reel:    [['band', 1500, 1200, .025, .6], ['square', 210, 190, .025, .14]],
  reelStop: [['low', 700, 180, .1, .79], ['triangle', 523, 523, .22, .25, .03], ['triangle', 784, 784, .3, .22, .1]],
  coin:    [['square', 1318, 1318, .04, .13], ['square', 1976, 1976, .09, .13, .03]],

  // Camp and corridors
  setoff:  [['low', 420, 160, .09, .47], ['band', 1300, 700, .12, .11, .02], ['low', 380, 140, .09, .36, .2]],
  step:    [['low', 460, 150, .06, .68], ['band', 1900, 1200, .02, .14]],
  rest:    [['sine', 330, 262, .5, .13, 0, .1], ['sine', 262, 196, .7, .13, .28, .1], ['band', 900, 500, .5, .06, 0, .2]],
  spell:   [['triangle', 262, 262, .16, .28], ['triangle', 330, 330, .16, .28, .08], ['triangle', 494, 494, .2, .28, .16], ['triangle', 659, 659, .45, .26, .24], ['high', 3000, 6000, .5, .07, .1, .2]],
  invisibility: [['sine', 880, 220, .55, .2], ['high', 5200, 1200, .6, .11, 0, .1]],
  bag:     [['low', 800, 300, .09, .95], ['band', 1700, 2600, .1, .38, .06]],
  equip:   [['band', 2600, 1800, .04, .89], ['square', 294, 294, .06, .28, .05], ['square', 440, 440, .1, .28, .11]],
  take:    [['band', 1500, 2100, .07, .8], ['low', 500, 250, .07, 1.19, .06]],
  discard: [['low', 500, 120, .14, 1.01], ['band', 1200, 500, .1, .29, .03]],
  cursed:  [['sawtooth', 98, 92, .9, .18, 0, .12], ['sawtooth', 139, 130, .9, .14, 0, .12], ['sine', 1480, 1397, .7, .05, .15, .2]],

  // Someone or something appears
  door:    [['sawtooth', 62, 98, .55, .09, 0, .2], ['band', 420, 900, .55, .2, 0, .25], ['low', 260, 50, .4, .88, .55]],
  doorman: [['triangle', 196, 196, 1.1, .2], ['triangle', 233, 233, 1.1, .13, .02], ['sine', 98, 98, 1.2, .24], ['band', 2300, 2000, .03, .12]],
  feral:   [['sawtooth', 150, 55, .45, .2], ['square', 71, 48, .5, .13], ['low', 1400, 200, .4, .5]],
  witness: [['sine', 440, 466, 1.3, .13, 0, .3], ['sine', 622, 587, 1.4, .11, .2, .4], ['triangle', 110, 104, 1.5, .18, 0, .3]],
  chest:   [['low', 500, 120, .16, 1.01], ['triangle', 392, 392, .12, .31, .1], ['triangle', 523, 523, .12, .31, .19], ['triangle', 659, 659, .3, .31, .28]],
  glitch:  [['square', 90, 60, .05, .2], ['high', 3000, 1500, .06, .28, .04], ['square', 140, 50, .06, .2, .12], ['high', 1800, 4200, .05, .23, .22]],

  // Fights
  hit:     [['low', 1900, 260, .1, .94], ['square', 190, 70, .1, .2], ['band', 900, 500, .06, .25]],
  first:   [['low', 2200, 400, .06, .63], ['square', 240, 110, .06, .15]],
  spellHit: [['low', 2400, 200, .18, .84], ['square', 220, 55, .16, .18], ['triangle', 988, 330, .3, .18], ['high', 3000, 6000, .25, .08]],
  hurt:    [['low', 900, 120, .16, 1.13], ['square', 110, 45, .18, .28], ['sawtooth', 200, 80, .1, .1]],
  dodge:   [['band', 700, 2600, .13, .9, 0, .05]],
  block:   [['square', 620, 590, .06, .16], ['triangle', 1240, 1180, .22, .25], ['triangle', 1870, 1800, .16, .14], ['band', 3000, 2200, .03, .44]],
  crack:   [['high', 1500, 900, .05, .48], ['band', 2600, 700, .16, .48, .04], ['low', 400, 90, .2, .79, .06], ['triangle', 900, 300, .12, .13, .05]],
  poison:  [['sine', 180, 420, .07, .4], ['sine', 240, 560, .06, .34, .1], ['sine', 160, 380, .08, .36, .19]],
  fear:    [['triangle', 311, 294, .3, .2], ['triangle', 330, 311, .3, .2]],
  dark:    [['sine', 300, 70, .4, .21], ['low', 300, 900, .35, .12, 0, .2]],
  drained: [['triangle', 700, 180, .25, .27], ['sine', 350, 90, .3, .25, .04]],
  win:     [['square', 262, 262, .08, .25], ['square', 330, 330, .08, .25, .09], ['square', 392, 392, .08, .25, .18], ['square', 523, 523, .26, .25, .27]],
  peace:   [['triangle', 392, 392, .25, .3], ['triangle', 330, 330, .4, .3, .18]],
  depth:   [['sine', 131, 65, .9, .27], ['low', 200, 60, .7, .31, 0, .1], ['triangle', 262, 131, .5, .07]],
  death:   [['square', 196, 196, .2, .09], ['square', 185, 185, .2, .09, .22], ['square', 165, 165, .22, .09, .44], ['square', 131, 123, .9, .1, .68], ['sine', 65, 41, 1.5, .34, .68]],

  // What the doormen offer
  guitar:  [['sawtooth', 165, 165, .16, .25], ['sawtooth', 247, 247, .16, .2], ['sawtooth', 196, 196, .16, .25, .17], ['sawtooth', 294, 294, .16, .2, .17], ['sawtooth', 220, 220, .5, .25, .34], ['sawtooth', 330, 330, .5, .2, .34]],
  wrongNote: [['sawtooth', 165, 160, .16, .2], ['sawtooth', 233, 226, .2, .18], ['sawtooth', 175, 98, .6, .21, .2], ['sawtooth', 185, 104, .6, .18, .2]],
  stringSnap: [['triangle', 1400, 300, .12, .36], ['band', 3000, 900, .06, .5]],
  stamp:   [['high', 3200, 2400, .12, .11], ['high', 2400, 3400, .1, .11, .13], ['low', 700, 90, .13, 1.27, .28], ['square', 100, 60, .08, .2, .28]],
  flip:    [['triangle', 2093, 2349, .3, .29], ['square', 2093, 2093, .02, .13, .08], ['square', 2093, 2093, .02, .11, .16], ['square', 2093, 2093, .02, .11, .24], ['band', 2600, 1800, .04, .56, .33]],
  laugh:   [['square', 392, 330, .08, .23], ['square', 370, 311, .08, .23, .12], ['square', 349, 294, .08, .23, .24], ['square', 330, 220, .2, .23, .36]],
  bone:    [['band', 1300, 700, .05, 1.38], ['square', 330, 120, .05, .3], ['band', 2100, 1100, .04, .88, .06]],
  hum:     [['sine', 73, 73, 1, .2, 0, .3], ['sine', 110, 104, 1, .1, 0, .3], ['triangle', 220, 208, .8, .03, .1, .3]],
  mana:    [['sine', 990, 495, .16, .28], ['sine', 740, 370, .2, .27, .1], ['band', 2600, 1800, .03, .32, .28]],
  paper:   [['high', 2200, 4600, .14, .4, 0, .05], ['high', 4000, 2000, .1, .3, .16], ['low', 600, 150, .08, 1, .27]],

  // Compartment and fountain
  lock:    [['band', 3100, 2600, .02, 1], ['square', 700, 650, .02, .15]],
  trap:    [['high', 1800, 900, .04, .34], ['low', 1500, 70, .3, 1.07, .02], ['square', 85, 40, .25, .2, .02], ['band', 1200, 300, .5, .13, .1]],
  spring:  [['triangle', 330, 990, .12, .36], ['band', 2000, 3400, .06, .56], ['triangle', 784, 784, .1, .27, .13], ['triangle', 1047, 1047, .25, .27, .21]],
  water:   [['sine', 520, 900, .07, .24], ['sine', 430, 760, .07, .24, .16], ['sine', 610, 1050, .06, .2, .29], ['low', 700, 1200, .9, .2, 0, .3], ['sine', 480, 850, .07, .24, .47], ['sine', 560, 980, .06, .2, .64]],
  heal:    [['sine', 330, 330, .2, .21], ['sine', 415, 415, .2, .21, .1], ['sine', 494, 494, .2, .21, .2], ['sine', 659, 659, .5, .21, .3]],
  sour:    [['sine', 440, 415, .25, .19], ['sine', 330, 233, .5, .2, .15], ['triangle', 466, 220, .5, .09, .15]],

  // Shared with the intro
  insert:  playIntroCoin,
};

// The same sound again within this many seconds is left out
var SOUND_GAP = { doorman: 1.5, step: .07, ratchet: .02 }; // doorman: he is announced when he steps out of the dark and again when the scene changes

// Noise that holds every value for a few samples sounds like an old console
function _noise(ctx) {
  if (ctx.crunch) return ctx.crunch;
  var buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), data = buffer.getChannelData(0), v = 0;
  for (var i = 0; i < data.length; i++) { if (i % 5 === 0) v = Math.random() * 2 - 1; data[i] = v; }
  return ctx.crunch = buffer;
}

function _layer(ctx, out, l, when, pitch) {
  var t = when + (l[5] || 0), end = t + l[3], gain = ctx.createGain(), noise = { low: 1, band: 1, high: 1 }[l[0]], source, tune;
  if (noise) {
    var filter = ctx.createBiquadFilter();
    source = ctx.createBufferSource(); source.buffer = _noise(ctx); source.loop = true;
    filter.type = l[0] + 'pass'; filter.Q.value = l[0] === 'band' ? 2 : .7;
    source.connect(filter).connect(gain); tune = filter.frequency;
  } else {
    source = ctx.createOscillator(); source.type = l[0];
    source.connect(gain); tune = source.frequency;
  }
  tune.setValueAtTime(l[1] * pitch, t);
  tune.exponentialRampToValueAtTime(l[2] * pitch, end);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(l[4], t + (l[6] || .004));
  gain.gain.exponentialRampToValueAtTime(.0005, end);
  gain.connect(out);
  if (noise) source.start(t, Math.random() * .9); else source.start(t);
  source.stop(end + .02);
}

function renderSound(ctx, out, name, when) {
  var s = SOUNDS[name];
  if (typeof s === 'function') return s(ctx, out, when);
  var pitch = 1 + (Math.random() - .5) * .06; // never exactly the same twice
  s.forEach(function(l) { _layer(ctx, out, l, when, pitch); });
}

// Browsers block sound until the first click, so the player starts with the first sound after it
var _speaker = null, _played = {};
function playSound(name, delay) {
  if (soundSettings.muted || !soundSettings.effects) return;
  var Ctx = window.AudioContext || window.webkitAudioContext, asked = performance.now(), at = asked / 1000 + (delay || 0);
  if (!Ctx || at - _played[name] < (SOUND_GAP[name] || .04)) return;
  _played[name] = at;
  if (!_speaker) {
    var ctx = new Ctx(), out = ctx.createGain(), limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -9; limit.ratio.value = 12; limit.attack.value = .002; limit.release.value = .12;
    out.connect(limit).connect(ctx.destination);
    _speaker = { ctx: ctx, out: out };
  }
  _speaker.out.gain.value = soundSettings.effects;
  function play() { renderSound(_speaker.ctx, _speaker.out, name, _speaker.ctx.currentTime + .005 + (delay || 0)); }
  if (_speaker.ctx.state === 'running') play();
  else _speaker.ctx.resume().then(function() { if (performance.now() - asked < 300) play(); }, function() {}); // too late is worse than never
}
window.addEventListener('soundchange', function() { if (_speaker) _speaker.out.gain.value = soundSettings.muted ? 0 : soundSettings.effects; });

// On a phone only a touch can start the sound, and nothing is heard while the player is away
function _wakeSpeaker() { if (_speaker && _speaker.ctx.state !== 'running' && !isAway()) _speaker.ctx.resume().catch(function() {}); }
if (window.isAway) {
  document.addEventListener('touchend', _wakeSpeaker);
  window.addEventListener('awaychange', function() { if (_speaker && isAway()) _speaker.ctx.suspend(); else _wakeSpeaker(); });
}

// ─── Sounds of the intro ────────────────────────────────────────────────────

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
