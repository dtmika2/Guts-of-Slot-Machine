// The coin that starts the game, drawn like the lever: pixel art on a small canvas, shown at twice the size.
// Depends on: lever.js (LEVER_GOLD)
var COIN_W = 320, COIN_H = 250, COIN_R = 26;
var COIN_SLOT = { x: 160, y: 64 }, COIN_HOME = { x: 160, y: 192 }; // middle of the slot, and where the coin waits

// The skull on the coin: half its width in each row, from the crown down to the chin
var COIN_SKULL = [5, 8, 10, 11, 12, 13, 13, 14, 14, 14, 14, 14, 14, 14, 13, 13, 13, 12, 13, 13, 12, 10, 8, 8, 8, 8, 8, 8, 7, 7, 6, 4], COIN_SKULL_TOP = -17;
// Brightness of the skull at a point of the coin, or null next to it. Light comes from the top left.
function coinSkull(u, y) {
  u = Math.round(u);
  function inside(px, py) { var w = COIN_SKULL[py - COIN_SKULL_TOP]; return w !== undefined && Math.abs(px) <= w; }
  if (!inside(u, y)) return inside(u - 1, y - 1) || inside(u - 2, y - 2) ? 1 : inside(u + 1, y) || inside(u, y + 1) ? 2 : null; // its shadow on the coin
  var side = Math.abs(u);
  // Eye sockets, lower on the outside, with a little light on the lower rim
  var eye = Math.hypot((side - 6.5) / 4.7, (y + 1 - (side - 6.5) * .28) / 4.3);
  if (eye < 1) return y > 0 && eye > .72 ? 1.7 : eye > .8 ? .9 : 0;
  if (y >= 4 && y <= 8 && side <= (y - 3) * .75 && !(y === 8 && side === 0)) return y === 8 ? 1.2 : .2; // nose
  if (y >= 9 && side <= 7) { // teeth, two rows
    if (y === 11) return .8;
    if (y < 14 && side % 3 === 2) return 1.3;
    if (y < 14) return 6.3 - (u + 7) * .1 - (y === 10 || y === 13 ? .7 : 0);
  }
  var tone = 5.5 - u / 14 * 1.3 - (y + 5) / 14 * .8;
  tone += 1.3 * Math.max(0, 1 - Math.hypot(u + 5, y + 11) / 6);           // shine on the forehead
  if (eye < 1.28) tone += y < -2 ? (u < 0 ? 1 : .6) : -.7;                   // brow above the eyes, shade below
  if (side > 10 && y > -7 && y < -1) tone -= 1.1;                           // temples
  if (side > 6 && y > 4) tone -= 1.5;                                       // hollow cheeks
  if (!inside(u + 1, y) || !inside(u, y + 1)) tone -= 1.5;
  if ([[5, -16], [5, -15], [4, -14], [5, -13], [6, -12], [5, -11], [4, -10], [7, -11], [8, -10]].some(function(c) { return c[0] === u && c[1] === y; })) tone = 1.8; // an old crack
  return tone;
}

// Only the skull, for the death screen. The background stays see-through.
var SKULL_W = 31, SKULL_H = 34;
function drawSkull(canvas) {
  canvas.width = SKULL_W; canvas.height = SKULL_H;
  var ctx = canvas.getContext('2d'), bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (var y = 0; y < SKULL_H; y++) for (var x = 0; x < SKULL_W; x++) {
    var u = x - 15, v = y + COIN_SKULL_TOP - 1, w = COIN_SKULL[v - COIN_SKULL_TOP];
    if (w === undefined || Math.abs(u) > w) continue;
    var tone = coinSkull(u, v), low = Math.floor(tone);
    ctx.fillStyle = LEVER_GOLD[Math.max(0, Math.min(7, low + (tone - low > (bayer[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0)))];
    ctx.fillRect(x, y, 1, 1);
  }
}

// coin: { x, y, turn, deep, fall, glint }
//   turn   0 shows its face, 1 its edge        deep   0 in front of the slot, 1 inside it
//   fall   pixels it has dropped inside        glint  0 to 1, a light passing over the face
function drawCoinSlot(canvas, coin) {
  var ctx = canvas.getContext('2d'), img = ctx.createImageData(COIN_W, COIN_H);
  var rgb = LEVER_GOLD.map(function(h) { return [1, 3, 5].map(function(i) { return parseInt(h.slice(i, i + 2), 16); }); });
  var bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dot(x, y, tone) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= COIN_W || y >= COIN_H) return;
    var low = Math.floor(tone), c = rgb[Math.max(0, Math.min(7, low + (tone - low > (bayer[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0)))], i = (y * COIN_W + x) * 4;
    img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
  }

  // The plate hangs in the dark. The coin brings some light with it.
  var sx = COIN_SLOT.x, sy = COIN_SLOT.y, far = Math.hypot(coin.x - sx, coin.y - sy);
  var bright = .62 + .38 * Math.max(0, 1 - far / 130);
  function lit(x, y, tone) { dot(sx + x, sy + y, tone * bright * Math.max(.3, 1.12 - Math.hypot(x + 8, y + 16) / 85)); }

  function half(y) { // half the width of the plate
    var d = 54 - Math.abs(y);
    return d < 0 ? -1 : d < 3 ? 8 + d * 2 : d < 9 ? 14 : d < 14 ? 16 + (d - 9) * 3 : Math.abs(y) < 7 ? 31 : 28;
  }
  var x, y;
  for (y = -54; y <= 54; y++) {
    var w = half(y);
    for (x = -w; x <= w; x++) {
      var ax = Math.abs(x), left = x + w, right = w - x;
      if (!left || !right || ax > half(y - 1) || ax > half(y + 1)) lit(x, y, 0);
      else if (left === 1 || ax > half(y - 2)) lit(x, y, 5.8);
      else if (right === 1 || ax > half(y + 2)) lit(x, y, 2);
      else if ((left === 5 || right === 5) && Math.abs(y) < 40) lit(x, y, left === 5 ? 1.4 : 4.8);
      else lit(x, y, 3.6 - x / w * .8 - y / 54 * .6);
    }
  }
  [[0, -46], [0, 46], [-20, -34], [20, -34], [-20, 34], [20, 34]].forEach(function(s) { // studs of black glass
    for (var j = -2; j <= 2; j++) for (var i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) < 4) lit(s[0] + i, s[1] + j, Math.abs(i) === 2 || Math.abs(j) === 2 ? (i + j < 0 ? 2 : 6) : i === -1 && j === -1 ? 7 : 0);
  });
  // A raised lip around the slot, and nothing but black inside
  var tall = COIN_R + 3, wide = 5;
  for (y = -tall - 3; y <= tall + 3; y++) for (x = -wide - 3; x <= wide + 3; x++) {
    var ox = Math.abs(x) - wide, oy = Math.abs(y) - tall, out = Math.max(ox, oy);
    if (ox === 3 && oy === 3) continue;
    if (out < 0) dot(sx + x, sy + y, 0);
    else if (out === 3) lit(x, y, 0);
    else if (out === 0) lit(x, y, x === -wide || y === -tall ? 1 : 5);
    else lit(x, y, (Math.abs(x) - wide > Math.abs(y) - tall ? x : y) < 0 ? 6.2 - out * .4 : 3 - out * .4);
  }

  if (coin.deep >= 1 && coin.fall > 2 * COIN_R) { ctx.putImageData(img, 0, 0); return; }
  // The coin: the edge first, then the face in front of it
  var r = COIN_R, a = coin.turn * Math.PI / 2, flat = Math.cos(a), thick = 3.4 * Math.sin(a), dim = 1 - coin.deep * .62;
  function put(px, py, tone) {
    if (coin.deep > 0 && (Math.abs(px) >= wide || Math.abs(py + coin.fall) >= tall)) return;
    dot(coin.x + px, coin.y + py + coin.fall, tone * dim);
  }
  for (y = -r; y <= r; y++) {
    var hw = Math.sqrt(1 - y * y / (r * r + 1)) * r * flat;
    for (x = -Math.round(hw + thick); x <= Math.round(hw + thick); x++) {
      var rim = Math.abs(x) >= Math.round(hw + thick) || Math.abs(y) === r;
      put(x, y, rim ? 0 : (y + r) % 3 === 0 ? 2.2 : 5.2 - y / r * 1.4);
    }
    if (hw < 1.5) continue;
    for (x = -Math.floor(hw); x <= hw; x++) {
      var u = x / flat, d = Math.hypot(u, y) / r, light = -(u + y) / r; // light comes from the top left
      var tone, skull = coinSkull(u, y);
      if (d > .95) tone = 0;
      else if (d > .82) tone = 4.7 + light * 1.7;
      else if (d > .76) tone = 2.6 - light * 1.4;
      else tone = skull === null ? 3.4 + light * .8 : skull;
      if (d < .95 && Math.abs((u + y * .5) / r - (coin.glint * 3.6 - 1.8)) < .16) tone += 1.7;
      put(x - thick, y, tone);
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Drag the coin to the slot, or just click. Close to the slot it falls in on its own.
// onInsert is called at once (it can start the sound, because it comes from the player), onDone when the coin is gone.
var COIN_REST = .2; // how far the waiting coin is turned, so that its edge always shows
var COIN_GLIDE = 300, COIN_PUSH = 170, COIN_FALL = 210; // ms: to the slot, into it, down
function makeCoin(button, canvas, onInsert, onDone) {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coin = { x: COIN_HOME.x, y: COIN_HOME.y, turn: COIN_REST, deep: 0, fall: 0, glint: 0 }, busy = false, grab = null, moved = false, frame, idle, wait;
  canvas.width = COIN_W; canvas.height = COIN_H; canvas.style.touchAction = 'none';

  function move(to, ms, ease, then) {
    cancelAnimationFrame(frame);
    var from = Object.assign({}, coin), start = performance.now();
    if (calm) ms = 0;
    (function step(now) {
      var p = ms ? Math.max(0, Math.min(1, (now - start) / ms)) : 1;
      Object.keys(to).forEach(function(k) { coin[k] = from[k] + (to[k] - from[k]) * ease(p); });
      drawCoinSlot(canvas, coin);
      if (p < 1) frame = requestAnimationFrame(step); else if (then) then();
    })(start);
  }
  function even(p) { return p; }
  function soft(p) { return p * p * (3 - 2 * p); }
  function heavy(p) { return p * p; }

  function insert() {
    if (busy) return;
    busy = true; grab = null; clearInterval(idle); canvas.style.cursor = 'default';
    onInsert();
    move({ x: COIN_SLOT.x, y: COIN_SLOT.y, turn: 1, glint: 0 }, COIN_GLIDE, soft, function() {
      move({ deep: 1 }, COIN_PUSH, even, function() {
        move({ fall: 2 * COIN_R + 6 }, COIN_FALL, heavy, function() { wait = setTimeout(onDone, calm ? 0 : 550); });
      });
    });
  }
  function shine() { if (!busy && !grab) { coin.glint = 0; move({ glint: 1 }, 900, even, function() { coin.glint = 0; }); } }

  function at(e) {
    var box = canvas.getBoundingClientRect();
    return { x: (e.clientX - box.left) / box.width * COIN_W, y: (e.clientY - box.top) / box.height * COIN_H };
  }
  function over(p) { return Math.hypot(p.x - coin.x, p.y - coin.y) < COIN_R + 3; }
  canvas.addEventListener('pointerdown', function(e) {
    moved = false;
    var p = at(e);
    if (busy || e.button || !over(p)) return;
    cancelAnimationFrame(frame); coin.glint = 0;
    canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
    grab = { x: coin.x - p.x, y: coin.y - p.y, from: p };
  });
  canvas.addEventListener('pointermove', function(e) {
    var p = at(e);
    if (!grab) { if (!busy) canvas.style.cursor = over(p) ? 'grab' : 'pointer'; return; }
    if (Math.hypot(p.x - grab.from.x, p.y - grab.from.y) > 3) moved = true;
    if (!moved) return;
    coin.x = p.x + grab.x; coin.y = p.y + grab.y;
    var gap = Math.hypot(coin.x - COIN_SLOT.x, coin.y - COIN_SLOT.y);
    coin.turn = Math.max(COIN_REST, Math.min(.55, (80 - gap) / 80)); // it starts to turn on the way
    if (gap < 32) insert(); else drawCoinSlot(canvas, coin);
  });
  function release() {
    if (!grab) return;
    grab = null; canvas.style.cursor = 'grab';
    if (moved) move({ x: COIN_HOME.x, y: COIN_HOME.y, turn: COIN_REST }, 320, soft);
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  // Also Enter, Space, screen readers, and a click on the slot or the text. The end of a drag is no click.
  button.addEventListener('click', function(e) { if (e.detail === 0 || !moved) insert(); moved = false; });
  drawCoinSlot(canvas, coin);
  if (!calm) idle = setInterval(shine, 3600);
  return function stop() { cancelAnimationFrame(frame); clearInterval(idle); clearTimeout(wait); };
}
