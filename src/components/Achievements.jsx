// Depends on: React (global UMD), achievements.js, stats.js (records), sound.js
// AchievementsPage   the page in the menu
// AwardLayer         a short notice when the player has just won one. showAward(achievement) starts it

// Gray until it is won, then gold
function AchievementIcon({ a, won, hidden }) {
  return (
    <span className={'badge' + (won ? ' gold' : '')}>
      <span>{hidden ? <b>?</b> : <img src={pic('Assets/' + a.image)} alt="" style={{ height: a.zoom * 100 + '%', left: a.at[0] + '%', top: a.at[1] + '%', transform: 'translate(-' + a.at[0] + '%, -' + a.at[1] + '%)' }} />}</span>
    </span>
  );
}

function AchievementsPage() {
  var _on = React.useState(null), on = _on[0];
  function isWon(a) { return records.done.indexOf(a.id) !== -1; }
  function isHidden(a) { return !!a.secret && !isWon(a) && a.secret(); }
  var count = on && on.count && !isWon(on) && !isHidden(on) ? ' ' + on.count() + '.' : '';
  return (
    <React.Fragment>
      <p className="tally">{ACHIEVEMENTS.filter(isWon).length + ' of ' + ACHIEVEMENTS.length}</p>
      <div className="badges">
        {ACHIEVEMENTS.map(function(a) {
          function pick() { _on[1](a); }
          return (
            <button type="button" key={a.id} id={'badge-' + a.id} className={(isWon(a) ? 'won' : '') + (on === a ? ' on' : '')} onPointerEnter={pick} onFocus={pick} onClick={pick}>
              <AchievementIcon a={a} won={isWon(a)} hidden={isHidden(a)} />
              <span className="title">{isHidden(a) ? '?' : a.name}</span>
            </button>
          );
        })}
      </div>
      <p id="badge-goal" className={on && isWon(on) ? 'won' : ''} aria-live="polite">{!on ? (screenFit.touch ? 'Tap' : 'Point at') + ' a picture to see how to win it.'
        : isHidden(on) ? 'You have not met what this is about yet.'
        : <React.Fragment><b>{on.name + (isWon(on) ? ', done. ' : '. ')}</b>{on.goal + count}</React.Fragment>}</p>
    </React.Fragment>
  );
}

var AWARD_TIME = 4500; // ms, see .award in style.css
var _addAward = null;
function showAward(a) { if (_addAward) _addAward(a); }

// One after the other, if there are several
function AwardLayer() {
  var _list = React.useState([]), list = _list[0], a = list[0];
  React.useEffect(function() {
    _addAward = function(won) { _list[1](function(old) { return old.concat(won); }); };
    return function() { _addAward = null; };
  }, []);
  React.useEffect(function() {
    if (!a) return;
    playSound('award');
    var timer = setTimeout(function() { _list[1](function(old) { return old.slice(1); }); }, AWARD_TIME);
    return function() { clearTimeout(timer); };
  }, [a]);
  return (
    <div id="awards" aria-live="polite">
      {a && <div className="frame award" key={a.id}><AchievementIcon a={a} won /><div><h3>{a.name}</h3><p>{a.goal}</p></div></div>}
    </div>
  );
}
