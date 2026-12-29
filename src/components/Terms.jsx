// Depends on: React (global UMD), glossary.js (GLOSSARY, splitTerms)
// Txt shows a text and makes every term in it clickable. Term is one clickable word.
// TipWindow (one per stage) opens the explanation of whatever term was clicked.

function Term({ id, children, className }) {
  return <button type="button" className={'t' + (id === 'cursed' ? ' curse' : '') + (className ? ' ' + className : '')} data-t={id}>{children}</button>;
}

function Txt({ children }) {
  return splitTerms(String(children || '')).map(function(part, i) {
    return part.term ? <Term key={i} id={part.term}>{part.text}</Term> : <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

// closeOn: when this value changes, the screen changed and the window closes.
function TipWindow({ state, closeOn }) {
  var _tip = React.useState(null);
  var tip = _tip[0], setTip = _tip[1];
  var boxRef = React.useRef(null);

  React.useEffect(function() {
    function onClick(e) {
      var term = e.target.closest && e.target.closest('[data-t]');
      if (!term) {
        if (!boxRef.current || !boxRef.current.contains(e.target)) setTip(null);
        return;
      }
      if (boxRef.current && boxRef.current.contains(term)) {
        setTip(function(old) { return old && Object.assign({}, old, { id: term.dataset.t }); });
        return;
      }
      var stage = document.getElementById('app-shell').getBoundingClientRect(), k = stage.width / 1280, b = term.getBoundingClientRect();
      setTip({ id: term.dataset.t, left: (b.left - stage.left) / k, top: (b.top - stage.top) / k, bottom: (b.bottom - stage.top) / k });
    }
    function onKey(e) { if (e.key === 'Escape') setTip(null); }
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return function() { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);

  React.useEffect(function() { setTip(null); }, [closeOn]);

  // Below the word if there is room, otherwise above it
  React.useLayoutEffect(function() {
    var box = boxRef.current;
    if (!box) return;
    var below = tip.bottom + 10, h = box.offsetHeight;
    box.style.left = Math.max(16, Math.min(1264 - box.offsetWidth, tip.left)) + 'px';
    box.style.top = Math.max(16, below + h <= 704 ? below : tip.top - 10 - h) + 'px';
  }, [tip]);

  if (!tip || !GLOSSARY[tip.id]) return null;
  var entry = GLOSSARY[tip.id], now = entry.now && entry.now(state);
  return (
    <div className="tip" id="tip" ref={boxRef} role="dialog" aria-label={entry.title}>
      <h4>{entry.title}</h4>
      <p>{plainText(entry.text)}</p>
      {now && <p className="now">{now}</p>}
      <div className="related">
        See also{' '}
        {entry.see.map(function(id) { return <button type="button" key={id} className="t" data-t={id}>{GLOSSARY[id].title.toLowerCase().replace('hp', 'HP')}</button>; })}
      </div>
    </div>
  );
}
