// How the game fits the screen, and everything that only matters on phones and tablets.
// Depends on nothing, so it is loaded before everything that is seen or heard.
//
//   screenFit     what was measured: { phone, turn, touch, w, h, k, x, y }
//                   phone   small screen: the stage is 360 high and as wide as the screen allows (src/phone.css)
//                   turn    a small touch screen held upright: the player is asked to turn it (TurnScreen in Stage.jsx)
//                   w, h    size of the stage in its own units, k how much it is enlarged, x and y where it starts
//                 'fitchange' on window tells when it has changed. <html> has the classes phone, narrow, turn and touch.
//   isAway()      the player is not looking: another app, or the phone is held upright
//   goFullscreen  full screen, held sideways. Not possible on an iPhone, there the game can go on the home screen
//
// On computers and tablets nothing changes: the stage is 1280 x 720 and is scaled to the window.

var PHONE_H = 360, PHONE_MIN = 620, PHONE_MAX = 1040; // the stage on a phone: height, smallest and largest width
var PHONE_SMALL = .7; // below this scale the text of the large layout is too small to read

var screenFit = { phone: false, turn: false, touch: matchMedia('(pointer: coarse)').matches, w: 1280, h: 720, k: 1, x: 0, y: 0 };

function measureScreen() {
  var root = document.documentElement, w = root.clientWidth, h = window.innerHeight, k = Math.min(w / 1280, h / 720);
  if (!w || !h) return;
  var touch = matchMedia('(pointer: coarse)').matches, small = k < PHONE_SMALL, turn = touch && small && w < h;
  var phone = turn || (small && (touch || h <= 500)), fit = { touch: touch, turn: turn, phone: phone };
  if (phone) {
    // Stay clear of the notch and the rounded corners (style.css puts them into the padding of the page).
    // The bar at the bottom of an iPhone only needs half of the space it asks for.
    var safe = getComputedStyle(document.body), left = parseFloat(safe.paddingLeft) || 0, right = parseFloat(safe.paddingRight) || 0, low = (parseFloat(safe.paddingBottom) || 0) / 2;
    if (turn) { var up = w; w = h; h = up; left = right = low = 0; } // laid out as if it was already turned
    k = Math.min((h - low) / PHONE_H, (w - left - right) / PHONE_MIN);
    fit.w = Math.round(Math.min(PHONE_MAX, (w - left - right) / k));
    fit.h = PHONE_H;
    fit.x = Math.round(left + (w - left - right - fit.w * k) / 2);
    fit.y = Math.round((h - low - PHONE_H * k) / 2);
  } else {
    Object.assign(fit, { w: 1280, h: 720, x: Math.round((w - 1280 * k) / 2), y: Math.round((h - 720 * k) / 2) });
  }
  fit.k = k;
  var changed = Object.keys(fit).some(function(n) { return fit[n] !== screenFit[n]; });
  Object.assign(screenFit, fit);
  root.classList.toggle('phone', phone);
  root.classList.toggle('narrow', phone && fit.w < 740);
  root.classList.toggle('turn', turn);
  root.classList.toggle('touch', touch);
  root.style.setProperty('--w', fit.w + 'px');
  if (changed) window.dispatchEvent(new Event('fitchange'));
}
// iPhones report the new size a moment after the turn
function _measureTwice() { measureScreen(); setTimeout(measureScreen, 250); setTimeout(measureScreen, 800); }
window.addEventListener('resize', measureScreen);
window.addEventListener('orientationchange', _measureTwice);
document.addEventListener('fullscreenchange', _measureTwice);
window.addEventListener('load', _measureTwice);
measureScreen();

// What a finger does is not called a click
function clickWord(large) { return screenFit.touch ? (large ? 'Tap' : 'tap') : (large ? 'Click' : 'click'); }

// ─── Away ───────────────────────────────────────────────────────────────────
// Leaving a game on a phone has to silence it. On a computer it may go on in another tab.
// 'awaychange' on window tells when it has changed.

function isAway() { return screenFit.touch && (document.hidden || screenFit.turn); }
var _away = false;
function _checkAway() { if (_away !== isAway()) { _away = !_away; window.dispatchEvent(new Event('awaychange')); } }
document.addEventListener('visibilitychange', _checkAway);
window.addEventListener('fitchange', _checkAway);
_away = isAway();

// ─── Full screen ────────────────────────────────────────────────────────────

var ON_HOME_SCREEN = navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
var IS_IPHONE = /iPhone|iPod/.test(navigator.userAgent);

function goFullscreen() {
  var root = document.documentElement;
  if (!document.fullscreenEnabled || document.fullscreenElement) return Promise.resolve();
  return root.requestFullscreen({ navigationUI: 'hide' }).then(function() {
    if (screenFit.touch && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape');
  }).catch(function() { /* not allowed here: the game goes on as it is */ });
}

// On a phone the first touch starts it, once per visit. Who leaves it with the button does not want it.
function _firstTouch(e) {
  if (e.pointerType !== 'touch' || !(screenFit.phone || screenFit.turn)) return;
  document.removeEventListener('pointerup', _firstTouch, true);
  var wanted = true;
  try { wanted = localStorage.getItem('fullscreen') !== 'no'; } catch (x) { /* then it is */ }
  if (wanted && !ON_HOME_SCREEN && !(e.target.closest && e.target.closest('#btn-fullscreen'))) goFullscreen();
}
document.addEventListener('pointerup', _firstTouch, true);
function rememberFullscreen(on) { try { if (on) localStorage.removeItem('fullscreen'); else localStorage.setItem('fullscreen', 'no'); } catch (e) { /* asked again next time */ } }

// Two fingers would zoom the page on an iPhone, whatever the page asks for
document.addEventListener('gesturestart', function(e) { e.preventDefault(); });
