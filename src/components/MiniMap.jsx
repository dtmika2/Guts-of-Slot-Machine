// Depends on: React (global UMD), minimap.js (newMiniMap, mapWalk, mapRoom)
// useMiniMap follows the game phases and keeps the cosmetic map; MiniMap draws it.

function useMiniMap(state) {
  var _m = React.useState(newMiniMap);
  var map = _m[0], setMap = _m[1];
  var last = React.useRef({ depth: state.depth, phase: state.phase, step: 0 });

  React.useEffect(function() {
    var was = last.current;
    last.current = { depth: state.depth, phase: state.phase, step: state.exploreStep };
    // A new depth or a new game starts on blank paper
    if (state.depth !== was.depth || (was.phase === 'game_over' && state.phase !== 'game_over')) {
      setMap(newMiniMap());
      return;
    }
    if (state.phase === 'exploring' && was.phase !== 'exploring') {
      setMap(mapWalk);
    } else if (state.phase === 'exploring' && state.exploreStep > was.step) {
      setMap(mapWalk);
    } else if (state.phase === 'explore_reveal' && was.phase === 'exploring' && state.exploreOutcome) {
      var type = state.exploreOutcome.type;
      setMap(function(m) { return mapRoom(m, type); });
    }
  }, [state.phase, state.exploreStep, state.depth]);

  return map;
}

var MAP_VIEW = 20;  // blocks shown in each direction
var MAP_BLOCK = 8;  // pixels per block

function MiniMap({ map }) {
  var canvasRef = React.useRef(null);

  React.useEffect(function() {
    var ctx = canvasRef.current.getContext('2d');
    var size = MAP_VIEW * MAP_BLOCK;
    var left = map.player[0] - MAP_VIEW / 2, top = map.player[1] - MAP_VIEW / 2;
    var colors = { path: '#5a4a32', room: '#7a6236', door: '#c9921a' };
    ctx.fillStyle = '#0b0a08';
    ctx.fillRect(0, 0, size, size);
    for (var x = 0; x < MAP_VIEW; x++) {
      for (var y = 0; y < MAP_VIEW; y++) {
        var key = (left + x) + ',' + (top + y);
        if (map.seen[key]) {
          ctx.fillStyle = map.cells[key] ? colors[map.cells[key]] : '#15130f';
          ctx.fillRect(x * MAP_BLOCK, y * MAP_BLOCK, MAP_BLOCK, MAP_BLOCK);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.035)';
        ctx.strokeRect(x * MAP_BLOCK + 0.5, y * MAP_BLOCK + 0.5, MAP_BLOCK, MAP_BLOCK);
      }
    }
    function mark(mx, my, color, r) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc((mx - left + 0.5) * MAP_BLOCK, (my - top + 0.5) * MAP_BLOCK, r, 0, Math.PI * 2);
      ctx.fill();
    }
    map.rooms.forEach(function(r) { mark(r.x, r.y, r.type === 'loot' ? '#ffd35a' : '#cc3333', 4); });
    mark(map.player[0], map.player[1], '#ffffff', 2.5);
  }, [map]);

  return (
    <canvas
      id="mini-map"
      ref={canvasRef}
      width={MAP_VIEW * MAP_BLOCK}
      height={MAP_VIEW * MAP_BLOCK}
      style={{ position: 'absolute', top: 12, right: 12, border: '1px solid #3a2e18', borderRadius: 4, opacity: 0.92, zIndex: 15, pointerEvents: 'none' }}
    />
  );
}
