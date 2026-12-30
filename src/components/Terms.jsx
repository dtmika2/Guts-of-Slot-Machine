// Depends on: React (global UMD), glossary.js (GLOSSARY, splitTerms, termEntry)
// Txt shows a text and makes every term in it clickable. A full stop after a term stays on its line; an item's name can take two lines, so there it goes inside the button. Term is one clickable word.
// TipWindow (one per stage) opens the explanation of whatever term was clicked.

function Term({ id, children, className }) {
  return <button type="button" className={'t' + (id === 'cursed' ? ' curse' : '') + (className ? ' ' + className : '')} data-t={id}>{children}</button>;
}

function Txt({ children }) {
  var parts = splitTerms(String(children || ''));
  return parts.map(function(part, i) {
    var next = parts[i + 1], mark = part.term && typeof next === 'string' ? /^[.,:;!?)]*/.exec(next)[0] : '';
    if (mark && /^worn_/.test(part.term)) return <Term key={i} id={part.term}>{part.text}<span className="mark">{mark}</span></Term>;
    if (part.term) return <span key={i} className="tw"><Term id={part.term}>{part.text}</Term>{mark}</span>;
    return <React.Fragment key={i}>{i && parts[i - 1].term ? part.replace(/^[.,:;!?)]*/, '') : part}</React.Fragment>;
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
        if (screenFit.phone || !boxRef.current || !boxRef.current.contains(e.target)) setTip(null); // on a phone any tap closes it
        return;
      }
      playSound('page');
      if (boxRef.current && boxRef.current.contains(term)) {
        setTip(function(old) { return old && Object.assign({}, old, { id: term.dataset.t }); });
        return;
      }
      var stage = document.getElementById('app-shell').getBoundingClientRect(), k = screenFit.k, b = term.getBoundingClientRect();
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
    if (!box || screenFit.phone) return; // phone.css puts it in the middle
    var below = tip.bottom + 10, h = box.offsetHeight;
    box.style.left = Math.max(16, Math.min(1264 - box.offsetWidth, tip.left)) + 'px';
    box.style.top = Math.max(16, below + h <= 704 ? below : tip.top - 10 - h) + 'px';
  }, [tip]);

  var entry = tip && termEntry(tip.id, state);
  if (!entry) return null;
  var now = entry.now && entry.now(state);
  return (
    <React.Fragment>
    <div className="tip-veil" />
    <div className="tip" id="tip" ref={boxRef} role="dialog" aria-label={entry.title}>
      {entry.item && <div className={'tip-item ' + itemTone(entry.item)}><img src={pic(itemArt(entry.item))} alt="" style={{ objectPosition: focusOf(itemArt(entry.item)).card }} /></div>}
      <h4>{entry.title}</h4>
      {entry.text && <p>{plainText(entry.text)}</p>}
      {now && <p className="now">{now}</p>}
      <div className="related">
        See also{' '}
        {entry.see.map(function(id) { return <button type="button" key={id} className="t" data-t={id}>{GLOSSARY[id].title.toLowerCase().replace('hp', 'HP')}</button>; })}
      </div>
    </div>
    </React.Fragment>
  );
}
