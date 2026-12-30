// Depends on: React (global UMD), sound.js
// Effects that play on top of the big picture while it changes from one image to another.
//
// PictureEffect kinds:
//   glitch  : a short flicker of the corridor before you walk on
//   chest   : corridor dissolves into big pixels, a chest appears
//   feral   : corridor tears apart, a feral threat appears
//   witness : corridor pulses in pure black and white, a witness appears
//   door    : into the doorway until it is black, then the doorman steps out of the dark
//   drink   : ripples in the fountain
// sound: what you hear when the new picture arrives, or at once if there is no new picture

var CALM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── Where the subject sits in a picture ────────────────────────────────────
// wide: position in the wide scene. card: position in the tall card. Everything else is centred.
// plate: 'right' if the text plate would cover a face in its usual place on the left.

var FOCUS = {
  'Moose.png':                     { card: '80% 50%' },
  'The thing behind the wall.png': { card: '100% 50%' },
  'demonic bureaucrat.png':        { card: '60% 50%' },
  'Imp casino owner.png':          { card: '51% 50%', wide: '50% 6%' },
  'Toll Collector.png':            { card: '38% 50%', plate: 'right' },
  'Pope 6.png':                    { card: '80% 50%' },
  'Worm 3.png':                    { card: '88% 50%' },
  'SP.png':                        { card: '56% 50%', wide: '50% 25%' },
  'Camp.png':                      { wide: '50% 70%' },
  'SP 2.png':                      { plate: 'right' },
  'Blob 3.png':                    { plate: 'right' },
  'Pope.png':                      { plate: 'right' },
  'Pope 4.png':                    { plate: 'right' },
  'Big Headed boy no one likes.png': { plate: 'right' },
  'Cowboy Yeehaa Boots.png':       { card: '60% 60%' },
  'Chipped Blade.png':             { card: '35% 50%' },
};

// Where the way leads on in the door pictures, and where the water is in the fountain pictures. In percent of the wide scene.
var DOORWAYS = { 'Door.png': [80, 36], 'Door 1.png': [70, 40], 'Door 2.png': [75, 40], 'Door 3.png': [80, 38], 'Door 4.png': [68, 40] };
var BASINS = { 'Fountain.png': [55, 73], 'Fountain 1.png': [55, 66], 'Fountain 2.png': [51, 76], 'Fountain 3.png': [50, 76], 'Fountain 4.png': [51, 68] };
function spotOf(table, src) { return table[String(src).split('/').pop()] || [50, 50]; }

function focusOf(src) {
  return Object.assign({ wide: '50% 30%', card: '50% 50%' }, FOCUS[String(src).split('/').pop()]);
}

function preload(list) {
  list.forEach(function(src) { if (src) { var img = new Image(); img.src = pic(src); } });
}

// ─── Pixel effects ──────────────────────────────────────────────────────────

function applyPixelate(d, w, h, t) {
  var size = Math.max(2, Math.round(2 + t * 24)); // 2..26
  for (var y = 0; y < h; y += size) {
    for (var x = 0; x < w; x += size) {
      var r = 0, g = 0, b = 0, n = 0, dx, dy, i;
      for (dy = 0; dy < size && y + dy < h; dy++) {
        for (dx = 0; dx < size && x + dx < w; dx++) {
          i = ((y + dy) * w + x + dx) * 4;
          r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
        }
      }
      r /= n; g /= n; b /= n;
      for (dy = 0; dy < size && y + dy < h; dy++) {
        for (dx = 0; dx < size && x + dx < w; dx++) {
          i = ((y + dy) * w + x + dx) * 4;
          d[i] = r; d[i + 1] = g; d[i + 2] = b;
        }
      }
    }
  }
}

function applyGlitch(d, w, h, t) {
  var val = Math.round(t * 100);
  if (val < 2) return;
  var slices = Math.max(1, Math.floor(val / 5));
  for (var s = 0; s < slices; s++) {
    var y0 = Math.floor(Math.random() * h);
    var slH = Math.floor(Math.random() * 15) + 2;
    var shift = Math.floor((Math.random() - 0.5) * val * 1.5);
    for (var y = y0; y < Math.min(y0 + slH, h); y++) {
      var row = d.slice(y * w * 4, (y + 1) * w * 4);
      for (var x = 0; x < w; x++) {
        var from = (((x + shift) % w + w) % w) * 4, to = (y * w + x) * 4;
        d[to] = row[from]; d[to + 1] = row[from + 1]; d[to + 2] = row[from + 2];
      }
    }
  }
  // The red channel slips sideways
  var slip = Math.max(1, Math.floor(val / 8)), orig = new Uint8ClampedArray(d);
  for (var cy = 0; cy < h; cy++) {
    for (var cx = 0; cx < w; cx++) d[(cy * w + cx) * 4] = orig[(cy * w + Math.min(w - 1, cx + slip)) * 4];
  }
}

// Everything brighter than the threshold turns white, the rest black
function applyThreshold(d, w, h, strength, threshold) {
  for (var i = 0; i < d.length; i += 4) {
    var v = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255 > threshold ? 215 : 12;
    d[i]     += (v - d[i])     * strength;
    d[i + 1] += (v - d[i + 1]) * strength;
    d[i + 2] += (v - d[i + 2]) * strength;
  }
}

// Rings run outwards from the middle of the water, at: [x, y] in percent
function applyRipple(d, w, h, t, at) {
  var cx = w * at[0] / 100, cy = h * at[1] / 100, rx = Math.round(w * .2), ry = Math.round(h * .13), copy = new Uint8ClampedArray(d);
  for (var y = Math.max(0, Math.round(cy - ry)); y < Math.min(h, cy + ry); y++) {
    for (var x = Math.max(0, Math.round(cx - rx)); x < Math.min(w, cx + rx); x++) {
      var far = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (far > 1) continue;
      var push = Math.round(Math.sin(far * 16 - t * 22) * 5 * Math.sin(t * Math.PI) * (1 - far)) * 2;
      var fx = Math.max(0, Math.min(w - 1, x + push)), fy = Math.max(0, Math.min(h - 1, y + (push >> 1)));
      var from = (fy * w + fx) * 4, to = (y * w + x) * 4;
      d[to] = copy[from]; d[to + 1] = copy[from + 1]; d[to + 2] = copy[from + 2];
    }
  }
}

// ─── Timelines: what to draw after `ms` milliseconds. null means finished. ──

var EFFECTS = {
  glitch: function(ms) {
    return ms < 560 ? { fn: applyGlitch, t: 0.18 * (ms < 320 ? ms / 320 : 1 - (ms - 320) / 240) } : null;
  },
  chest: function(ms) { return _halfAndHalf(ms, applyPixelate); },
  feral: function(ms) { return _halfAndHalf(ms, applyGlitch); },
  witness: function(ms) {
    if (ms < 300) return {};
    if (ms < 2300) return { fn: applyThreshold, t: 1, extra: 0.5 + 0.32 * Math.sin((ms - 300) / 2000 * 6 * Math.PI) };
    if (ms < 3300) return { arrived: true, fn: applyThreshold, t: 1 - (ms - 2300) / 1000, extra: 0.5 + 0.32 * Math.sin((ms - 2300) / 1000 * 3 * Math.PI) };
    return null;
  },
  // zoom: towards the doorway. light: 0 is black
  door: function(ms) {
    var p = ms / 1200;
    if (p < 1) return { zoom: 1 + 1.6 * p * p, light: 1 - Math.max(0, p - .35) / .65 };
    return ms < 2000 ? { arrived: true, light: (ms - 1200) / 800 } : null;
  },
  drink: function(ms) { return ms < 1100 ? { fn: applyRipple, t: ms / 1100 } : null; },
};
function _halfAndHalf(ms, fn) {
  return ms < 1000 ? { fn: fn, t: ms / 1000 } : ms < 2000 ? { arrived: true, fn: fn, t: 2 - ms / 1000 } : null;
}

// Same crop as object-fit: cover with the wide focus point, so the canvas lines up with the picture under it
function _drawCover(canvas, img, zoom, spot) {
  var cw = canvas.width, ch = canvas.height, scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
  var w = img.naturalWidth * scale, h = img.naturalHeight * scale, at = focusOf(img.dataset.src).wide.split(' ').map(parseFloat);
  var z = zoom || 1, x = cw * spot[0] / 100, y = ch * spot[1] / 100;
  canvas.getContext('2d').drawImage(img, x + ((cw - w) * at[0] / 100 - x) * z, y + ((ch - h) * at[1] / 100 - y) * z, w * z, h * z);
}

// tone: 'gold' if the new picture will be shown in gold
function PictureEffect({ kind, from, to, onDone, sound, tone }) {
  var canvasRef = React.useRef(null);

  React.useEffect(function() {
    var canvas = canvasRef.current, ctx = canvas.getContext('2d', { willReadFrequently: true });
    var frame, start = null, over = false, waiting = to ? 2 : 1;
    var spot = kind === 'door' ? spotOf(DOORWAYS, from) : kind === 'drink' ? spotOf(BASINS, from) : [50, 50];
    function arrive() { if (sound) playSound(sound); sound = null; }
    canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight;

    function finish() { if (!over) { over = true; arrive(); onDone(); } }
    function load(src) {
      var img = new Image();
      img.dataset.src = src;
      img.onload = img.onerror = function() { if (--waiting === 0) { if (CALM) finish(); else frame = requestAnimationFrame(draw); } };
      img.src = pic(src);
      return img;
    }
    var a = load(from), b = to ? load(to) : a;

    function draw(now) {
      if (over) return;
      if (start === null) start = now;
      var step = EFFECTS[kind](now - start), img = step && step.arrived ? b : a;
      if (!step || !img.naturalWidth) { finish(); return; }
      if (step.arrived || !to) arrive();
      canvas.style.filter = step.arrived && tone === 'gold' ? 'url(#gold)' : '';
      _drawCover(canvas, img, step.zoom, spot);
      if (step.light < 1) { ctx.fillStyle = 'rgba(10, 9, 8, ' + (1 - step.light) + ')'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      if (step.fn && step.t > 0.015) {
        var data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        step.fn(data.data, canvas.width, canvas.height, step.t, step.extra || spot);
        ctx.putImageData(data, 0, 0);
      }
      frame = requestAnimationFrame(draw);
    }
    return function() { over = true; cancelAnimationFrame(frame); };
  }, []);

  return <canvas id="picture-effect" ref={canvasRef} aria-hidden="true" />;
}

// ─── The card spins like a reel before it stops on what you found ───────────
// Returns the picture to show while it spins, or null once it has stopped. A new key starts a new spin.

var REEL = ['Sandals', 'Lantern', 'Tooth Necklace', 'Turtle Shell', 'Boxer Gloves', 'Lighter', 'Shovel'];

function useReel(key) {
  var _r = React.useState({ key: null, at: 0 });
  var reel = _r[0], setReel = _r[1];
  var at = reel.key === key ? reel.at : 0;
  React.useEffect(function() {
    if (!key || CALM) return;
    var timer, n = 0;
    (function next() {
      playSound(n < REEL.length ? 'reel' : 'reelStop');
      setReel({ key: key, at: n });
      if (n < REEL.length) timer = setTimeout(next, 70 + ++n * 16);
    })();
    return function() { clearTimeout(timer); };
  }, [key]);
  return key && !CALM && at < REEL.length ? 'Assets/Loot/' + REEL[at] + '.png' : null;
}
