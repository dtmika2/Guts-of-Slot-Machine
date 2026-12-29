// Depends on: React (global UMD), Stage.jsx (Icon)
// Sound on/off and full screen. Everything that makes a sound must follow soundMuted / useMuted.

var soundMuted = false;
try { soundMuted = localStorage.getItem('muted') === '1'; } catch (e) { /* the choice is just not remembered */ }

function setSoundMuted(muted) {
  soundMuted = muted;
  try { localStorage.setItem('muted', muted ? '1' : '0'); } catch (e) { /* same */ }
  window.dispatchEvent(new Event('mutechange'));
}

function useMuted() {
  var _muted = React.useState(soundMuted);
  React.useEffect(function() {
    function onChange() { _muted[1](soundMuted); }
    window.addEventListener('mutechange', onChange);
    return function() { window.removeEventListener('mutechange', onChange); };
  }, []);
  return _muted[0];
}

function SystemButtons() {
  var muted = useMuted();
  var _full = React.useState(!!document.fullscreenElement), full = _full[0];
  React.useEffect(function() {
    function onChange() { _full[1](!!document.fullscreenElement); } // also when the player leaves with Escape
    document.addEventListener('fullscreenchange', onChange);
    return function() { document.removeEventListener('fullscreenchange', onChange); };
  }, []);
  function toggleFull() {
    (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(function() {});
  }
  var sound = muted ? 'Turn sound on' : 'Mute', screen = full ? 'Leave full screen' : 'Full screen';
  return (
    <div className="system">
      <button type="button" id="btn-mute" title={sound} aria-label={sound} onClick={function() { setSoundMuted(!muted); }}><Icon name={muted ? 'muted' : 'sound'} /></button>
      {document.fullscreenEnabled && <button type="button" id="btn-fullscreen" title={screen} aria-label={screen} onClick={toggleFull}><Icon name={full ? 'shrink' : 'grow'} /></button>}
    </div>
  );
}
