// Depends on: React + ReactDOM (global UMD), sound.js (soundSettings, setSound, playSound), stats.js, Terms.jsx (Txt), Stage.jsx (Icon)
// The two buttons next to the lever. Options: volumes and full screen. Menu: stats, highscore, the intro and basic info.
// Everything that makes a sound must follow soundSettings / useSoundSettings.

function useSoundSettings() {
  var _s = React.useState(soundSettings);
  React.useEffect(function() {
    function onChange() { _s[1](Object.assign({}, soundSettings)); }
    window.addEventListener('soundchange', onChange);
    return function() { window.removeEventListener('soundchange', onChange); };
  }, []);
  return _s[0];
}
document.addEventListener('keydown', function(e) { if (e.key === 'm' || e.key === 'M') setSound({ muted: !soundSettings.muted }); });

// ─── Options ────────────────────────────────────────────────────────────────

function Volume({ label, name, settings }) {
  function set(e) { setSound({ [name]: +e.target.value / 100, muted: false }); }
  function sample() { if (name === 'effects') playSound('coin'); }
  return (
    <label>{label}
      <input type="range" id={'volume-' + name} min="0" max="100" step="5" value={Math.round(settings[name] * 100)} onChange={set} onPointerUp={sample} onKeyUp={sample} />
    </label>
  );
}

function Options() {
  var settings = useSoundSettings();
  var _full = React.useState(!!document.fullscreenElement), full = _full[0];
  React.useEffect(function() {
    function onChange() { _full[1](!!document.fullscreenElement); } // also when the player leaves with Escape
    document.addEventListener('fullscreenchange', onChange);
    return function() { document.removeEventListener('fullscreenchange', onChange); };
  }, []);
  function toggleFull() {
    (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(function() {});
  }
  return (
    <div id="options" className="popup" role="dialog" aria-label="Options">
      <Volume label="SFX" name="effects" settings={settings} />
      <Volume label="Music" name="music" settings={settings} />
      <button type="button" id="btn-mute" aria-pressed={settings.muted} title="M" onClick={function() { setSound({ muted: !settings.muted }); }}>{settings.muted ? 'Turn sound on' : 'Mute everything'}</button>
      {document.fullscreenEnabled && <button type="button" id="btn-fullscreen" onClick={toggleFull}>{full ? 'Leave full screen' : 'Full screen'}</button>}
    </div>
  );
}

// ─── Menu ───────────────────────────────────────────────────────────────────

function StatsPage() {
  return (
    <table className="numbers">
      <thead><tr><td /><th>This run</th><th>All runs</th></tr></thead>
      <tbody>{STATS.map(function(s) {
        var best = s[0] === 'depth' || s[0] === 'coins';
        return <tr key={s[0]}><th>{s[1]}</th><td>{s[0] === 'deaths' ? '' : runStats[s[0]]}</td><td>{(best ? 'best ' : '') + records.all[s[0]]}</td></tr>;
      })}</tbody>
    </table>
  );
}

function HighscorePage() {
  if (!records.best.length) return <p>Nobody has died in this machine yet. Give it time.</p>;
  return (
    <table className="numbers ranks">
      <thead><tr><td /><th>Coins</th><th>Depth</th><th>Killed by</th><th>Date</th></tr></thead>
      <tbody>{records.best.map(function(r, i) {
        return <tr key={i} className={r.last ? 'last' : ''}><th>{i + 1}</th><td>{r.coins}</td><td>{r.depth}</td><td>{r.killer}</td><td>{r.when}</td></tr>;
      })}</tbody>
    </table>
  );
}

function InfoPage() {
  return (
    <div className="info">
      <p>You are trapped inside a slot machine. Get as deep as you can, and gather coins on the way. When you die, the human outside wins them.</p>
      <h3>The lever</h3>
      <p>Drag it down to do what is written under it, or press Enter. Where there is a choice, pick an option first.</p>
      <h3>Your camp</h3>
      <p><Txt>{'{explore|Explore} to find chests with gear, or a feral threat. {rest|Rest} to heal, but you may be ambushed. Open the door to get one depth deeper. A doorman guards it, and every attack on him wears your gear down.'}</Txt></p>
      <h3>Fights</h3>
      <p><Txt>{'You strike first, unless you were {ambush|surprised in your sleep}. Every doorman also offers you a way around the fight. It is always a gamble.'}</Txt></p>
      <h3>Good to know</h3>
      <p>Click any gold word to see what it means. M mutes the sound, Escape closes a window.</p>
    </div>
  );
}

var MENU_PAGES = {
  stats: { button: 'Show stats', title: 'Stats', Page: StatsPage },
  highscore: { button: 'Show highscore', title: 'Highscore', Page: HighscorePage },
  info: { button: 'Basic info', title: 'Basic info', Page: InfoPage },
};

// ─── The buttons ────────────────────────────────────────────────────────────
// menu: left out in the intro, which only needs the options

function SystemButtons({ menu }) {
  var ref = React.useRef(null), pageRef = React.useRef(null);
  var _open = React.useState(null), open = _open[0]; // 'options', 'menu' or one of MENU_PAGES
  var page = MENU_PAGES[open], Page = page && page.Page;
  function show(what) { playSound(MENU_PAGES[what] ? 'page' : 'pick'); _open[1](what === open ? null : what); }

  // A click next to the window or Escape closes it. Escape must do nothing else then, like skipping the intro.
  React.useEffect(function() {
    if (!open) return;
    function onDown(e) {
      if (ref.current.contains(e.target) || (pageRef.current && pageRef.current.contains(e.target)) || e.target.closest('#tip')) return;
      _open[1](null);
    }
    function onKey(e) { if (e.key === 'Escape' && !document.getElementById('tip')) { e.stopPropagation(); _open[1](null); } }
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey, true);
    if (pageRef.current) pageRef.current.focus();
    return function() { document.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey, true); };
  }, [open]);

  return (
    <div className={'system' + (open ? ' open' : '')} ref={ref}>
      <button type="button" id="btn-options" title="Options" aria-label="Options" aria-expanded={open === 'options'} onClick={function() { show('options'); }}><Icon name="gear" /></button>
      {menu && <button type="button" id="btn-menu" title="Menu" aria-label="Menu" aria-expanded={open === 'menu'} onClick={function() { show('menu'); }}><Icon name="menu" /></button>}
      {open === 'options' && <Options />}
      {open === 'menu' && (
        <div id="menu" className="popup" role="dialog" aria-label="Menu">
          <button type="button" id="btn-stats" onClick={function() { show('stats'); }}>{MENU_PAGES.stats.button}</button>
          <button type="button" id="btn-highscore" onClick={function() { show('highscore'); }}>{MENU_PAGES.highscore.button}</button>
          <button type="button" id="btn-replay-intro" onClick={function() { _open[1](null); window.dispatchEvent(new Event('replayintro')); }}>Replay intro</button>
          <button type="button" id="btn-info" onClick={function() { show('info'); }}>{MENU_PAGES.info.button}</button>
        </div>
      )}
      {page && ReactDOM.createPortal(
        <div className="veil">
          <div id="menu-page" className="frame page-frame" ref={pageRef} tabIndex="-1" role="dialog" aria-label={page.title}>
            <h2>{page.title}</h2>
            <Page />
            <button type="button" id="btn-close-page" onClick={function() { show(open); }}>Close</button>
          </div>
        </div>, document.getElementById('app-shell'))}
    </div>
  );
}
