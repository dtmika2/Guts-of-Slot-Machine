// Depends on: React (global UMD), phone.js (screenFit), lever.js, Terms.jsx, PictureEffects.jsx, MiniMap.jsx, combat.js (playerDebuffText), Moments.jsx (FxLayer, BreakLayer, useCount), Achievements.jsx (AwardLayer), sound.js
//
// The stage never goes away. It holds what is the same on every screen (the picture, the two orbs,
// the shield, depth, coins and the lever), so the picture can move from one layout to the next.
// Each screen only describes itself with a scene object:
//
//   key      changes when the screen changes
//   layout   'wide' (big picture), 'fight' or 'loot' (tarot card), 'bag' (backpack)
//   cls      extra classes: 'dim' fades the picture, 'walk' makes it clickable
//   art      picture; name is written under the card; alt describes it
//   tone     '' original black and white, 'gold' doormen and items, 'purple' cursed luck
//   effect   { kind, from, to, onDone } plays on top of the picture (PictureEffects.jsx)
//   lever    { id, label, what, pull, options }. pull: null locks the lever. For a choice between equal options use makeChoice
//   plate, inside, cap, strip, map      parts of wide scenes
//   log, right, under                   parts of the card layouts
//   children                            anything else

function Stage({ scene, state, map }) {
  var player = state.player;
  var stage = useStageFit();
  var focus = focusOf(scene.art);
  var name = scene.name || '';
  var count = useCount(state.coins || 0, state.chestCoins), heap = count[2];

  return (
    <div id="app-shell" ref={stage} className={[scene.layout, scene.cls || '', scene.lever.options ? 'choosing' : ''].join(' ')}>
      <svg className="sky" viewBox="0 0 1280 720" aria-hidden="true" fill="none" stroke="#77602f">
        <circle cx="560" cy="350" r="372" />
        <circle cx="560" cy="350" r="392" strokeDasharray="1 13" strokeWidth="3" strokeLinecap="round" />
        <circle cx="560" cy="350" r="470" opacity=".6" />
        <g fill="#d8b36c" stroke="none"><path d="M210 520l2 9 9 2-9 2-2 9-2-9-9-2 9-2zM824 640l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" /></g>
      </svg>

      <div id="view" className={'frame view ' + (scene.tone || '') + (scene.tone === 'purple' ? ' curse' : '')} onClick={scene.onPicture}>
        <div className="pic">
          <img id="art" src={pic(scene.art)} alt={scene.alt || name} decoding="sync" style={{ '--wide': focus.wide, '--card': focus.card }} />
          {scene.effect && <PictureEffect key={scene.effect.kind + scene.key} {...scene.effect} />}
          <div className="shade" />
          <div className="night" />
        </div>
        <h2 id="view-name" className={'name' + (name.length > 36 ? ' longer' : name.length > 22 ? ' long' : '')}>{name}</h2>
      </div>

      {scene.plate && <div id="plate" className={'frame plate zone' + (focus.plate === 'right' && !scene.inside && !scene.map ? ' on-right' : '')} key={'plate' + scene.key}>{scene.plate}</div>}
      {scene.inside}
      {scene.map && <div className="frame map zone"><MiniMap map={map} equipment={state.player.equipment} depth={state.depth} /></div>}
      {/* foot and mid only exist on phones (phone.css), everywhere else their parts are placed one by one */}
      <div className="foot">
        {scene.cap && <div id="caption" className="cap zone" aria-live="polite">{scene.cap}</div>}
        {scene.strip && <div id="strip" className="frame strip zone">{scene.strip}</div>}
      </div>

      <div className="mid">
      {scene.log}
      {scene.right && <div id="right" className="right zone" key={'right' + scene.layout}>{scene.right}</div>}
      {scene.under && <div id="under" className="under zone" key={'under' + scene.key}>{scene.under}</div>}
      </div>
      {scene.children}
      {heap && scene.layout === 'loot' && <div id="heap" className={'frame found-coins heap' + (heap.left ? '' : ' empty')}><CoinPile coins={heap.all} left={heap.left} /></div>}

      <Orb kind="hp" value={player.hp} max={player.maxHp} label="HP" />
      {player.shield > 0 && <button type="button" id="shield" className="shield" data-t="shield" aria-label={'Shield ' + player.shield}><ShieldArt broken={!!(player.equipment.shield && player.equipment.shield.broken)} /><b>{player.shield}</b></button>}
      {scene.layout !== 'wide' && scene.layout !== 'bag' && <div id="status" className="status"><StatusList state={state} /></div>}
      <Orb kind="mp" value={player.mana} max={player.maxMana} label="mana" />

      <div className="frame side">
        <Wheels label={<Term id="depth">Depth</Term>} value={state.depth} digits={3} id="depth" />
        <CoinCounter value={count[0]} gain={count[1]} />
        <SystemButtons menu />
        <Lever {...scene.lever} />
      </div>

      <BreakLayer />
      <AwardLayer />
      <FxLayer />
      <TipWindow state={state} closeOn={scene.key} />
      <svg className="defs" aria-hidden="true">
        <filter id="gold" colorInterpolationFilters="sRGB"><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="table" tableValues=".035 .36 .80 .97" /><feFuncG type="table" tableValues=".03 .28 .65 .92" /><feFuncB type="table" tableValues=".025 .15 .38 .78" /></feComponentTransfer></filter>
        <filter id="purple" colorInterpolationFilters="sRGB"><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="table" tableValues=".035 .29 .66 .94" /><feFuncG type="table" tableValues=".025 .16 .47 .88" /><feFuncB type="table" tableValues=".05 .44 .88 .99" /></feComponentTransfer></filter>
      </svg>
    </div>
  );
}

// Scales the stage to the window and keeps it centred, as measured in phone.js
function useStageFit() {
  var ref = React.useRef(null);
  useScreenFit();
  React.useLayoutEffect(function() {
    ref.current.style.transform = 'translate(' + screenFit.x + 'px,' + screenFit.y + 'px) scale(' + screenFit.k + ')';
  });
  return ref;
}

// Shows the component again when the screen changes. Returns screenFit
function useScreenFit() {
  var _n = React.useState(0);
  React.useLayoutEffect(function() {
    function onChange() { _n[1](function(n) { return n + 1; }); }
    window.addEventListener('fitchange', onChange);
    return function() { window.removeEventListener('fitchange', onChange); };
  }, []);
  return screenFit;
}

// The last line of a box fades while there is more to scroll to (.more in phone.css)
function markMore(box) { if (box) box.classList.toggle('more', box.scrollHeight - box.scrollTop > box.clientHeight + 6); }

// Covers everything while a phone is held upright (style.css shows it). On Android a tap also turns the game.
function TurnScreen() {
  var _fit = useScreenFit();
  if (!_fit.turn) return null;
  return (
    <div id="turn-screen" role="alert" onClick={goFullscreen}>
      <svg viewBox="0 0 120 120" aria-hidden="true"><rect className="was" x="39" y="14" width="42" height="78" rx="6" /><rect className="will" x="21" y="32" width="78" height="42" rx="6" /><path d="M22 90a50 50 0 0 0 30 22M52 112l-11 1M52 112l-6-9" /></svg>
      <h2>Turn your phone</h2>
      <p>The machine lies on its side. Your run stays as it is.</p>
      <p className="small">{document.fullscreenEnabled ? 'Or tap here.' : 'Nothing happens? Turn off the rotation lock of your phone.'}</p>
    </div>
  );
}

// Pixel art like the lever: gold rim, dark field. A broken shield has a crack.
function ShieldArt({ broken }) {
  var ref = React.useRef(null);
  React.useEffect(function() {
    var ctx = ref.current.getContext('2d'), cx = 12;
    // Half the width in row y
    function half(y) { return y < 0 || y > 28 ? -1 : y === 0 ? 10 : y < 13 ? 11 : Math.floor(11.6 * (1 - Math.pow((y - 13) / 15.5, 1.9))); }
    ctx.clearRect(0, 0, 25, 30);
    for (var y = 0; y <= 28; y++) for (var x = -half(y); x <= half(y); x++) {
      var deep = 0; // pixels to the nearest edge
      while (deep < 4 && Math.abs(x) < half(y) - deep && half(y - deep - 1) >= Math.abs(x) && half(y + deep + 1) >= Math.abs(x)) deep++;
      var light = x + y * .4 < 4;
      ctx.fillStyle = deep === 0 || deep === 3 ? LEVER_GOLD[0] : deep === 1 ? LEVER_GOLD[light ? 6 : 4] : deep === 2 ? LEVER_GOLD[light ? 4 : 2] : x < 0 ? '#3b342a' : (x + y) % 2 ? '#2a251d' : '#201c16';
      ctx.fillRect(cx + x, y, 1, 1);
    }
    if (broken) [[4, 0], [4, 1], [5, 2], [6, 3], [5, 4], [4, 5], [5, 6], [6, 7], [7, 8]].forEach(function(p) {
      ctx.fillStyle = LEVER_GOLD[0]; ctx.fillRect(cx + p[0], p[1], 2, 1);
      ctx.fillStyle = LEVER_GOLD[6]; ctx.fillRect(cx + p[0] + 2, p[1], 1, 1);
    });
  }, [broken]);
  return <canvas ref={ref} width="25" height="30" aria-hidden="true" />;
}

function Orb({ kind, value, max, label }) {
  var last = React.useRef(value);
  var _hurt = React.useState(0);
  var hurt = _hurt[0], setHurt = _hurt[1];
  React.useEffect(function() {
    if (kind === 'hp' && value < last.current) setHurt(function(n) { return n + 1; });
    last.current = value;
  }, [value]);
  React.useEffect(function() {
    if (!hurt) return;
    var t = setTimeout(function() { setHurt(0); }, 460);
    return function() { clearTimeout(t); };
  }, [hurt]);
  return (
    <div id={'orb-' + kind} className={'orb ' + kind + (hurt ? ' hurt' : '')}>
      <i className={value >= max ? 'full' : ''} style={{ height: Math.max(0, Math.min(100, value / max * 100)) + '%' }} />
      <b>{value}</b>
      <Term id={kind === 'hp' ? 'hp' : 'mana'}>of {max}<span className="not-phone"> {label}</span></Term>
    </div>
  );
}

function Wheels({ label, value, digits, id }) {
  var text = String(value).padStart(digits, '0');
  return (
    <div id={'stat-' + id} className={'wheels' + (text.length > 4 ? ' many' : '')}>
      {label}
      <b aria-label={value}>{text.split('').map(function(d, i) { return <i key={i} aria-hidden="true"><u key={d}>{d}</u></i>; })}</b>
    </div>
  );
}

// Runs up like the reels of a slot machine, with the gain in place of the label
function CoinCounter({ value, gain }) {
  return <Wheels label={gain ? <span id="coins-gained">{'+' + gain}</span> : <Term id="coins">Coins</Term>} value={value} digits={4} id="coins" />;
}

// What is working for or against the player right now
function StatusList({ state }) {
  var p = state.player, depth = state.depth, list = [];
  if (p.buffs.spellActive) list.push(['spell', 'Smite ready', '']);
  if (p.buffs.invisibilityActive) list.push(['invisibility', 'Invisible', '']);
  (state.playerDebuffs || []).forEach(function(d) {
    var v = enemyDebuffStrength(d, depth);
    list.push(d === 'poison' ? ['poison', 'Poisoned', ', −' + v + ' HP'] : d === 'fear' ? ['fear', 'Fear', ', −' + _pct(1 - v)] : ['darkMagic', 'Dark magic', ', ' + _pct(v)]);
  });
  return list.map(function(s) { return <div key={s[0]}><Term id={s[0]}>{s[1]}</Term>{s[2]}</div>; });
}

function Lever({ id, label, what, pull, options }) {
  var buttonRef = React.useRef(null), canvasRef = React.useRef(null), pullRef = React.useRef(null);
  pullRef.current = pull;
  React.useEffect(function() {
    return makeLever(buttonRef.current, canvasRef.current, function() { return pullRef.current; });
  }, []);
  return (
    <React.Fragment>
      <button type="button" id={id || 'lever'} ref={buttonRef} className="lever" aria-disabled={!pull} aria-label={label} aria-describedby="lever-what">
        <canvas ref={canvasRef} aria-hidden="true" />
        <strong style={pull ? null : { color: 'var(--dim)' }}>{label}</strong>
      </button>
      <div id="lever-what" className="what"><Txt>{what}</Txt></div>
      {options}
    </React.Fragment>
  );
}

// ─── Small parts used by several screens ────────────────────────────────────

// A choice that is not the lever. The whole area can be clicked, terms inside it still explain themselves.
// lit: this one is active right now. pressed: for choices that only set the lever, whether this one is picked.
function Choice({ id, label, disabled, onPick, icon, card, lit, pressed, children }) {
  return (
    <div className={'choice' + (lit ? ' lit' : disabled ? ' off' : '') + (card ? ' card-choice' : '') + (icon ? ' has-coin' : '')}>
      {icon && <span className="coin"><Icon name={icon} /></span>}
      <button type="button" id={id} className="pick" disabled={!!disabled} aria-pressed={pressed} onClick={onPick}>{label}</button>
      <div className="about">{children}</div>
    </div>
  );
}

// A decision between equal options. The player picks one, the lever does it.
//   picks    [pick, setPick] from App: the last pick, { key, id }
//   key      names the decision, so a pick never carries over to another one
//   first    id of the option the lever starts on. Don't start on something the player could regret.
//   options  [{ id, label, what, pull, disabled, title, icon, about }]
//              label, what   on the button below the lever, and under the lever while picked
//              title, about  the same option in more words, on its card. about: a text or a list of lines
//   locked   the lever does not work yet
// Returns lever and bar for the scene object, and card(id, toggle) to place a single card elsewhere.
// toggle: clicking the card again goes back to the first option.
// A pick that is no longer possible falls back to the first option.
function makeChoice(picks, key, first, options, locked) {
  function find(id) { return options.filter(function(o) { return o.id === id && !o.disabled; })[0]; }
  function pick(id) { playSound('pick'); picks[1]({ key: key, id: id }); }
  var picked = (picks[0] && picks[0].key === key && find(picks[0].id)) || find(first);
  function card(id, toggle) {
    var o = options.filter(function(x) { return x.id === id; })[0];
    return (
      <Choice card key={o.id} id={o.id + '-card'} icon={o.icon} label={o.title || o.label} disabled={o.disabled} lit={o === picked} pressed={o === picked}
        onPick={function() { pick(toggle && o === picked ? first : o.id); }}>{[].concat(o.about).map(function(line, i) { return <p key={i}><Txt>{line}</Txt></p>; })}</Choice>
    );
  }
  return {
    card: card,
    bar: <div className="spells">{options.map(function(o) { return card(o.id); })}</div>,
    lever: { id: 'lever-choice', label: picked.label, what: picked.what, pull: locked ? null : picked.pull,
      options: (
        <div id="lever-paths" className="paths" role="group" aria-label="What the lever does">
          {options.map(function(o) {
            return <button type="button" key={o.id} id={o.id} disabled={!!o.disabled} aria-pressed={o === picked} onClick={function() { pick(o.id); }}>{o.icon && <span className="coin"><Icon name={o.icon} /></span>}{o.label}</button>;
          })}
        </div>
      ) },
  };
}

var ICONS = {
  leave:  'M4 3h9v4.500h-2V5H6v14h5v-2.500h2V21H4zM14.500 6.500L21 12l-6.500 5.500V14H9v-4h5.500z',
  cross:  'M5.500 3L12 9.500 18.500 3 21 5.500 14.500 12 21 18.500 18.500 21 12 14.500 5.500 21 3 18.500 9.500 12 3 5.500z',
  lock:   'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 5a3.600 3.600 0 0 1 1.900 6.700L15.200 18H8.800l1.300-5.300A3.600 3.600 0 0 1 12 6z',
  torch:  'M12 1c.5 3 4.500 4.500 4.500 8.500A4.500 4.500 0 0 1 12 14a4.500 4.500 0 0 1-4.500-4.500c0-2 1-3.200 2-4.500.3 1.300.8 2 1.500 2.300C10.800 5 11 3 12 1zM8 15h8l-1 2.500h-1.500L13 23h-2l-.5-5.500H9z',
  tent:   'M11 3h2l.4 1.700L23 21h-7.500L12 13.500 8.500 21H1l9.600-16.300zM12 17l1.900 4h-3.800z',
  door:   'M3 22V11a9 9 0 0 1 18 0v11h-3V11a6 6 0 0 0-12 0v11zM7.500 22V11a4.500 4.500 0 0 1 9 0v11zM14 14v2.500h1.500V14z',
  spark:  'M12 1l2.600 8.400L23 12l-8.400 2.600L12 23l-2.600-8.400L1 12l8.400-2.600z',
  hood:   'M12 2C7 2 4 6.500 4 12c0 4-1 7-2 10h20c-1-3-2-6-2-10 0-5.500-3-10-8-10zm0 5c2.800 0 4.500 2.500 4.500 5.500 0 2.700-1.700 5-4.500 5s-4.500-2.300-4.500-5C7.500 9.500 9.200 7 12 7z',
  bag:    'M9 2h6v3h1.500C18.500 5 20 6.800 20 9v13H4V9c0-2.200 1.500-4 3.500-4H9zm1.600 1.600V5h2.800V3.600zM7 13v5.500h10V13h-3.500v1.800h-3V13zm0-3.500v1.700h10V9.500z',
  skull:  'M12 2C7 2 3.500 5.500 3.500 10c0 3 1.500 5 3.500 6.200V20h2v-2h1.500v2h3v-2H15v2h2v-3.800c2-1.200 3.500-3.200 3.500-6.200C20.500 5.500 17 2 12 2zM8.500 13a2.200 2.200 0 1 1 0-4.400 2.200 2.200 0 0 1 0 4.400zM15.500 13a2.200 2.200 0 1 1 0-4.400 2.200 2.200 0 0 1 0 4.400z',
  note:   'M9 4l11-2v13.500a3 3 0 1 1-2-2.800V7l-7 1.300v9.200a3 3 0 1 1-2-2.800z',
  pen:    'M20.500 2C12 3 6.500 8 5 15.500L3 21.500l1.500.5 2-5c7-.5 12-5.500 14-15zM7.500 15c2-4 5-7 9-9.500-3 3.500-5.500 6.500-7.500 9.500z',
  bone:   'M17 2a3 3 0 0 0-2.800 4L6 14.200A3 3 0 1 0 5 20a3 3 0 1 0 4.800-2L18 9.800A3 3 0 1 0 19.500 4.500 3 3 0 0 0 17 2z',
  eye:    'M12 5C6.500 5 2.500 9.500 1 12c1.500 2.500 5.500 7 11 7s9.500-4.500 11-7c-1.500-2.500-5.500-7-11-7zm0 11.500a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9zm0-2.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  drop:   'M12 2C9 7 5 11 5 15.500a7 7 0 0 0 14 0C19 11 15 7 12 2zm-3 13.500c0-1.500.5-2.500 1.500-4 0 3 .5 5 2.500 7-2.500.3-4-1-4-3z',
  sound:  'M2 9h4.500L12 4v16l-5.500-5H2zM15 8.200c1.300 1 2 2.300 2 3.800s-.7 2.800-2 3.800l-1-1.300c.9-.7 1.300-1.500 1.300-2.500s-.4-1.800-1.300-2.500zM18 5c2.300 1.800 3.500 4.100 3.500 7s-1.200 5.200-3.500 7l-1-1.400c1.800-1.500 2.800-3.300 2.800-5.600s-1-4.100-2.800-5.600z',
  muted:  'M2 9h4.500L12 4v16l-5.500-5H2zM15.200 8.100l2.900 2.900 2.900-2.900 1.200 1.200-2.900 2.900 2.900 2.900-1.200 1.200-2.900-2.900-2.900 2.900-1.200-1.200 2.900-2.900-2.900-2.900z',
  grow:   'M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zM19 14h2v7h-7v-2h5z',
  shrink: 'M8 3h2v7H3V8h5zM14 3h2v5h5v2h-7zM3 14h7v7H8v-5H3zM14 14h7v2h-5v5h-2z',
  zoomOut: 'M10 2a8 8 0 1 0 4.700 14.500l5.300 5.300 2-2-5.300-5.300A8 8 0 0 0 10 2zm0 2.400a5.600 5.600 0 1 1 0 11.200 5.600 5.600 0 0 1 0-11.200zM7 9h6v2H7z',
  zoomIn: 'M10 2a8 8 0 1 0 4.700 14.500l5.300 5.300 2-2-5.300-5.300A8 8 0 0 0 10 2zm0 2.400a5.600 5.600 0 1 1 0 11.200 5.600 5.600 0 0 1 0-11.200zM9 7h2v2h2v2h-2v2H9v-2H7V9h2z',
  gear:   'M10.1 4.2L10.4 1.1L13.6 1.1L13.9 4.2L16.2 5.2L18.5 3.1L20.9 5.5L18.8 7.8L19.8 10.1L22.9 10.4L22.9 13.6L19.8 13.9L18.8 16.2L20.9 18.5L18.5 20.9L16.2 18.8L13.9 19.8L13.6 22.9L10.4 22.9L10.1 19.8L7.8 18.8L5.5 20.9L3.1 18.5L5.2 16.2L4.2 13.9L1.1 13.6L1.1 10.4L4.2 10.1L5.2 7.8L3.1 5.5L5.5 3.1L7.8 5.2zM12 8.300a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400z',
  menu:   'M23.500.5C17 1 12.300 4.500 10.800 10L8.500 15.500l3.800-3.700C18 11.300 22 7 23.500.5zM4.500 3h9.300C10.800 4.800 9 7.200 8.200 10L6 16.300l1.300.9 5.800-3.400c1.700-.2 3.200-.7 4.400-1.500V16.800H8.500v2.700a2.500 2.500 0 0 1-5 0V8H1V6a3 3 0 0 1 3.500-3zM10 18.500h12v1a2.500 2.500 0 0 1-2.500 2.500H9.200c.5-.7.8-1.500.8-2.500z',
  paper:  'M5 2h11l3.500 3.500V22H5zm3 6v1.600h8.500V8zm0 4v1.600h8.500V12zm0 4v1.600h5V16z',
};
function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={ICONS[name]} /></svg>;
}

function Moons({ n, of, bad }) {
  var dots = [];
  for (var i = 0; i < of; i++) dots.push(<i key={i} className={i < n ? 'on' : ''} />);
  return <span className={'moons' + (bad ? ' bad' : '')} role="img" aria-label={n + ' of ' + of}>{dots}</span>;
}

// What a line in the log means for the player. Each has its own shade of gold (.log .dealt and so on in style.css).
// Everything else is lore.
var LOG_TONES = {
  dealt: ['player_hit', 'player_spell_hit', 'double_attack', 'masochism_active', 'invisibility_strike', 'poison_tick_enemy', 'dark_magic_skip_enemy'],
  taken: ['enemy_hit', 'poison_tick_player', 'dark_magic_skip_player', 'fear_active', 'gear_worn', 'item_broken', 'shield_broken', 'rest_ambush', 'death'],
  missed: ['player_dodge', 'enemy_dodge', 'shield_absorb_player', 'shield_absorb_enemy'],
  // What came of a choice, a gamble or the whole fight
  outcome: ['metalhead_play_success', 'metalhead_play_fail', 'metalhead_refuse', 'demon_sign', 'demon_mood_up', 'demon_mood_down', 'demon_escape', 'demon_fight_anyway',
    'imp_flip_win', 'imp_flip_loss', 'imp_surrender', 'imp_heal', 'moose_limb_dodge', 'moose_limb_hit', 'moose_collapse', 'thing_look', 'thing_reveal',
    'toll_paid', 'toll_short', 'toll_last', 'toll_pass', 'repo_hand_over', 'combat_end', 'boss_defeated', 'depth_hp_gain', 'loot_scent', 'loot_closer', 'rest', 'compartment'],
};
function logTone(type) { return Object.keys(LOG_TONES).filter(function(tone) { return LOG_TONES[tone].indexOf(type) !== -1; })[0] || 'lore'; }

// The log, newest round on top. Inside a round it reads from top to bottom.
function LogView({ entries }) {
  var ref = React.useRef(null);
  var rounds = [{ title: '', lines: [] }];
  entries.forEach(function(e) {
    if (e.type === 'round_divider') {
      var next = { title: e.round === 'ambush' ? 'Ambush' : 'Round ' + (e.round + 1), lines: [] };
      // The Imp's coin lands before the round is announced, but belongs to it
      var prev = rounds[rounds.length - 1].lines, coin = prev[prev.length - 1];
      if (coin && /^imp_flip/.test(coin.type)) next.lines.push(prev.pop());
      rounds.push(next);
    } else {
      rounds[rounds.length - 1].lines.push(e);
    }
  });
  rounds = rounds.filter(function(r) { return r.lines.length > 0; }).reverse();
  React.useEffect(function() { if (ref.current) ref.current.scrollTop = 0; }, [entries.length]);
  return (
    <div id="combat-log" className="log zone" ref={ref} tabIndex="0" aria-live="polite" aria-label="What happened">
      {rounds.map(function(r, i) {
        return (
          <section key={rounds.length - i}>
            {r.title && <h4>{r.title}</h4>}
            {r.lines.map(function(e, j) { return <p key={j} className={logTone(e.type)}><Txt>{e.text}</Txt></p>; })}
          </section>
        );
      })}
    </div>
  );
}

// ─── Showing items ──────────────────────────────────────────────────────────

function itemArt(item) { return item.image || SLOT_IMAGES[item.slot]; }
function itemTone(item) { return item.cursed ? 'purple' : 'gold'; }
// A find that is worse than what the player wears stays black and white
function findTone(item, player) {
  return !item.cursed && itemIsWeaker(item, player.equipment[item.slot], player.shield) ? '' : itemTone(item);
}
function itemTitle(item) { return item.baseName || item.name; }

// Small framed picture of an item. className decides where it goes. found: the player, if this is a find to compare.
function ItemFrame({ item, className, art, found }) {
  var tone = art ? 'gold' : found ? findTone(item, found) : itemTone(item), title = art ? '' : itemTitle(item);
  return (
    <div className={'frame ' + className + ' ' + tone + (tone === 'purple' ? ' curse' : '')}>
      <div className="pic"><img src={pic(art || itemArt(item))} alt={title} decoding="sync" style={{ objectPosition: focusOf(itemArt(item)).card }} /></div>
      <h3 className={title.length > 18 ? 'long' : ''}>{title}</h3>
    </div>
  );
}

// "Tier C. Durability 20 of 30. Cursed luck: ..." brief leaves out what the curse does.
function itemDetails(item, currentShield, brief) {
  return 'Tier ' + item.tier + '. ' + itemConditionLine(item, currentShield) + '.' + (item.cursed ? ' ' + (brief ? 'Cursed luck' : itemCurseLine(item)) + '.' : '');
}
