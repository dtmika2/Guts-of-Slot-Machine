// Depends on: nothing
// Cosmetic dungeon map. It has no influence on the game and does not represent anything real.
// The map is an endless sparse grid.
//   cells['x,y']  'path' | 'room' | 'door' | 'gate' (the closed door you came through). Anything else is rock.
//   trail         every tile you stood on, in order. MiniMap.jsx walks along it.
//   seen['x,y']   index in the trail from which this floor tile was first seen
//   legs          [{ dir, length }] the next two stretches. They are dug before you walk them, so the way on is always open.
//   dug           [x, y] where the last of them ends
//   forks         [x, y, direction] of the last tile of every side corridor

var MAP_SIGHT = 3; // tiles you see without a light source
var MAP_DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left

// sight: how many tiles you see from now on. Also in mapWalk and mapRoom.
function newMiniMap(sight) {
  var dir = Math.floor(Math.random() * 4), back = MAP_DIRS[(dir + 2) % 4];
  var map = { id: Math.random(), cells: { '0,0': 'path' }, seen: {}, trail: [], head: [0, 0], dug: [0, 0], legs: [], dir: dir, rooms: [], forks: [], sight: sight || MAP_SIGHT };
  map.cells[back[0] + ',' + back[1]] = 'gate';
  _mapDig(map);
  _mapDig(map);
  _mapStep(map, [0, 0]);
  return map;
}

function _copyMap(m) {
  return Object.assign({}, m, { cells: Object.assign({}, m.cells), seen: Object.assign({}, m.seen), trail: m.trail.slice(), rooms: m.rooms.slice(), forks: m.forks.slice(), legs: m.legs.slice() });
}

// Nothing but open tiles between two tiles. The last tile itself may be rock.
function mapClear(map, x0, y0, x1, y1) {
  var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
  for (var i = 1; i < n; i++) {
    var x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    if ((x !== x1 || y !== y1) && !map.cells[x + ',' + y]) return false;
  }
  return true;
}

// Stand on a tile and look around
function _mapStep(map, spot) {
  var x = spot[0], y = spot[1], at = map.trail.push(spot) - 1, far = map.sight;
  for (var dx = -far; dx <= far; dx++) {
    for (var dy = -far; dy <= far; dy++) {
      var key = (x + dx) + ',' + (y + dy);
      if (map.cells[key] && map.seen[key] === undefined && dx * dx + dy * dy <= far * far + 1 && mapClear(map, x, y, x + dx, y + dy)) map.seen[key] = at;
    }
  }
}

// Rock along the whole way, with a wall left on both sides
function _mapFree(map, x, y, dir, length) {
  var d = MAP_DIRS[dir];
  for (var i = 1; i <= length + 1; i++) {
    for (var s = -1; s <= 1; s++) {
      if (s !== 0 && i === 1) continue;
      if (map.cells[(x + d[0] * i + d[1] * s) + ',' + (y + d[1] * i + d[0] * s)]) return false;
    }
  }
  return true;
}

// Room for a 5x5 room and its walls
function _mapRoomFits(map, x, y, dir) {
  var d = MAP_DIRS[dir];
  for (var i = 1; i <= 7; i++) for (var s = -3; s <= 3; s++) {
    if (map.cells[(x + d[0] * i + d[1] * s) + ',' + (y + d[1] * i + d[0] * s)]) return false;
  }
  return true;
}

// Digs the next stretch: 3-6 tiles, straight on or around a corner, never straight back.
// Prefers ground that is still empty and leaves space for a room. exit: the direction is fixed, and the stretch short.
function _mapDig(map, exit) {
  var length = exit === undefined ? 3 + Math.floor(Math.random() * 4) : 3, x = map.dug[0], y = map.dug[1], i;
  var options = exit !== undefined ? [exit] : [map.dir, map.dir, (map.dir + 1) % 4, (map.dir + 3) % 4].sort(function() { return Math.random() - 0.5; });
  var free = options.filter(function(o) { return _mapFree(map, x, y, o, length); });
  var roomy = free.filter(function(o) { return _mapRoomFits(map, x + MAP_DIRS[o][0] * length, y + MAP_DIRS[o][1] * length, o); });
  var dir = roomy.concat(free, options)[0], d = MAP_DIRS[dir];
  for (i = 1; i <= length; i++) {
    var key = (x + d[0] * i) + ',' + (y + d[1] * i);
    if (!map.cells[key]) map.cells[key] = 'path';
  }
  if (exit === undefined && Math.random() < 0.45) { // a crossroad that leads nowhere in particular
    var fork = 1 + Math.floor(Math.random() * (length - 1)), side = (dir + (Math.random() < 0.5 ? 1 : 3)) % 4;
    var fx = x + d[0] * fork, fy = y + d[1] * fork;
    if (_mapFree(map, fx, fy, side, 4)) {
      for (i = 1; i <= 4; i++) map.cells[(fx + MAP_DIRS[side][0] * i) + ',' + (fy + MAP_DIRS[side][1] * i)] = 'path';
      map.forks.push([fx + MAP_DIRS[side][0] * 4, fy + MAP_DIRS[side][1] * 4, side]);
    }
  }
  map.dir = dir;
  map.dug = [x + d[0] * length, y + d[1] * length];
  map.legs.push({ dir: dir, length: length });
}

// The tiles of the next stretch, starting with the way around whatever is in the middle of a room
function _mapTakeLeg(map) {
  var leg = map.legs.shift(), way = map.wayOut || [], d = MAP_DIRS[leg.dir];
  for (var i = 1; i <= leg.length; i++) way = way.concat([[map.head[0] + d[0] * i, map.head[1] + d[1] * i]]);
  map.wayOut = null;
  map.head = way[way.length - 1];
  return way;
}

// One corridor step. last: a room comes next, so nothing more is dug behind the stretch that leads to it.
function mapWalk(old, sight, last) {
  var map = _copyMap(old);
  map.sight = sight || MAP_SIGHT;
  var way = _mapTakeLeg(map);
  while (map.legs.length < (last ? 1 : 2)) _mapDig(map);
  way.forEach(function(spot) { _mapStep(map, spot); });
  return map;
}

// The last corridor ends in a 5x5 room, entered on one side and left on another.
// type: 'loot' | 'combat' | 'witness'. shows: the time from which the map may tell what is inside.
function mapRoom(old, type, shows, sight) {
  var map = _copyMap(old);
  map.sight = sight || MAP_SIGHT;
  var way = _mapTakeLeg(map);
  while (map.legs.length) way = way.concat(_mapTakeLeg(map));
  var dir = map.dir, d = MAP_DIRS[dir];
  var cx = map.head[0] + d[0] * 4, cy = map.head[1] + d[1] * 4;
  function at(x, y) { return [cx + x, cy + y]; }
  for (var dx = -2; dx <= 2; dx++) {
    for (var dy = -2; dy <= 2; dy++) map.cells[at(dx, dy).join()] = 'room';
  }
  var exits = [dir, (dir + 1) % 4, (dir + 3) % 4].sort(function() { return Math.random() - 0.5; });
  var exit = exits.filter(function(o) { return _mapFree(map, cx + MAP_DIRS[o][0] * 3, cy + MAP_DIRS[o][1] * 3, o, 5); })[0];
  if (exit === undefined) exit = exits[0];
  var e = MAP_DIRS[exit];
  map.cells[at(-d[0] * 3, -d[1] * 3).join()] = 'door';
  map.cells[at(e[0] * 3, e[1] * 3).join()] = 'door';
  map.head = at(e[0] * 3, e[1] * 3);
  map.dug = map.head;
  _mapDig(map, exit);
  _mapDig(map);

  // Through the door, then stop right in front of what is in the middle. The whole room comes into view.
  way.concat([at(-d[0] * 3, -d[1] * 3), at(-d[0] * 2, -d[1] * 2)]).forEach(function(spot) { _mapStep(map, spot); });
  for (dx = -2; dx <= 2; dx++) for (dy = -2; dy <= 2; dy++) {
    var key = at(dx, dy).join();
    if (map.seen[key] === undefined) map.seen[key] = map.trail.length - 1;
  }
  _mapStep(map, at(-d[0], -d[1]));

  var s = exit === dir ? [d[1], d[0]] : e; // sidestep
  map.wayOut = [at(s[0] - d[0], s[1] - d[1]), at(s[0], s[1])];
  if (exit === dir) map.wayOut.push(at(s[0] + d[0], s[1] + d[1]), at(d[0], d[1]));
  map.wayOut.push(at(e[0] * 2, e[1] * 2), at(e[0] * 3, e[1] * 3));
  map.rooms.push({ x: cx, y: cy, type: type, shows: shows || 0 });
  return map;
}
