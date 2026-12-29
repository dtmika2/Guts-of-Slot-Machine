// Depends on: React (global UMD), SystemButtons.jsx (useMuted)
// Background music: one track per depth, crossfaded. Starts with the first click, because browsers block it before that.

var MUSIC_TRACKS = [
  'Assets/Music/Coins abundance.mp3',
  'Assets/Music/Not a single step more, please no.mp3',
  'Assets/Music/One coin, one life.mp3',
  'Assets/Music/Reality is twisting.mp3',
];

function useMusic(phase, depth) {
  var audioA     = React.useRef(new Audio());
  var audioB     = React.useRef(new Audio());
  var activeRef  = React.useRef('A');
  var songMapRef = React.useRef([]);
  var fadingRef  = React.useRef(null);
  var startedRef = React.useRef(false);
  var wasOverRef = React.useRef(false);

  function buildSongMap() {
    var shuffled = MUSIC_TRACKS.slice().sort(function() { return Math.random() - 0.5; });
    var map = [];
    for (var i = 0; i < 20; i++) map.push(shuffled[i % shuffled.length]);
    songMapRef.current = map;
  }

  function crossfadeTo(src) {
    if (fadingRef.current) clearInterval(fadingRef.current);
    var outEl = activeRef.current === 'A' ? audioA.current : audioB.current;
    var inEl  = activeRef.current === 'A' ? audioB.current : audioA.current;
    var startOutVol = outEl.volume;
    inEl.src    = src;
    inEl.loop   = true;
    inEl.volume = 0;
    inEl.play().catch(function() {});
    var steps = 40;
    var step  = 0;
    fadingRef.current = setInterval(function() {
      step++;
      var progress = step / steps;
      outEl.volume = Math.max(0, startOutVol * (1 - progress));
      inEl.volume  = Math.min(1, progress);
      if (step >= steps) {
        clearInterval(fadingRef.current);
        fadingRef.current = null;
        outEl.pause();
        outEl.src = '';
        activeRef.current = activeRef.current === 'A' ? 'B' : 'A';
      }
    }, 2000 / steps);
  }

  // Initial mount: build song map, start playing (retry on first click if autoplay blocked)
  React.useEffect(function() {
    buildSongMap();
    function tryStart() {
      if (startedRef.current) return;
      var el = audioA.current;
      el.src    = songMapRef.current[0];
      el.loop   = true;
      el.volume = 1;
      el.play().then(function() {
        startedRef.current = true;
        document.removeEventListener('click', tryStart);
      }).catch(function() {});
    }
    tryStart();
    document.addEventListener('click', tryStart);
    return function() { document.removeEventListener('click', tryStart); };
  }, []);

  var muted = useMuted();
  React.useEffect(function() { audioA.current.muted = audioB.current.muted = muted; }, [muted]);

  // Depth change → crossfade to the track for this level
  React.useEffect(function() {
    if (!startedRef.current || depth === 0) return;
    crossfadeTo(songMapRef.current[depth] || songMapRef.current[depth % MUSIC_TRACKS.length]);
  }, [depth]);

  // Phase change → fade out on game over; start fresh map on restart
  React.useEffect(function() {
    if (phase === 'game_over') {
      wasOverRef.current = true;
      if (fadingRef.current) clearInterval(fadingRef.current);
      var el = activeRef.current === 'A' ? audioA.current : audioB.current;
      var vol = el.volume;
      fadingRef.current = setInterval(function() {
        vol = Math.max(0, vol - 0.05);
        el.volume = vol;
        if (vol <= 0) {
          clearInterval(fadingRef.current);
          fadingRef.current = null;
          el.pause();
        }
      }, 80);
    }
    if (phase === 'action_select' && depth === 0 && wasOverRef.current) {
      wasOverRef.current = false;
      buildSongMap();
      crossfadeTo(songMapRef.current[0]);
    }
  }, [phase]);
}
