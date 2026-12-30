// Depends on: React (global UMD), minimap.js, PictureEffects.jsx (CALM), Stage.jsx (Icon), sound.js, stats.js
// useMiniMap follows the game phases and keeps the cosmetic map. MiniMap walks you through it and draws it.

// step: the corridor effect in progress (see walk in App.jsx). The map starts walking with it, not after it.
// On the first corridor screen you only stand there. The first pull is the first move.
function useMiniMap(state, step) {
  var sight = _mapLamp(state.player.equipment).sight;
  var _m = React.useState(function() { return newMiniMap(sight); });
  var map = _m[0], setMap = _m[1];
  var last = React.useRef({ depth: state.depth, phase: state.phase, walks: 0 });

  React.useEffect(function() {
    var was = last.current, exploring = state.phase === 'exploring';
    var walks = exploring ? state.exploreStep + (step && state.exploreStep < state.exploreSteps - 1 ? 1 : 0) : 0;
    last.current = { depth: state.depth, phase: state.phase, walks: walks };
    // A new depth or a new game starts on blank paper
    if (state.depth !== was.depth || (was.phase === 'game_over' && state.phase !== 'game_over')) {
      setMap(newMiniMap(sight));
      return;
    }
    if (walks > was.walks) setMap(function(m) { return mapWalk(m, sight, walks >= state.exploreSteps - 1); });
    if (was.phase === 'exploring' && (state.phase === 'explore_reveal' || state.phase === 'witness')) {
      // The room only tells what is inside once the picture does (see EFFECTS in PictureEffects.jsx)
      var witness = state.phase === 'witness', shows = CALM ? 0 : Date.now() + (witness ? 2500 : 1200);
      setMap(function(m) { return mapRoom(m, witness ? 'witness' : state.exploreOutcome.type, shows, sight); });
    }
  }, [state.phase, state.exploreStep, state.depth, step]);

  // One tile is one meter
  var walked = React.useRef(map);
  React.useEffect(function() {
    if (map.id === walked.current.id) countStat('walked', map.trail.length - walked.current.trail.length);
    walked.current = map;
  }, [map]);

  return map;
}

// ─── Drawing ────────────────────────────────────────────────────────────────
// Everything has a tone from 0 (black) to 7 (white). Light multiplies it, and the result is dithered,
// like the enemy pictures. Without a light source the map is black and white.
// With one, the stone in your light looks golden, and the rest stays gray.

var MAP_VIEW = 13;   // tiles shown in each direction, you are in the middle
var MAP_TILE = 10;   // pixels per tile
var MAP_FRONT = 6;   // height of a wall's front, the rest is its top
var MAP_LOOK_DEPTHS = 5;
var MAP_GOLD = _mapRamp(['#0a0908', '#2c1f0c', '#5c421b', '#8d6a30', '#bd9450', '#e3c17c', '#f8e8bd', '#ffffff']);
var MAP_GRAY = _mapRamp(['#0a0908', '#1e1d1b', '#393734', '#5a5752', '#827e77', '#aca89f', '#d9d5cb', '#ffffff']);
var MAP_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function _mapRamp(list) { return list.map(function(h) { return [1, 3, 5].map(function(i) { return parseInt(h.slice(i, i + 2), 16); }); }); }
function _mapHash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }

var MAP_SPRITES = {
  you0:    ['..00000..', '.0777660.', '077776650', '077776650', '000070000', '077776650', '070706050', '077776650', '.0776650.', '..00000..'],
  you1:    ['...050...', '..05550..', '.0777660.', '077777660', '070000060', '077707660', '077707660', '077707650', '.0770650.', '..00000..'],
  you2:    ['.0.......0.', '060.....060', '06600000660', '06677777660', '.077777660.', '.077777660.', '.000000000.', '.077707660.', '.077707660.', '..0770660..', '...00000...'],
  loot:    ['.0000000.', '066262660', '062262260', '000070000', '062070260', '062262260', '066262660', '000000000'],
  combat:  ['.0000000.', '066666660', '060060060', '060060060', '066606660', '.0666660.', '.0606060.', '.0000000.'],
  witness: ['..00000..', '.0666660.', '066000660', '660070066', '066000660', '.0666660.', '..00000..'],
  // The same from far away
  lootFar: ['00000', '06660', '06660', '00000'], combatFar: ['0000000', '0600060', '0060600', '0006000', '0060600', '0600060', '0000000'], witnessFar: ['.000.', '06660', '06060', '06660', '.000.'],
};

// What a light source does, by tier. All distances in tiles.
//   sight    how far ahead you see            glow    how far your light shines
//   corners  how much of it bends around walls
//   night    everything further away is black. Without a light source that is the outer quarter of the map.
//   dim      brightness of what you know but do not light up
var MAP_LAMPS = {
  none: { sight: 3, glow: 2.9, corners: 0,   night: MAP_VIEW / 2 * .75, dim: .4 },
  A:    { sight: 3, glow: 3.4, corners: 0,   night: 5.8, dim: .4 },
  B:    { sight: 4, glow: 4.4, corners: 0,   night: 7,   dim: .45 },
  C:    { sight: 5, glow: 6,   corners: .3,  night: 9,   dim: .55 },
  D:    { sight: 7, glow: 11,  corners: .85, night: 16,  dim: .75 },
  E:    { sight: 8, glow: 14,  corners: 1,   night: 18,  dim: .85 },
};
function _mapLamp(equipment) { return MAP_LAMPS[equipment.lightSource ? equipment.lightSource.tier : 'none']; }

// Your helmet shows the best tier you carry: none or A, B or C, D or better
function _mapHelmet(equipment) {
  var level = 0;
  Object.keys(equipment).forEach(function(slot) {
    if (equipment[slot]) level = Math.max(level, { A: 0, B: 1, C: 1, D: 2, E: 2 }[equipment[slot].tier]);
  });
  return level;
}

// Details that make each look different: spot(x, y, tone, gold) draws one pixel, r() is random but always the same per tile
var MAP_LOOKS = [
  { // Clean brick
    floor: 3, brick: 2.5,
    onFloor: function(n, spot, r) { if (n === 1) { spot(3, 6, 2); spot(7, 3, 2); } },
  },
  { // Cracked crypt
    floor: 2.7, brick: 2.3,
    onFloor: function(n, spot, r) { if (n < 2) _mapCrack(spot, r, .6); if (n === 2) { spot(6, 6, 4.5); spot(7, 7, 1); spot(3, 4, 4); } },
    onFront: function(n, spot, r) { if (n < 2) { var x = 2 + Math.floor(r() * 5); for (var i = 0; i < 3; i++) { spot(x + i, 5, 0); spot(x + i, 6, 0); } } },
  },
  { // Bone catacombs
    floor: 2.6, brick: 1.6,
    onFloor: function(n, spot, r) {
      var x = 2 + Math.floor(r() * 3), y = 3 + Math.floor(r() * 3);
      if (n === 0) { for (var i = 1; i < 5; i++) spot(x + i, y + (i >> 1), 6); spot(x, y - 1, 6.5); spot(x, y + 1, 6.5); spot(x + 5, y + 1, 6.5); spot(x + 5, y + 3, 6.5); }
      if (n === 1) { spot(x, y, 5.5); spot(x + 1, y + 1, 5.5); spot(x + 4, y + 2, 5.5); }
    },
    onFront: function(n, spot) { [1, 6].forEach(function(x) { for (var i = 0; i < 3; i++) { spot(x + i, 5, 5.5); spot(x + i, 6, i === 1 ? 5.5 : 0); } spot(x + 1, 7, 5); }); },
  },
  { // Roots and water
    floor: 2.4, brick: 1.9,
    onFloor: function(n, spot, r) {
      if (n === 0) { for (var x = 1; x < 9; x++) spot(x, Math.round(5 + 2.2 * Math.sin(x * .8 + r() * .5)), 4.8); }
      if (n < 3 && n > 0) for (var y = 0; y < 10; y++) for (x = 0; x < 10; x++) { var q = Math.pow((x - 4.5) / 4.3, 2) + Math.pow((y - 5) / 3, 2); if (q < 1) spot(x, y, q > .7 ? 3.6 : .8, false, q < .7); }
    },
    onFront: function(n, spot, r) { for (var i = 0; i < 3; i++) { var x = Math.floor(r() * 10), l = 2 + r() * 4; for (var y = 0; y < l; y++) spot(x, 4 + y, 4.4 - y * .4); } },
  },
  { // Black stone with gold veins
    floor: 1.7, brick: 1.2,
    onFloor: function(n, spot, r) { if (n < 3) _mapCrack(spot, r, 5.6, true); },
    onFront: function(n, spot, r) { if (n < 3) { var x = Math.floor(r() * 7); for (var i = 0; i < 6; i++) spot(x + (i >> 1), 4 + i, 5.6, true); } },
  },
];
function _mapCrack(spot, r, tone, gold) {
  var x = Math.floor(r() * 4), y = Math.floor(r() * 10), down = y < 5 ? 1 : -1;
  for (var i = 0; i < 8; i++) { spot(x, y, tone, gold); x++; if (r() < .6) y += down; }
}

// One tile as { tone, gold, wet }. open(dx, dy) tells whether a neighbour is walkable.
var _mapTiles = {};
function _mapTile(look, kind, variant, open) {
  var mask = 0, dx, dy, x, y;
  for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) mask = mask * 2 + (open(dx, dy) ? 1 : 0);
  var key = [look, kind, variant, mask].join();
  if (_mapTiles[key]) return _mapTiles[key];
  var L = MAP_LOOKS[look], S = MAP_TILE, top = S - MAP_FRONT;
  var t = { tone: new Float32Array(S * S), gold: new Uint8Array(S * S), wet: new Uint8Array(S * S) };
  var seed = variant * 17 + look * 5 + 1;
  function r() { return _mapHash(seed++, variant + 3); }
  function spot(sx, sy, tone, gold, wet) {
    if (sx < 0 || sy < 0 || sx >= S || sy >= S) return;
    var i = sy * S + sx; t.tone[i] = tone; t.gold[i] = gold ? 1 : 0; t.wet[i] = wet ? 1 : 0;
  }

  if (kind === 'rock') {
    // Floor or wall front at this spot, up to one tile away
    var hollow = function(px, py) {
      var cx = Math.floor(px / S), cy = Math.floor(py / S);
      return open(cx, cy) || (py - cy * S >= top && cy < 1 && open(cx, cy + 1));
    };
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
      if (y >= top && open(0, 1)) { // front, with bricks
        var row = Math.floor((y - top) / 3), joint = (y - top) % 3 === 2 || (x + (row % 2) * 3 + variant * 2) % 6 === 0;
        spot(x, y, joint ? .7 : L.brick - (y - top) * .12);
        continue;
      }
      var near = 9;
      for (dy = -4; dy <= 4; dy++) for (dx = -4; dx <= 4; dx++) if (hollow(x + dx, y + dy)) near = Math.min(near, Math.max(Math.abs(dx), Math.abs(dy)));
      if (near < 9) spot(x, y, near === 1 ? 5.4 : near === 4 ? 1.6 : 3.6 - near * .2);
    }
    if (open(0, 1) && L.onFront) L.onFront(variant, spot, r);
  } else {
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
      var seam = kind === 'room' ? 0 : (x === 9 && y > 4) || (x === 4 && y <= 4) || y === 4 || y === 9;
      spot(x, y, L.floor + (kind === 'room' ? (variant >= 4 ? 1 : -.7) : 0) - (seam ? .9 : 0) + (r() - .5) * .5);
    }
    if (kind !== 'gate') L.onFloor(variant % 4, spot, r);
    var up = open(0, -1) || open(0, 1); // the way leads up and down
    if (kind === 'door' || kind === 'gate') for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
      var a = up ? x : y, b = up ? y : x, post = a < 2 || a > 7;
      if (kind === 'gate' && !post && b > 1 && b < 8) spot(x, y, a === 7 || a === 4 ? 1 : b === 4 ? 5.5 : 3, b === 4);
      else if (post) spot(x, y, a === 1 || a === 8 ? 5 : 3.4, true);
      else if (b > 3 && b < 6) spot(x, y, b === 4 ? 3.8 : 1, true); // threshold
    }
    // Walls throw a shadow on the floor
    if (kind === 'path' || kind === 'room') for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
      if ((!open(0, -1) && y < 3) || (!open(-1, 0) && x < 2)) t.tone[y * S + x] *= y < 2 || x < 1 ? .45 : .7;
    }
  }
  return _mapTiles[key] = t;
}

// How much of each tile you know, from 0 to 1. Floor you have seen counts fully, then it fades within two tiles.
// The end of the way on and of side corridors always stays dark, so nothing looks like a dead end. Walls follow the floor next to them.
// Returns get(x, y) for the n x n tiles from x0, y0. -1: solid rock, nothing to draw.
function _mapKnown(map, at, x0, y0, n) {
  var w = n + 4, open = new Uint8Array(w * w), known = new Float32Array(w * w), x, y, i;
  var around = [-w, 1, w, -1], all = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1];
  function inside(i) { return i % w > 0 && i % w < w - 1 && i >= w && i < w * w - w; }
  for (y = 0; y < w; y++) for (x = 0; x < w; x++) {
    var key = (x0 - 2 + x) + ',' + (y0 - 2 + y);
    if (!map.cells[key]) continue;
    open[y * w + x] = 1;
    if (map.seen[key] <= at) known[y * w + x] = 1;
  }
  [[1, .45], [.45, .12]].forEach(function(ring) {
    var from = Math.fround(ring[0]);
    for (i = 0; i < w * w; i++) if (open[i] && !known[i] && inside(i) && around.some(function(o) { return known[i + o] === from; })) known[i] = ring[1];
  });
  map.forks.concat([map.dug.concat(map.dir)]).forEach(function(end) {
    [.08, .45].forEach(function(most, back) {
      var ex = end[0] - MAP_DIRS[end[2]][0] * back - x0 + 2, ey = end[1] - MAP_DIRS[end[2]][1] * back - y0 + 2;
      if (ex >= 0 && ey >= 0 && ex < w && ey < w) known[ey * w + ex] = Math.min(known[ey * w + ex], most);
    });
  });
  for (i = 0; i < w * w; i++) if (!open[i] && inside(i)) {
    var best = -1;
    for (var o = 0; o < 8; o++) if (open[i + all[o]]) best = Math.max(best, known[i + all[o]]);
    known[i] = best;
  }
  return function(x, y) { return known[(y - y0 + 2) * w + x - x0 + 2]; };
}

// at: position on the trail, can be between two tiles. lamp: one of MAP_LAMPS. now: milliseconds, for flicker and water.
// helmet: 0, 1 or 2 (see _mapHelmet).
// memory: { known, light, now } from the last frame, so that everything new fades in. Without it nothing fades.
function drawMiniMap(canvas, map, at, lamp, depth, now, memory, helmet) {
  var S = MAP_TILE, size = MAP_VIEW * S, ctx = canvas.getContext('2d'), img = ctx.createImageData(size, size), px = img.data;
  var look = Math.min(MAP_LOOKS.length - 1, Math.floor(depth / MAP_LOOK_DEPTHS));
  var a = map.trail[Math.floor(at)], b = map.trail[Math.ceil(at)], part = at - Math.floor(at);
  function between(t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  // The view glides along. The helmet moves like a piece on a board: a quick slide to the next tile, then it stands.
  var eye = between(part), slide = Math.min(1, part / .7), you = between(slide * slide * (3 - 2 * slide));
  var left = Math.round((eye[0] + .5) * S - size / 2), top = Math.round((eye[1] + .5) * S - size / 2);
  var reach = lamp.glow * (1 + .03 * Math.sin(now / 130) + .03 * Math.sin(now / 71 + 2));

  var night = lamp.night, dusk = night * .55, golden = lamp === MAP_LAMPS.none ? 0 : 1;

  // Two values per tile: how well you know it, and how much light reaches it. Both are blended between
  // the middles of the tiles, so nothing ends in a straight line.
  var x0 = Math.floor(left / S) - 1, y0 = Math.floor(top / S) - 1, n = MAP_VIEW + 3, target = _mapKnown(map, at, x0, y0, n);
  var known = {}, shine = {}, ease = memory && memory.now !== undefined ? 1 - Math.exp(-Math.max(0, now - memory.now) / 160) : memory ? 0 : 1;
  for (var ty = y0; ty < y0 + n; ty++) for (var tx = x0; tx < x0 + n; tx++) {
    var key = tx + ',' + ty, k = target(tx, ty);
    if (k < 0) { known[key] = -1; continue; }
    var l = k && Math.max(lamp.corners, _mapLit(map, a, tx, ty) * (1 - part) + _mapLit(map, b, tx, ty) * part);
    var k0 = memory && memory.known[key] > 0 ? memory.known[key] : 0, l0 = memory && memory.light[key] || 0;
    known[key] = k0 + (k - k0) * ease;
    shine[key] = l0 + (l - l0) * ease;
  }
  if (memory) { memory.known = known; memory.light = shine; memory.now = now; }

  function put(sx, sy, tone, warm, wx, wy) {
    if (sx < 0 || sy < 0 || sx >= size || sy >= size) return;
    var low = Math.floor(tone), n = Math.max(0, Math.min(7, low + (tone - low > (MAP_BAYER[(wy & 3) * 4 + (wx & 3)] + .5) / 16 ? 1 : 0)));
    var g = MAP_GRAY[n], o = MAP_GOLD[n], i = (sy * size + sx) * 4;
    for (var k = 0; k < 3; k++) px[i + k] = g[k] + (o[k] - g[k]) * warm * golden;
    px[i + 3] = 255;
  }
  function glow(wx, wy) {
    var d = Math.hypot((wx + .5) / S - .5 - you[0], (wy + .5) / S - .5 - you[1]) / reach;
    return d >= 1 ? 0 : 1 - d * d;
  }
  function fade(wx, wy) {
    var t = (night - Math.hypot((wx + .5) / S - .5 - eye[0], (wy + .5) / S - .5 - eye[1])) / (night - dusk);
    return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  }
  for (var i = 0; i < size * size; i++) { px[i * 4] = 10; px[i * 4 + 1] = 9; px[i * 4 + 2] = 8; px[i * 4 + 3] = 255; }

  for (ty = y0 + 1; ty < y0 + n - 1; ty++) for (tx = x0 + 1; tx < x0 + n - 1; tx++) {
    if (known[tx + ',' + ty] < 0) continue;
    // This tile and its eight neighbours
    var ks = [], ls = [], any = 0;
    for (var ny = -1; ny <= 1; ny++) for (var nx = -1; nx <= 1; nx++) {
      var near = (tx + nx) + ',' + (ty + ny);
      ks.push(known[near]); ls.push(shine[near] || 0); any = Math.max(any, known[near]);
    }
    if (any < .02) continue;
    var kind = map.cells[tx + ',' + ty] || 'rock', h = _mapHash(tx, ty);
    var variant = kind === 'rock' ? Math.floor(h * 4) : Math.floor(h * 8);
    if (kind === 'room') variant = Math.floor(h * 4) + ((tx + ty) & 1) * 4;
    var tile = _mapTile(look, kind, variant, function(dx, dy) { return !!map.cells[(tx + dx) + ',' + (ty + dy)]; });
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var wx = tx * S + x, wy = ty * S + y, j = y * S + x;
      if (wx < left || wy < top || wx >= left + size || wy >= top + size) continue;
      var u = (x + .5) / S + .5, v = (y + .5) / S + .5, cx = Math.floor(u), cy = Math.floor(v), sum = 0, sees = 0, gets = 0;
      for (var q = 0; q < 4; q++) {
        var c = (cy + (q >> 1)) * 3 + cx + (q & 1), w = (q & 1 ? u - cx : 1 - u + cx) * (q >> 1 ? v - cy : 1 - v + cy);
        if (ks[c] < 0) continue; // solid rock has no say
        sum += w; sees += w * ks[c]; gets += w * ls[c];
      }
      sees /= sum; gets = gets / sum * glow(wx, wy);
      var tone = tile.tone[j];
      if (tile.wet[j] && Math.sin(wx * .9 + wy * 2.1 + now / 420) > .82) tone = 5.5;
      put(wx - left, wy - top, tone * Math.max(lamp.dim, .4 + gets * .8) * sees * sees * (3 - 2 * sees) * fade(wx, wy), tile.gold[j] ? .6 + gets * .4 : Math.min(1, gets * 1.5), wx, wy);
    }
  }

  function sprite(name, cx, cy, bright, warm) {
    var rows = MAP_SPRITES[name], x0 = Math.round(cx - rows[0].length / 2), y0 = Math.round(cy - rows.length / 2);
    rows.forEach(function(row, y) { row.split('').forEach(function(c, x) { if (c !== '.') put(x0 + x - left, y0 + y - top, +c * bright, warm, x0 + x, y0 + y); }); });
  }
  map.rooms.forEach(function(room) {
    if (Date.now() < room.shows || !(map.seen[room.x + ',' + room.y] <= at)) return;
    var l = glow(room.x * S + 5, room.y * S + 5) * (shine[room.x + ',' + room.y] || 0);
    sprite(room.type, room.x * S + 5, room.y * S + 5, (.5 + Math.min(.5, l)) * fade(room.x * S + 5, room.y * S + 5), room.type === 'loot' ? 1 : l * .5);
  });
  sprite('you' + (helmet || 0), you[0] * S + 5, you[1] * S + 4, 1, .6);
  ctx.putImageData(img, 0, 0);
}

// 1 if light from a spot reaches a tile. A wall is lit if the floor next to it is.
function _mapLit(map, from, x, y) {
  if (map.cells[x + ',' + y]) return mapClear(map, from[0], from[1], x, y) ? 1 : 0;
  for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
    if (map.cells[(x + dx) + ',' + (y + dy)] && mapClear(map, from[0], from[1], x + dx, y + dy)) return 1;
  }
  return 0;
}

// ─── Zoomed out ─────────────────────────────────────────────────────────────
// Everything you have revealed at this depth, in the same small frame. Each pixel of the frame samples the map,
// so it costs the same however far you have walked. The further out, the less detail and the lighter the floor.

var MAP_ZOOM_MAX = 7; // pixels per tile, so that zooming out shows at once even on a small map

// What the view from afar needs, for one position on the trail. box: the middle and the size of what you have revealed.
function _mapGrid(map, at, lamp, depth) {
  var look = Math.min(MAP_LOOKS.length - 1, Math.floor(depth / MAP_LOOK_DEPTHS)), you = map.trail[Math.round(at)];
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  Object.keys(map.seen).forEach(function(key) {
    if (map.seen[key] > at) return;
    var p = key.split(','), x = +p[0], y = +p[1];
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  });
  var size = Math.max(x1 - x0, y1 - y0) + 1, n = size + 6, left = x0 - 3, top = y0 - 3, known = _mapKnown(map, at, left, top, n);
  var g = { x0: left, y0: top, n: n, box: { x: (x0 + x1 + 1) / 2, y: (y0 + y1 + 1) / 2, size: size + 3 }, known: new Float32Array(n * n).fill(-1), light: new Float32Array(n * n), plain: new Float32Array(n * n), tiles: [] };
  for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
    var tx = left + i, ty = top + j, key = tx + ',' + ty, k = known(tx, ty), at1 = j * n + i;
    if (k < 0) continue; // solid rock
    var kind = map.cells[key] || 'rock', variant = Math.floor(_mapHash(tx, ty) * (kind === 'path' ? 8 : 4)) + (kind === 'room' ? ((tx + ty) & 1) * 4 : 0);
    g.known[at1] = k;
    g.plain[at1] = kind === 'rock' ? .8 : kind === 'path' ? 4.6 : 5.6;
    if (Math.hypot(tx - you[0], ty - you[1]) < lamp.glow + 1) g.light[at1] = Math.max(lamp.corners, _mapLit(map, you, tx, ty));
    g.tiles[at1] = _mapTile(look, kind, variant, function(dx, dy) { return !!map.cells[(tx + dx) + ',' + (ty + dy)]; });
  }
  return g;
}

// view: { x, y, p } the middle in tiles, and pixels per tile
function drawMapOverview(canvas, map, at, lamp, g, view, helmet) {
  var S = MAP_TILE, size = MAP_VIEW * S, ctx = canvas.getContext('2d'), img = ctx.createImageData(size, size), px = img.data, n = g.n;
  var fine = view.p >= 8 ? 1 : view.p >= 4 ? 2 : 3, far = Math.max(0, Math.min(1, (7 - view.p) / 4)), golden = lamp === MAP_LAMPS.none ? 0 : 1;
  var thin = 1 + .7 * Math.max(0, Math.min(1, (2.6 - view.p) / 1.2)); // corridors about a pixel wide need more light
  var a = map.trail[Math.floor(at)], b = map.trail[Math.ceil(at)], part = at - Math.floor(at);
  var you = [a[0] + (b[0] - a[0]) * part + .5, a[1] + (b[1] - a[1]) * part + .5];
  function put(sx, sy, tone, warm) {
    if (sx < 0 || sy < 0 || sx >= size || sy >= size) return;
    var low = Math.floor(tone), t = Math.max(0, Math.min(7, low + (tone - low > (MAP_BAYER[(sy & 3) * 4 + (sx & 3)] + .5) / 16 ? 1 : 0))), i = (sy * size + sx) * 4;
    for (var k = 0; k < 3; k++) px[i + k] = MAP_GRAY[t][k] + (MAP_GOLD[t][k] - MAP_GRAY[t][k]) * warm * golden;
    px[i + 3] = 255;
  }
  for (var sy = 0; sy < size; sy++) for (var sx = 0; sx < size; sx++) {
    var tone = 0, warm = 0;
    for (var f = 0; f < fine * fine; f++) {
      var X = view.x + (sx + (f % fine + .5) / fine - size / 2) / view.p - g.x0, Y = view.y + (sy + ((f / fine | 0) + .5) / fine - size / 2) / view.p - g.y0;
      var tx = Math.floor(X), ty = Math.floor(Y), c = ty * n + tx;
      if (tx < 1 || ty < 1 || tx >= n - 1 || ty >= n - 1 || !(g.known[c] >= 0)) continue;
      // Blended between the middles of the tiles, like the view from close up
      var u = X - .5, v = Y - .5, cx = Math.floor(u), cy = Math.floor(v), sum = 0, sees = 0, gets = 0;
      for (var q = 0; q < 4; q++) {
        var d = (cy + (q >> 1)) * n + cx + (q & 1), w = (q & 1 ? u - cx : 1 - u + cx) * (q >> 1 ? v - cy : 1 - v + cy);
        if (g.known[d] < 0) continue;
        sum += w; sees += w * g.known[d]; gets += w * g.light[d];
      }
      sees /= sum;
      var away = Math.hypot(X + g.x0 - you[0], Y + g.y0 - you[1]) / lamp.glow, tile = g.tiles[c], j = Math.floor((Y - ty) * S) * S + Math.floor((X - tx) * S);
      gets = away >= 1 ? 0 : gets / sum * (1 - away * away);
      tone += (tile.tone[j] * (1 - far) + g.plain[c] * far) * Math.max(lamp.dim, .7, .4 + gets * .8) * sees * sees * (3 - 2 * sees);
      warm += tile.gold[j] ? .6 + gets * .4 : Math.min(1, gets * 1.5);
    }
    put(sx, sy, tone / fine / fine * thin, warm / fine / fine);
  }
  function sprite(name, x, y, warm) {
    var rows = MAP_SPRITES[name], left = Math.round((x - view.x) * view.p + size / 2 - rows[0].length / 2), top = Math.round((y - view.y) * view.p + size / 2 - rows.length / 2);
    rows.forEach(function(row, y) { row.split('').forEach(function(c, x) { if (c !== '.') put(left + x, top + y, +c, warm); }); });
  }
  map.rooms.forEach(function(room) {
    if (Date.now() >= room.shows && map.seen[room.x + ',' + room.y] <= at) sprite(view.p < 2.4 ? room.type + 'Far' : room.type, room.x + .5, room.y + .5, room.type === 'loot' ? 1 : 0);
  });
  sprite('you' + (helmet || 0), you[0], you[1], .6);
  ctx.putImageData(img, 0, 0);
}

// ─── The walk ───────────────────────────────────────────────────────────────
// Whatever is left of the trail is walked in about the same time, so a quick second pull never has to wait.

var _mapWide = false; // stays as the player left it, from one corridor to the next
function MiniMap({ map, equipment, depth }) {
  var canvasRef = React.useRef(null), walk = React.useRef(null), view = React.useRef(null), zoomed = React.useRef(false); // zoomed: the button was used here, so the view glides
  var _w = React.useState(_mapWide), wide = _w[0];
  function zoom() { playSound('pick'); zoomed.current = true; _mapWide = !wide; _w[1](_mapWide); }
  var helmet = _mapHelmet(equipment), lamp = _mapLamp(equipment);

  React.useEffect(function() {
    var end = map.trail.length - 1, w = walk.current, frame, drawn = 0;
    if (!w || w.id !== map.id || CALM) w = walk.current = { id: map.id, at: end, memory: CALM ? null : { known: {}, light: {} } };
    var grid = null, gridAt = -1;
    // Glides between close up and everything. Returns false when the normal view from close up is right.
    function overview(now) {
      var v = view.current;
      if (!wide && !v) return false;
      if (gridAt !== Math.floor(w.at)) { gridAt = Math.floor(w.at); grid = _mapGrid(map, w.at, lamp, depth); }
      var a = map.trail[Math.floor(w.at)], b = map.trail[Math.ceil(w.at)], part = w.at - Math.floor(w.at), box = grid.box;
      var near = { x: a[0] + (b[0] - a[0]) * part + .5, y: a[1] + (b[1] - a[1]) * part + .5, p: MAP_TILE };
      var goal = wide ? { x: box.x, y: box.y, p: Math.min(MAP_ZOOM_MAX, MAP_VIEW * MAP_TILE / box.size) } : near;
      if (!v) v = view.current = Object.assign({ now: now }, zoomed.current ? near : goal);
      var ease = CALM ? 1 : 1 - Math.exp(-Math.max(0, now - v.now) / 110);
      v.x += (goal.x - v.x) * ease; v.y += (goal.y - v.y) * ease; v.p += (goal.p - v.p) * ease; v.now = now;
      v.still = Math.abs(goal.p - v.p) < .02 && Math.hypot(goal.x - v.x, goal.y - v.y) * v.p < .3;
      if (!wide && Math.abs(goal.p - v.p) < .2 && Math.hypot(goal.x - v.x, goal.y - v.y) < .2) { view.current = null; return false; }
      drawMapOverview(canvasRef.current, map, w.at, lamp, grid, v, helmet);
      return true;
    }
    var from = w.at, start = null, time = Math.max(500, Math.min(1100, (end - from) * 150));
    function draw(now) {
      if (start === null) start = now;
      var t = Math.max(0, Math.min(1, (now - start) / time)); // the first frame can be dated before the start
      var tile = Math.floor(w.at);
      w.at = from + (end - from) * t;
      if (Math.floor(w.at) > tile) playSound('step');
      if (w.at < end || now - drawn > 60 || (view.current && !view.current.still)) { drawn = now; if (!overview(now)) drawMiniMap(canvasRef.current, map, w.at, lamp, depth, CALM ? 0 : now, w.memory, helmet); }
      if (!CALM) frame = requestAnimationFrame(draw);
    }
    draw(performance.now());
    return function() { cancelAnimationFrame(frame); };
  }, [map, lamp, depth, helmet, wide]);

  var label = wide ? 'Zoom in' : 'Zoom out';
  return (
    <React.Fragment>
      <canvas id="mini-map" ref={canvasRef} width={MAP_VIEW * MAP_TILE} height={MAP_VIEW * MAP_TILE} role="img" aria-label="Map of the corridors you walked" />
      <button type="button" id="btn-zoom" title={label} aria-label={label} onClick={zoom}><Icon name={wide ? 'zoomIn' : 'zoomOut'} /></button>
    </React.Fragment>
  );
}
