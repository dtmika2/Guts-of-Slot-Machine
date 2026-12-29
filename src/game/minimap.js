// Depends on: nothing
// Cosmetic dungeon map. It has no influence on the game and does not represent anything real.
// The map is an endless sparse grid: cells['x,y'] = 'path' | 'room' | 'door'. seen['x,y'] = explored.

var MAP_SIGHT = 3;
var MAP_DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left

function newMiniMap() {
  var map = { cells: { '0,0': 'path' }, seen: {}, head: [0, 0], player: [0, 0], dir: Math.floor(Math.random() * 4), rooms: [] };
  _mapLook(map, 0, 0);
  return map;
}

function _copyMap(m) {
  return Object.assign({}, m, { cells: Object.assign({}, m.cells), seen: Object.assign({}, m.seen), rooms: m.rooms.slice() });
}

function _mapLook(map, x, y) {
  for (var dx = -MAP_SIGHT; dx <= MAP_SIGHT; dx++) {
    for (var dy = -MAP_SIGHT; dy <= MAP_SIGHT; dy++) {
      if (dx * dx + dy * dy <= MAP_SIGHT * MAP_SIGHT + 1) map.seen[(x + dx) + ',' + (y + dy)] = true;
    }
  }
}

function _mapFree(map, x, y, dir, length) {
  for (var i = 1; i <= length; i++) {
    if (map.cells[(x + MAP_DIRS[dir][0] * i) + ',' + (y + MAP_DIRS[dir][1] * i)]) return false;
  }
  return true;
}

// Straight on, or a turn. Never straight back. Prefers ground that is still empty.
function _mapPickDir(map, length) {
  var options = [map.dir, map.dir, (map.dir + 1) % 4, (map.dir + 3) % 4].sort(function() { return Math.random() - 0.5; });
  var free = options.filter(function(d) { return _mapFree(map, map.head[0], map.head[1], d, length); });
  return free.length > 0 ? free[0] : map.dir;
}

// One corridor step: 3-6 blocks.
function mapWalk(old) {
  var map = _copyMap(old);
  var length = 3 + Math.floor(Math.random() * 4);
  // The first move out of a room goes straight through its exit.
  var dir = map.leavingRoom ? map.dir : _mapPickDir(map, length);
  map.leavingRoom = false;
  var x = map.head[0], y = map.head[1];
  var fork = Math.random() < 0.35 ? 1 + Math.floor(Math.random() * (length - 1)) : -1;
  for (var i = 1; i <= length; i++) {
    x += MAP_DIRS[dir][0];
    y += MAP_DIRS[dir][1];
    if (!map.cells[x + ',' + y]) map.cells[x + ',' + y] = 'path';
    _mapLook(map, x, y);
    if (i === fork) { // a crossroad that leads nowhere in particular
      var side = MAP_DIRS[(dir + (Math.random() < 0.5 ? 1 : 3)) % 4];
      for (var j = 1; j <= 4; j++) {
        var key = (x + side[0] * j) + ',' + (y + side[1] * j);
        if (map.cells[key]) break;
        map.cells[key] = 'path';
      }
    }
  }
  map.dir = dir;
  map.head = map.player = [x, y];
  return map;
}

// A 5x5 room at the end of the corridor, entered on one side and left on another.
function mapRoom(old, type) {
  var map = _copyMap(old);
  var dir = map.dir, d = MAP_DIRS[dir];
  var cx = map.head[0] + d[0] * 3, cy = map.head[1] + d[1] * 3;
  for (var dx = -2; dx <= 2; dx++) {
    for (var dy = -2; dy <= 2; dy++) map.cells[(cx + dx) + ',' + (cy + dy)] = 'room';
  }
  var exits = [dir, (dir + 1) % 4, (dir + 3) % 4].sort(function() { return Math.random() - 0.5; });
  var exit = exits.filter(function(o) { return _mapFree(map, cx + MAP_DIRS[o][0] * 2, cy + MAP_DIRS[o][1] * 2, o, 5); })[0];
  if (exit === undefined) exit = exits[0];
  var e = MAP_DIRS[exit];
  map.cells[(cx - d[0] * 2) + ',' + (cy - d[1] * 2)] = 'door';
  map.cells[(cx + e[0] * 2) + ',' + (cy + e[1] * 2)] = 'door';
  _mapLook(map, cx, cy);
  for (var rx = -2; rx <= 2; rx++) for (var ry = -2; ry <= 2; ry++) map.seen[(cx + rx) + ',' + (cy + ry)] = true;
  map.rooms.push({ x: cx, y: cy, type: type });
  map.player = [cx, cy];
  map.head = [cx + e[0] * 2, cy + e[1] * 2];
  map.dir = exit;
  map.leavingRoom = true;
  return map;
}
