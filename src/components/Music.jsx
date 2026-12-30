// Depends on: React (global UMD), sound.js, SystemButtons.jsx (useSoundSettings)
// Background music: one track per depth, crossfaded. Starts with the first click, because browsers block it before that.

var MUSIC_TRACKS = [
  'Assets/Music/Coins abundance.mp3',
  'Assets/Music/Not a single step more, please no.mp3',
  'Assets/Music/One coin, one life.mp3',
  'Assets/Music/Reality is twisting.mp3',
];

// Silences the game's music while the intro plays again
var _musicHeld = false;
function holdMusic(on) { _musicHeld = on; setSound({}); }

// iPhones ignore the volume of a player. There the music goes through a mixer, which has one.
var VOLUME_WORKS = (function() { var a = new Audio(); a.volume = .5; return a.volume === .5; })();
var SILENCE = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YZAB' + 'A'.repeat(536) + '';
var _mixer = null;
function _mix(el) {
  if (VOLUME_WORKS || el.fader) return;
  _mixer = _mixer || new (window.AudioContext || window.webkitAudioContext)();
  el.fader = _mixer.createGain();
  _mixer.createMediaElementSource(el).connect(el.fader).connect(_mixer.destination);
}

function useMusic(phase, depth) {
  var audioA     = React.useRef(new Audio());
  var audioB     = React.useRef(new Audio());
  var activeRef  = React.useRef('A');
  var songMapRef = React.useRef([]);
  var fadingRef  = React.useRef(null);
  var startedRef = React.useRef(false);
  var wasOverRef = React.useRef(false);

  // level: how far the track is faded in. The volume also depends on what the player has set.
  function setLevel(el, level) {
    var loud = _musicHeld ? 0 : level * soundSettings.music;
    el.level = level;
    if (el.fader) el.fader.gain.value = soundSettings.muted ? 0 : loud; else el.volume = loud;
  }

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
    var startOutVol = outEl.level || 0;
    inEl.src    = src;
    inEl.loop   = true;
    setLevel(inEl, 0);
    inEl.play().catch(function() {});
    var steps = 40;
    var step  = 0;
    fadingRef.current = setInterval(function() {
      step++;
      var progress = step / steps;
      setLevel(outEl, Math.max(0, startOutVol * (1 - progress)));
      setLevel(inEl, Math.min(1, progress));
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
    var starting = false;
    function tryStart() {
      if (startedRef.current || starting) return;
      starting = true;
      var el = audioA.current, other = audioB.current;
      if (screenFit.touch) { // each player needs a touch before it may start by itself later
        _mix(el); _mix(other);
        if (_mixer) _mixer.resume();
        other.src = SILENCE;
        other.play().catch(function() {});
      }
      el.src    = songMapRef.current[0];
      el.loop   = true;
      setLevel(el, 1);
      el.play().then(function() {
        startedRef.current = true;
        stopTrying();
      }).catch(function() { starting = false; });
    }
    // Pulling the lever with a finger is no click, but a touch that ends
    function stopTrying() { ['click', 'touchend'].forEach(function(n) { document.removeEventListener(n, tryStart); }); }
    if (!screenFit.touch) tryStart();
    ['click', 'touchend'].forEach(function(n) { document.addEventListener(n, tryStart); });
    return stopTrying;
  }, []);

  var settings = useSoundSettings();
  React.useEffect(function() {
    [audioA.current, audioB.current].forEach(function(el) { el.muted = settings.muted; setLevel(el, el.level || 0); });
  }, [settings]);

  // Silent while the player is in another app, or holds the phone upright
  React.useEffect(function() {
    var stopped = [];
    function onAway() {
      if (isAway()) {
        stopped = [audioA.current, audioB.current].filter(function(el) { return !el.paused; });
        stopped.forEach(function(el) { el.pause(); });
      } else {
        if (_mixer) _mixer.resume();
        stopped.forEach(function(el) { if (el.getAttribute('src')) el.play().catch(function() {}); });
        stopped = [];
      }
    }
    window.addEventListener('awaychange', onAway);
    return function() { window.removeEventListener('awaychange', onAway); };
  }, []);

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
      var vol = el.level || 0;
      fadingRef.current = setInterval(function() {
        vol = Math.max(0, vol - 0.05);
        setLevel(el, vol);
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
