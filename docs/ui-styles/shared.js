// Shared by the four UI mock-ups: clickable terms with an explanation window.
// These pages are only pictures of an idea. They are not connected to the game.
var TERMS = {
  dodge:      ['Dodge', 'Your chance to avoid an enemy attack completely. You take no damage and no debuff.', ['shoes', 'shield']],
  durability: ['Durability', 'How many attacks on doormen an item survives. At 0 it breaks for good. Fights while exploring never wear it down.', ['doorman', 'tier']],
  tier:       ['Tier', 'How good an item is, from A (weakest) to D (strongest). Deeper floors hold better tiers.', ['depth', 'durability']],
  poison:     ['Poison', 'The poisoned one loses health at the start of every round until the fight ends.', ['health']],
  doorman:    ['Doorman', 'He guards the door to the next depth. Fight him, or use his own rules against him.', ['depth', 'durability']],
  streak:     ['Win streak', 'Coin flips won in a row. Win 3 and the Imp lets you pass. Lose 3 and he heals completely.', ['doorman']],
  shield:     ['Shield', 'Absorbs damage before your health does. It does not refill.', ['health', 'dodge']],
  health:     ['Health', 'At 0 you die and the run is over. Rest or drink from fountains to heal.', ['shield']],
  mana:       ['Mana', 'Pays for spells and invisibility. Resting gives 0 to 3.', ['health']],
  shoes:      ['Shoes', 'Worn on your feet. They give you a chance to dodge.', ['dodge', 'durability']],
  depth:      ['Depth', 'How far down you are. Every door you pass takes you one deeper, where everything hits harder.', ['doorman', 'tier']],
};

(function() {
  var open = null;

  function close() { if (open) { open.remove(); open = null; } }

  function show(screen, id, x, y) {
    close();
    var t = TERMS[id], box = document.createElement('div');
    box.className = 'tip';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', t[0]);
    var h = document.createElement('h4'); h.textContent = t[0];
    var p = document.createElement('p'); p.textContent = t[1];
    var r = document.createElement('div'); r.className = 'related';
    r.append('See also ');
    t[2].forEach(function(k) {
      var b = document.createElement('button');
      b.className = 't'; b.type = 'button'; b.dataset.t = k; b.textContent = TERMS[k][0].toLowerCase();
      r.append(b);
    });
    box.append(h, p, r);
    screen.append(box);
    box.style.left = Math.max(16, Math.min(1280 - box.offsetWidth - 16, x)) + 'px';
    box.style.top = Math.max(16, Math.min(720 - box.offsetHeight - 16, y)) + 'px';
    open = box;
  }

  document.addEventListener('click', function(e) {
    var term = e.target.closest('[data-t]');
    if (!term) { if (!e.target.closest('.tip')) close(); return; }
    var screen = term.closest('.screen'), s = screen.getBoundingClientRect(), k = s.width / 1280, b = term.getBoundingClientRect();
    if (term.closest('.tip')) show(screen, term.dataset.t, open.offsetLeft, open.offsetTop);
    else show(screen, term.dataset.t, (b.left - s.left) / k, (b.bottom - s.top) / k + 10);
  });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape') close(); });

  // Fit the fixed 1280 x 720 screens to the window
  function fit() { document.body.style.zoom = Math.min(1.5, document.documentElement.clientWidth / 1280); }
  addEventListener('resize', fit);
  fit();

  // One window starts open, so the tooltip style can be judged too
  document.fonts.ready.then(function() {
    var s = document.querySelector('[data-open]');
    if (s) { var a = s.dataset.open.split(' '); show(s, a[0], +a[1], +a[2]); }
  });
})();
