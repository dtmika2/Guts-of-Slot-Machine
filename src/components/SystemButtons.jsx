// Depends on: React + ReactDOM (global UMD), sound.js (soundSettings, setSound, playSound), stats.js, enemies.js, witnesses.js, Achievements.jsx, Terms.jsx (Txt), Stage.jsx (Icon)
// The two buttons next to the lever. Options: volumes and full screen. Menu: stats, highscore, achievements, the intro and basic info.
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

// Only an icon. Its scale appears next to it while the pointer is on it, and stays after a click.
function Volume({ label, name, icon, settings, shown, onShow, onPin }) {
  function set(e) { setSound({ [name]: +e.target.value / 100, muted: false }); }
  function sample() { if (name === 'effects') playSound('coin'); }
  return (
    <div className="volume" onPointerEnter={onShow}>
      <button type="button" id={'btn-' + name} className={settings.muted || !settings[name] ? 'off' : ''} title={label} aria-label={label} aria-expanded={shown} onClick={onPin}><Icon name={icon} /></button>
      {shown && <label className="scale">{label}
        <input type="range" id={'volume-' + name} min="0" max="100" step="5" value={Math.round(settings[name] * 100)} onChange={set} onPointerUp={sample} onKeyUp={sample} />
      </label>}
    </div>
  );
}

function FullscreenButton({ onPointerEnter }) {
  var _full = React.useState(!!document.fullscreenElement), full = _full[0];
  React.useEffect(function() {
    function onChange() { _full[1](!!document.fullscreenElement); } // also when the player leaves with Escape
    document.addEventListener('fullscreenchange', onChange);
    return function() { document.removeEventListener('fullscreenchange', onChange); };
  }, []);
  function toggle() {
    rememberFullscreen(!full);
    (full ? document.exitFullscreen() : goFullscreen()).catch(function() {});
  }
  if (!document.fullscreenEnabled) return null;
  var label = full ? 'Leave full screen' : 'Full screen';
  return <button type="button" id="btn-fullscreen" title={label} aria-label={label} onClick={toggle} onPointerEnter={onPointerEnter}><Icon name={full ? 'shrink' : 'grow'} /></button>;
}

// fullscreen: left out in the intro, which has that button outside
function Options({ fullscreen }) {
  var settings = useSoundSettings();
  var _shown = React.useState(null), shown = _shown[0], _pin = React.useState(null), pinned = _pin[0];
  function hide() { _shown[1](null); _pin[1](null); }
  function volume(label, name, icon) {
    return <Volume label={label} name={name} icon={icon} settings={settings} shown={shown === name}
      onShow={function() { if (shown !== name) { _shown[1](name); _pin[1](null); } }}
      onPin={function() { _shown[1](pinned === name ? null : name); _pin[1](pinned === name ? null : name); }} />;
  }
  // e.buttons: the pointer may leave the window while it drags the scale
  return (
    <div id="options" className="popup icons" role="dialog" aria-label="Options" onPointerLeave={function(e) { if (!pinned && !e.buttons) hide(); }}>
      {volume('SFX', 'effects', 'sound')}
      {volume('Music', 'music', 'note')}
      <button type="button" id="btn-mute" className={settings.muted ? 'on' : ''} aria-pressed={settings.muted} title={settings.muted ? 'Turn sound on (M)' : 'Mute everything (M)'} aria-label="Mute everything"
        onClick={function() { setSound({ muted: !settings.muted }); }} onPointerEnter={hide}><Icon name="muted" /></button>
      {fullscreen && <FullscreenButton onPointerEnter={hide} />}
    </div>
  );
}

// ─── Menu ───────────────────────────────────────────────────────────────────

function StatsPage() {
  var ferals = EXPLORE_ENEMIES.reduce(function(n, e) { return n + e.variants.length; }, 0);
  // How many there are. The number of feral threats stays unknown until all were met.
  var of = { met: '/' + WITNESSES.length, ferals: '/' + (records.all.ferals >= ferals ? ferals : '?') };
  return (
    <div className="columns">{STAT_COLUMNS.map(function(list, i) {
      return (
        <table className="numbers" key={i}>
          <thead><tr><td /><th>This run</th><th>All runs</th></tr></thead>
          <tbody>{list.map(function(s) {
            var id = s[0], best = id === 'depth' || id === 'coins';
            // Nobody knows about the witnesses before the first one shows up
            if ((id === 'witnesses' || id === 'met') && !records.all.witnesses) return <tr key={id}><th>?</th><td /><td /></tr>;
            return <tr key={id}><th>{s[1]}</th><td>{id === 'deaths' ? '' : runStats[id] + (of[id] || '')}</td><td>{(best ? 'best ' : '') + records.all[id] + (of[id] || '')}</td></tr>;
          })}</tbody>
        </table>
      );
    })}</div>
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
      <p>{screenFit.phone ? 'Swipe down anywhere on the right to do what is written under it.' : 'Drag it down to do what is written under it, or press Enter.'} Where there is a choice, pick an option first.</p>
      <h3>Your camp</h3>
      <p><Txt>{'{explore|Explore} to find chests with gear, or a feral threat. {rest|Rest} to heal, but you may be ambushed. Open the door to get one depth deeper. A doorman guards it, and every attack on him wears your gear down.'}</Txt></p>
      <h3>Fights</h3>
      <p><Txt>{'You strike first, unless you were {ambush|surprised in your sleep}. Every doorman also offers you a way around the fight. It is always a gamble.'}</Txt></p>
      <h3>Good to know</h3>
      <p>{clickWord(true) + ' any gold word to see what it means.' + (screenFit.touch ? '' : ' M mutes the sound, Escape closes a window.')}</p>
      {IS_IPHONE && !ON_HOME_SCREEN && <p>For full screen, put the game on your home screen: Share, then Add to Home Screen. It keeps its own runs and stats there.</p>}
    </div>
  );
}

// Stats, highscore and achievements as a file
function BackupPage() {
  var _said = React.useState(''), file = React.useRef(null);
  function save() {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([recordsFile()], { type: 'application/json' }));
    a.download = 'guts-of-slot-machine.json';
    a.click();
    setTimeout(function() { URL.revokeObjectURL(a.href); }, 1000);
    _said[1]('Saved. Look among your downloads.');
  }
  function load(e) {
    var chosen = e.target.files[0];
    e.target.value = '';
    if (chosen) chosen.text().then(function(text) {
      _said[1](readRecordsFile(text) ? 'Loaded. This browser remembers it from now on.' : 'This is not a file from this game. Nothing has changed.');
    });
  }
  return (
    <div className="info">
      <p>Everything is remembered in this browser only. Save your stats, highscore and achievements as a file to keep them safe, or to take them to another browser. The run you are playing is not in it.</p>
      <p className="files">
        <button type="button" id="btn-save-file" onClick={save}>Save to a file</button>
        <button type="button" id="btn-load-file" onClick={function() { file.current.click(); }}>Load from a file</button>
        <input type="file" id="records-file" accept=".json,application/json" hidden ref={file} onChange={load} />
      </p>
      <p>Loading replaces the stats, highscore and achievements in this browser. Your run stays as it is.</p>
      <p role="status"><strong>{_said[0]}</strong></p>
    </div>
  );
}

var MENU_PAGES = {
  stats: { button: 'Show stats', title: 'Stats', Page: StatsPage, wide: true },
  highscore: { button: 'Show highscore', title: 'Highscore', Page: HighscorePage },
  achievements: { button: 'Show achievements', title: 'Achievements', Page: AchievementsPage },
  backup: { button: 'Keep a copy', title: 'Keep a copy', Page: BackupPage },
  info: { button: 'Basic info', title: 'Basic info', Page: InfoPage },
};

// ─── The buttons ────────────────────────────────────────────────────────────
// menu: left out in the intro, which has the full screen button there instead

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
      {!menu && <FullscreenButton />}
      {open === 'options' && <Options fullscreen={menu} />}
      {open === 'menu' && (
        <div id="menu" className="popup" role="dialog" aria-label="Menu">
          <button type="button" id="btn-stats" onClick={function() { show('stats'); }}>{MENU_PAGES.stats.button}</button>
          <button type="button" id="btn-highscore" onClick={function() { show('highscore'); }}>{MENU_PAGES.highscore.button}</button>
          <button type="button" id="btn-achievements" onClick={function() { show('achievements'); }}>{MENU_PAGES.achievements.button}</button>
          <button type="button" id="btn-replay-intro" onClick={function() { _open[1](null); window.dispatchEvent(new Event('replayintro')); }}>Replay intro</button>
          <button type="button" id="btn-backup" onClick={function() { show('backup'); }}>{MENU_PAGES.backup.button}</button>
          <button type="button" id="btn-info" onClick={function() { show('info'); }}>{MENU_PAGES.info.button}</button>
        </div>
      )}
      {page && ReactDOM.createPortal(
        <div className="veil">
          <div id="menu-page" className={'frame page-frame' + (page.wide ? ' wide' : '')} ref={pageRef} tabIndex="-1" role="dialog" aria-label={page.title}>
            <h2>{page.title}</h2>
            <div className="page-body" ref={markMore} onScroll={function(e) { markMore(e.currentTarget); }}><Page /></div>
            <button type="button" id="btn-close-page" onClick={function() { show(open); }}>Close</button>
          </div>
        </div>, document.getElementById('app-shell'))}
    </div>
  );
}
