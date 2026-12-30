// Slot machine lever, drawn as pixel art on a small canvas and shown at twice the size.
// The arm turns around an axle inside the slot, so the ball comes towards you on the way down.
var LEVER_W = 76, LEVER_H = 188;
var LEVER_GOLD = ['#0a0908', '#2c1f0c', '#5c421b', '#8d6a30', '#bd9450', '#e3c17c', '#f8e8bd', '#ffffff'];

function drawLever(canvas, angle) {
  var ctx = canvas.getContext('2d'), img = ctx.createImageData(LEVER_W, LEVER_H), cx = 38, axle = 112;
  var rgb = LEVER_GOLD.map(function(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; });
  var bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // tone 0 (black) to 7 (white); values in between are dithered, like the enemy pictures
  function dot(x, y, tone) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= LEVER_W || y >= LEVER_H) return;
    var low = Math.floor(tone), c = rgb[Math.max(0, Math.min(7, low + (tone - low > (bayer[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0)))], i = (y * LEVER_W + x) * 4;
    img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
  }

  // Half the width of the plate, d rows away from its nearest end
  var top = 62, bottom = 168, mid = (top + bottom) / 2;
  function half(y) {
    var d = Math.min(y - top, bottom - y);
    if (d < 0) return -1;
    if (d < 3) return 4 + d * 2;
    if (d < 8) return 10;
    if (d < 11) return 12 + (d - 8) * 3;
    if (d < 22) return 20;
    if (d < 25) return 20 - (d - 21);
    var wave = Math.abs(y - mid);
    return wave < 9 ? 20 : wave < 12 ? 18 : 17;
  }
  for (var y = top; y <= bottom; y++) {
    var w = half(y);
    for (var x = -w; x <= w; x++) {
      var up = half(y - 1), down = half(y + 1), left = x + w, right = w - x, ax = Math.abs(x);
      if (!left || !right || ax > up || ax > down) dot(cx + x, y, 0);
      else if (left === 1 || ax > half(y - 2)) dot(cx + x, y, 5.6);
      else if (right === 1 || ax > half(y + 2)) dot(cx + x, y, 2);
      else if ((left === 4 || right === 4) && Math.min(y - top, bottom - y) > 10) dot(cx + x, y, left === 4 ? 1.4 : 4.8);
      else dot(cx + x, y, 3.3 - x / w * .8 - (y - mid) / 53 * .5);
    }
  }
  // Studs of black glass
  [[0, top + 7], [0, bottom - 7], [-14, top + 17], [14, top + 17], [-14, bottom - 17], [14, bottom - 17], [-13, mid], [13, mid]].forEach(function(s) {
    for (var j = -2; j <= 2; j++) for (var i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) < 4) dot(cx + s[0] + i, s[1] + j, Math.abs(i) === 2 || Math.abs(j) === 2 ? (i + j < 0 ? 2 : 6) : i === -1 && j === -1 ? 7 : 0);
  });

  // The slot is sunk into the plate: shadow on top and left, light on the lower lip
  var st = 84, sb = 148, sw = 9;
  for (y = st; y <= sb; y++) for (x = -sw; x <= sw; x++) {
    if ((y === st || y === sb) && Math.abs(x) === sw) continue;
    if (y === st || x === -sw) dot(cx + x, y, 2);
    else if (y === sb || x === sw) dot(cx + x, y, 5.6);
    else if (y === sb - 1 || x === sw - 1) dot(cx + x, y, 3);
    else if (y < st + 7 || x < -sw + 4) dot(cx + x, y, 0);
    else dot(cx + x, y, (y - st) / (sb - st) * 1.5 + (y % 6 === 0 ? .7 : 0));
  }

  // Axle, then arm, then ball
  for (y = -4; y <= 4; y++) for (x = -13; x <= 13; x++) {
    var edge = Math.abs(y) === 4 || Math.abs(x) === 13;
    dot(cx + x, axle + y, edge ? 0 : Math.abs(x) > 9 ? 5.6 - Math.abs(y + 1) : 4.6 - Math.abs(y + 1) * .9);
  }
  var near = Math.sin(angle), tip = axle - 90 * Math.cos(angle), r = 14 + 4 * near, len = Math.abs(tip - axle), dir = tip < axle ? -1 : 1;
  for (var k = 0; k <= len; k++) {
    var aw = 3 + near * 1.6 * k / Math.max(1, len);
    for (x = -Math.round(aw); x <= Math.round(aw); x++) dot(cx + x, axle + dir * k, Math.abs(x) === Math.round(aw) ? 0 : x < 0 ? 6 - (x < -1 ? .6 : 0) : 4.2 - x);
  }
  // Collar under the ball
  for (y = -2; y <= 2; y++) for (x = -7; x <= 7; x++) dot(cx + x, tip - dir * (r + 1) + y, Math.abs(y) === 2 || Math.abs(x) === 7 ? 0 : 5 - x / 4);
  for (y = -Math.ceil(r); y <= r; y++) for (x = -Math.ceil(r); x <= r; x++) {
    var dist = Math.sqrt(x * x + y * y) / r;
    if (dist > 1) continue;
    if (dist > .93) { dot(cx + x, tip + y, 0); continue; }
    var hx = x / r + .36, hy = y / r + .4, h = Math.sqrt(hx * hx + hy * hy);
    dot(cx + x, tip + y, h < .13 ? 7 : Math.max(1.4, 6.3 - h * 3.5) + (dist > .8 && x > 0 && y > 0 ? .8 : 0));
  }
  ctx.putImageData(img, 0, 0);
}

// Makes a button behave like a lever: drag the arm down. Let go above half way and it springs
// back, let go below half way and it drops the rest of the way and pulls.
// On a phone the swipe can start anywhere in the column around the lever.
// Enter and Space pull it too. The button has the class "armed" while letting go would count.
// getPull() is asked for the action when the arm is let go, not when it arrives, so a screen
// that changes in between can't swap the action. It returns null while the lever is locked.
function makeLever(button, canvas, getPull) {
  var UP = .1, HOVER = .3, DOWN = 2.12, ARM = 90, TEETH = 20, at = UP, tooth = 0, busy = false, grab = null, moved = false, frame;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, zone = button.closest('.side') || button;
  var REACH = 1.35; // on a phone the arm moves further than the thumb
  // How far the ball has come down, from 0 to 1
  function height(angle) { return ARM * Math.cos(angle); }
  function travel(angle) { return (height(UP) - height(angle)) / (height(UP) - height(DOWN)); }
  // The gear inside clicks on the way down
  function ratchet(silent) {
    var now = Math.floor(travel(at) * TEETH);
    // A fast pull passes several teeth at once: they still click one after the other
    for (var i = 0; i < Math.min(4, now - tooth) && !silent; i++) playSound('ratchet', i * .022);
    tooth = now;
  }
  canvas.width = LEVER_W; canvas.height = LEVER_H;
  canvas.style.touchAction = 'none'; canvas.style.cursor = 'grab';

  function move(to, ms, ease, then) {
    cancelAnimationFrame(frame);
    var from = at, start = performance.now();
    if (calm) { at = to; drawLever(canvas, at); if (then) then(); return; }
    (function step(now) {
      var p = Math.max(0, Math.min(1, (now - start) / ms));
      at = from + (to - from) * ease(p); drawLever(canvas, at); ratchet(to < from);
      if (p < 1) frame = requestAnimationFrame(step); else if (then) then();
    })(start);
  }
  var fall = function(p) { return p * p; }, soft = function(p) { return 1 - (1 - p) * (1 - p); };
  var spring = function(p) { return 1 - Math.pow(1 - p, 3) * Math.cos(p * 7); };
  function drop() {
    var pull = getPull();
    if (!pull) { button.classList.remove('armed'); move(UP, 420, spring); return; }
    busy = true;
    move(DOWN, 40 + 170 * (1 - travel(at)), fall, function() {
      playSound('lever');
      if (screenFit.phone && navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* not wanted here */ }
      countStat('pulls');
      // The machine answers a moment later, so the lever can be heard on its own
      setTimeout(function() { pull(); busy = false; button.classList.remove('armed'); playSound('leverBack'); move(UP, 420, spring); }, calm ? 0 : 120);
    });
  }

  canvas.addEventListener('pointerenter', function() { if (!busy && !grab && getPull()) move(HOVER, 160, soft); });
  canvas.addEventListener('pointerleave', function() { if (!busy && !grab) move(UP, 200, soft); });
  function press(e) {
    var ball = e.target === canvas;
    if (busy || grab || e.button || !getPull()) return;
    // The windows of the two buttons and the options below the lever are no part of the column
    if (!ball && !(screenFit.phone && zone.contains(e.target) && !e.target.closest('.popup, .paths'))) return;
    cancelAnimationFrame(frame);
    if (ball) { canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
    grab = { id: e.pointerId, y: e.clientY, ball: height(at), scale: canvas.getBoundingClientRect().height / LEVER_H / (screenFit.phone ? REACH : 1) }; moved = false;
  }
  function drag(e) {
    if (!grab || e.pointerId !== grab.id) return;
    if (Math.abs(e.clientY - grab.y) > 3) moved = true;
    var h = Math.max(height(DOWN), Math.min(height(UP), grab.ball - (e.clientY - grab.y) / grab.scale));
    at = Math.acos(h / ARM); drawLever(canvas, at); ratchet();
    button.classList.toggle('armed', travel(at) > .5);
  }
  function release(e) {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null; canvas.style.cursor = 'grab';
    if (e.type === 'pointerup' && travel(at) > .5) return drop();
    button.classList.remove('armed');
    // A plain click only nudges the arm, to show which way it goes
    if (e.type === 'pointerup' && !moved) move(.8, 140, soft, function() { move(UP, 420, spring); });
    else move(UP, 420, spring);
  }
  zone.addEventListener('pointerdown', press);
  zone.addEventListener('pointermove', drag);
  zone.addEventListener('pointerup', release);
  zone.addEventListener('pointercancel', release);
  // detail is 0 when the click comes from the keyboard or a screen reader
  button.addEventListener('click', function(e) { if (e.detail === 0 && !busy && !grab) drop(); });
  drawLever(canvas, at);
  return function stop() {
    cancelAnimationFrame(frame);
    zone.removeEventListener('pointerdown', press); zone.removeEventListener('pointermove', drag); zone.removeEventListener('pointerup', release); zone.removeEventListener('pointercancel', release);
  };
}
