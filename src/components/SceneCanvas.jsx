// Depends on: React (global UMD)
// Provides: CorridorImage, OutcomeTransition
//
// CorridorImage   — shows a cycling corridor asset; 20% chance of a brief
//                   low-intensity glitch when the step changes, to build tension.
// OutcomeTransition — 2-second canvas animation bridging corridor → chest/enemy:
//                   • chest  : pixelate 0→max (1 s), swap image, max→0 (1 s)
//                   • enemy  : glitch   0→max (1 s), swap image, max→0 (1 s)

// CORRIDOR_IMGS is defined globally in exploration.js (loaded earlier).
// SceneCanvas uses it for WitnessTransition; CorridorImage uses per-run shuffled sequences from state.

// Deterministic corridor pick for a given step — never two consecutive identical images.
function corridorSrc(step) {
  var n   = CORRIDOR_IMGS.length;
  var idx = step % n;
  var prv = ((step - 1) % n + n) % n;
  return CORRIDOR_IMGS[idx === prv ? (idx + 1) % n : idx];
}

// ── Effect algorithms ─────────────────────────────────────────────────────────

function applyPixelate(d, w, h, t) {
  var size = Math.max(2, Math.round(2 + t * 24)); // 2..26
  for (var y = 0; y < h; y += size) {
    for (var x = 0; x < w; x += size) {
      var r = 0, g = 0, b = 0, n = 0;
      for (var dy = 0; dy < size && y + dy < h; dy++) {
        for (var dx = 0; dx < size && x + dx < w; dx++) {
          var i = ((y + dy) * w + x + dx) * 4;
          r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
        }
      }
      r /= n; g /= n; b /= n;
      for (var dy2 = 0; dy2 < size && y + dy2 < h; dy2++) {
        for (var dx2 = 0; dx2 < size && x + dx2 < w; dx2++) {
          var j = ((y + dy2) * w + x + dx2) * 4;
          d[j] = r; d[j + 1] = g; d[j + 2] = b;
        }
      }
    }
  }
}

function applyGlitch(d, w, h, t) {
  var val = Math.round(t * 100);
  if (val < 2) return;
  var slices = Math.max(1, Math.floor(val / 5));
  for (var s = 0; s < slices; s++) {
    var y0    = Math.floor(Math.random() * h);
    var slH   = Math.floor(Math.random() * 15) + 2;
    var shift = Math.floor((Math.random() - 0.5) * val * 1.5);
    for (var y = y0; y < Math.min(y0 + slH, h); y++) {
      var row = new Uint8ClampedArray(w * 4);
      for (var x = 0; x < w; x++) {
        var sx = ((x + shift) % w + w) % w;
        var si = (y * w + sx) * 4, di = x * 4;
        row[di] = d[si]; row[di+1] = d[si+1]; row[di+2] = d[si+2]; row[di+3] = d[si+3];
      }
      for (var x2 = 0; x2 < w; x2++) {
        var ri = (y * w + x2) * 4;
        d[ri] = row[x2*4]; d[ri+1] = row[x2*4+1]; d[ri+2] = row[x2*4+2];
      }
    }
  }
  // Red-channel horizontal shift
  var cs   = Math.max(1, Math.floor(val / 8));
  var orig = new Uint8ClampedArray(d);
  for (var cy = 0; cy < h; cy++) {
    for (var cx = 0; cx < w; cx++) {
      var ci = (cy * w + cx) * 4;
      d[ci] = orig[(cy * w + Math.min(w - 1, cx + cs)) * 4];
    }
  }
}

// ── Dolly-zoom transition ─────────────────────────────────────────────────────
// Draws the image with a brief zoom-in + horizontal stretch that eases out.
// progress 0→1: start (zoomed/stretched) → end (normal).
// Bounds are not reported here — caller reports them via the final drawFrame call.
function drawDollyZoom(canvas, img, progress) {
  var ctx = canvas.getContext('2d');
  var cw  = canvas.width, ch = canvas.height;
  var iw  = img.naturalWidth  || img.width  || cw;
  var ih  = img.naturalHeight || img.height || ch;
  var sc  = Math.min(cw / iw, ch / ih);
  var dw  = Math.round(iw * sc), dh = Math.round(ih * sc);
  var dx  = Math.round((cw - dw) / 2), dy = Math.round((ch - dh) / 2);

  // Cubic ease-out so the motion decelerates into the resting frame.
  var ease     = 1 - Math.pow(1 - progress, 3);
  var zoom     = 1.03 - ease * 0.03; // 1.03 → 1.00
  var stretchX = 1.015 - ease * 0.015; // 1.015 → 1.00

  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, cw, ch);
  ctx.save();
  ctx.translate(dx + dw / 2, dy + dh / 2);
  ctx.scale(zoom * stretchX, zoom);
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

// ── Canvas helpers ────────────────────────────────────────────────────────────

// Draw the image contained (no stretch, no crop) inside the canvas,
// centred, with the game background filling any letterbox bars.
// Returns the image rect {dx, dy, dw, dh} so callers can report it.
function drawContained(ctx, img, cw, ch) {
  var iw = img.naturalWidth  || img.width  || cw;
  var ih = img.naturalHeight || img.height || ch;
  var scale = Math.min(cw / iw, ch / ih);
  var dw = Math.round(iw * scale);
  var dh = Math.round(ih * scale);
  var dx = Math.round((cw - dw) / 2);
  var dy = Math.round((ch - dh) / 2);
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
  return { dx: dx, dy: dy, dw: dw, dh: dh };
}

function drawFrame(canvas, img, effectFn, t, onBounds) {
  var ctx = canvas.getContext('2d');
  var bounds = drawContained(ctx, img, canvas.width, canvas.height);
  if (onBounds) onBounds(bounds);
  if (effectFn && t > 0.015) {
    var id = ctx.getImageData(0, 0, canvas.width, canvas.height);
    effectFn(id.data, canvas.width, canvas.height, t);
    ctx.putImageData(id, 0, 0);
  }
}

// Size the canvas to fill its parent element completely.
// The canvas is absolutely positioned so the parent controls the space;
// pixel dimensions match the parent's layout dimensions for crisp rendering.
function sizeToContainer(canvas) {
  var p = canvas.parentElement;
  var w = (p && p.clientWidth  > 0) ? p.clientWidth  : 480;
  var h = (p && p.clientHeight > 0) ? p.clientHeight : 300;
  canvas.width  = w;
  canvas.height = h;
  canvas.style.position = 'absolute';
  canvas.style.top      = '0';
  canvas.style.left     = '0';
  canvas.style.width    = '100%';
  canvas.style.height   = '100%';
}

// ── SceneImage ───────────────────────────────────────────────────────────────
// Renders a full-screen asset at its natural aspect ratio, centred in the
// available space with no letterbox bars.  Pass overlays / labels as children
// — they receive position:absolute anchored to the image bounds.
//
// Usage:
//   <SceneImage src="Assets/Chests/Chest.png">
//     <div style={{ position:'absolute', bottom:0, ... }}>caption</div>
//     <DecisionOverlay ... />      ← covers only the image, not the whole screen
//   </SceneImage>

function SceneImage({ src, children }) {
  var outerRef   = React.useRef(null); // flex centering container
  var wrapperRef = React.useRef(null); // sized to canvas — overlay anchor
  var canvasRef  = React.useRef(null);

  React.useEffect(function() {
    var outer   = outerRef.current;
    var wrapper = wrapperRef.current;
    var canvas  = canvasRef.current;
    if (!outer || !wrapper || !canvas) return;

    var img = new Image();
    img.onload = function() {
      var maxW  = outer.clientWidth  || 480;
      var maxH  = outer.clientHeight || 600;
      var iw    = img.naturalWidth   || 480;
      var ih    = img.naturalHeight  || 600;
      var scale = Math.min(maxW / iw, maxH / ih);
      var w     = Math.round(iw * scale);
      var h     = Math.round(ih * scale);

      // Size canvas to the scaled image — no black bars.
      canvas.width  = w;
      canvas.height = h;
      canvas.style.width  = w + 'px';
      canvas.style.height = h + 'px';

      // Wrapper matches canvas so absolutely-positioned children stay inside.
      wrapper.style.width  = w + 'px';
      wrapper.style.height = h + 'px';

      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    };
    img.src = src;
  }, [src]);

  return (
    <div id="scene-image-outer" ref={outerRef} style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#111',
      minHeight: 0,
      overflow: 'hidden',
    }}>
      <div id="scene-image-wrapper" ref={wrapperRef} style={{ position: 'relative' }}>
        <canvas id="scene-image-canvas" ref={canvasRef} style={{ display: 'block' }} />
        {children}
      </div>
    </div>
  );
}

// ── CorridorImage ─────────────────────────────────────────────────────────────
// Shows the corridor image for the current step cleanly (no auto-glitch on load).
// Exposes glitchThenRun(callback) via ref so the parent can trigger the 20%
// departure glitch right when the player clicks "Keep Exploring".

// images: pre-shuffled array of corridor image paths from state.exploreCorridorImages.
// Falls back to corridorSrc() if not provided (e.g. WitnessTransition last-step lookup).
var CorridorImage = React.forwardRef(function CorridorImage({ step, images, onImageBounds }, ref) {
  var canvasRef = React.useRef(null);
  var rafRef    = React.useRef(null);
  var imgRef    = React.useRef(null); // the currently loaded Image object
  var sizedRef  = React.useRef(false);

  // Draw synchronously before the first browser paint so the canvas is never blank.
  // This works whenever the image is already cached (every step after the first).
  React.useLayoutEffect(function() {
    var canvas = canvasRef.current;
    if (!canvas) return;
    sizeToContainer(canvas);
    sizedRef.current = true;
    var src = (images && images[step]) ? images[step] : corridorSrc(step);
    var img = new Image();
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      imgRef.current = img;
      drawFrame(canvas, img, null, 0, onImageBounds);
    }
  }, [step]);

  // Expose glitchThenRun and dollyThenRun to the parent via ref.
  React.useImperativeHandle(ref, function() {
    return {
      // Dolly-zoom departure: image eases from normal into zoomed/stretched, then calls done().
      dollyThenRun: function(done) {
        var canvas = canvasRef.current;
        var img    = imgRef.current;
        if (!canvas || !img) { done(); return; }
        if (rafRef.current) { cancelAnimationFrame(rafRef.current); }

        var DUR = 350;
        var t0  = null;
        function tick(ts) {
          if (!t0) t0 = ts;
          var el = ts - t0;
          if (el >= DUR) {
            drawFrame(canvas, img, null, 0);
            rafRef.current = null;
            done();
            return;
          }
          // progress 1→0: settled at start, fully zoomed/stretched at end
          drawDollyZoom(canvas, img, 1 - (el / DUR));
          rafRef.current = requestAnimationFrame(tick);
        }
        rafRef.current = requestAnimationFrame(tick);
      },
      glitchThenRun: function(done) {
        var canvas = canvasRef.current;
        var img    = imgRef.current;
        if (!canvas || !img) { done(); return; }
        if (rafRef.current) { cancelAnimationFrame(rafRef.current); }

        var DUR_OUT = 320, DUR_IN = 240;
        var t0 = null;
        function tick(ts) {
          if (!t0) t0 = ts;
          var el = ts - t0, intensity;
          if (el < DUR_OUT) {
            intensity = (el / DUR_OUT) * 0.18;
          } else if (el < DUR_OUT + DUR_IN) {
            intensity = 0.18 * (1 - (el - DUR_OUT) / DUR_IN);
          } else {
            drawFrame(canvas, img, null, 0);
            rafRef.current = null;
            done();
            return;
          }
          drawFrame(canvas, img, applyGlitch, intensity);
          rafRef.current = requestAnimationFrame(tick);
        }
        rafRef.current = requestAnimationFrame(tick);
      },
    };
  }, []);

  React.useEffect(function() {
    var canvas = canvasRef.current;
    if (!canvas) return;
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }

    // useLayoutEffect already sized the canvas for this step; sizing again would
    // clear any pre-drawn frame. Only size here if that didn't run.
    if (!sizedRef.current) sizeToContainer(canvas);
    sizedRef.current = false; // reset for next step change

    var img = new Image();
    img.onload = function() {
      imgRef.current = img;

      // Report bounds immediately so overlays appear from the first frame.
      if (onImageBounds) {
        var iw = img.naturalWidth  || img.width  || canvas.width;
        var ih = img.naturalHeight || img.height || canvas.height;
        var sc = Math.min(canvas.width / iw, canvas.height / ih);
        var dw = Math.round(iw * sc), dh = Math.round(ih * sc);
        onImageBounds({
          dx: Math.round((canvas.width  - dw) / 2),
          dy: Math.round((canvas.height - dh) / 2),
          dw: dw, dh: dh,
        });
      }

      // 150 ms dolly-zoom entry: zoomed/stretched → normal (reverse of departure).
      var DUR = 150;
      var t0  = null;
      function tick(ts) {
        if (!t0) t0 = ts;
        var el = ts - t0;
        if (el >= DUR) {
          drawFrame(canvas, img, null, 0);
          rafRef.current = null;
          return;
        }
        drawDollyZoom(canvas, img, el / DUR);
        rafRef.current = requestAnimationFrame(tick);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    img.src = (images && images[step]) ? images[step] : corridorSrc(step);

    return function() {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    };
  }, [step]);

  return (
    <canvas id="corridor-canvas" ref={canvasRef} style={{ display: 'block' }} />
  );
});

// ── WitnessTransition ────────────────────────────────────────────────────────
// 3-second canvas transition: corridor image with oscillating threshold for 2 s,
// then witness image with threshold fading out over 1 s, then calls onComplete().
// Threshold effect: per-pixel luminance vs. a sweeping cutoff → dramatic stencil pulse.

function drawFrameThreshold(canvas, img, threshold, strength) {
  var ctx = canvas.getContext('2d');
  drawContained(ctx, img, canvas.width, canvas.height);
  if (strength < 0.01) return;
  var id  = ctx.getImageData(0, 0, canvas.width, canvas.height);
  var d   = id.data;
  for (var i = 0; i < d.length; i += 4) {
    var lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    var v   = lum > threshold ? 215 : 12;
    d[i]     = Math.round(d[i]     * (1 - strength) + v * strength);
    d[i + 1] = Math.round(d[i + 1] * (1 - strength) + v * strength);
    d[i + 2] = Math.round(d[i + 2] * (1 - strength) + v * strength);
  }
  ctx.putImageData(id, 0, 0);
}

function WitnessTransition({ fromSrc, witnessSrc, onComplete }) {
  var canvasRef = React.useRef(null);
  var rafRef    = React.useRef(null);
  var doneRef   = React.useRef(false);
  var sizedRef  = React.useRef(false);

  // Pre-draw the corridor image before the first browser paint to avoid black flash.
  React.useLayoutEffect(function() {
    var canvas = canvasRef.current;
    if (!canvas) return;
    sizeToContainer(canvas);
    sizedRef.current = true;
    var img = new Image();
    img.src = fromSrc;
    if (img.complete && img.naturalWidth > 0) {
      drawFrame(canvas, img, null, 0);
    }
  }, []);

  React.useEffect(function() {
    var canvas = canvasRef.current;
    if (!canvas || doneRef.current) return;

    if (!sizedRef.current) sizeToContainer(canvas);

    var fromImg  = new Image();
    var toImg    = new Image();
    var loaded   = 0;

    function onBothLoaded() {
      loaded++;
      if (loaded < 2) return;

      var DELAY = 300;  // hold clean corridor image before effects begin
      var PHASE1 = 2000; // corridor threshold oscillation
      var PHASE2 = 1000; // witness threshold fade-out
      var t0 = null;

      function tick(ts) {
        if (!t0) t0 = ts;
        var el = ts - t0;

        if (el < DELAY) {
          // Hold the clean corridor image — no effect yet.
          drawFrame(canvas, fromImg, null, 0);
        } else if (el < DELAY + PHASE1) {
          // 3 full oscillation cycles on the corridor image
          var p1        = (el - DELAY) / PHASE1;
          var threshold = 0.5 + 0.32 * Math.sin(p1 * 3 * Math.PI * 2);
          drawFrameThreshold(canvas, fromImg, threshold, 1.0);
        } else if (el < DELAY + PHASE1 + PHASE2) {
          // 1.5 cycles on the witness image, effect fades to clean
          var p2         = (el - DELAY - PHASE1) / PHASE2;
          var threshold2 = 0.5 + 0.32 * Math.sin(p2 * 1.5 * Math.PI * 2);
          var strength   = 1 - p2;
          drawFrameThreshold(canvas, toImg, threshold2, strength);
        } else {
          drawFrame(canvas, toImg, null, 0);
          rafRef.current = null;
          if (!doneRef.current) { doneRef.current = true; onComplete(); }
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    fromImg.onload = onBothLoaded;
    toImg.onload   = onBothLoaded;
    fromImg.src    = fromSrc;
    toImg.src      = witnessSrc;

    return function() {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    };
  }, []);

  return (
    <canvas id="witness-transition-canvas" ref={canvasRef}
      style={{ display: 'block', width: '100%', height: '100%' }} />
  );
}

// ── OutcomeTransition ─────────────────────────────────────────────────────────
// Auto-advancing 2-second transition; calls onComplete() when finished.

// fromSrc: the exact corridor image the player last saw (passed from state).
function OutcomeTransition({ fromSrc, outcomeType, chestSrc, enemySrc, onComplete }) {
  var canvasRef = React.useRef(null);
  var rafRef    = React.useRef(null);
  var doneRef   = React.useRef(false);
  var sizedRef  = React.useRef(false);

  // useLayoutEffect fires before the browser paints the first frame.
  // If fromSrc is already cached (img.complete), we draw it here so the
  // canvas is never blank — eliminating the black flash on phase switch.
  React.useLayoutEffect(function() {
    var canvas = canvasRef.current;
    if (!canvas) return;
    sizeToContainer(canvas);
    sizedRef.current = true;
    var img = new Image();
    img.src = fromSrc;
    if (img.complete && img.naturalWidth > 0) {
      drawFrame(canvas, img, null, 0);
    }
  }, []);

  React.useEffect(function() {
    var canvas = canvasRef.current;
    if (!canvas || doneRef.current) return;

    // Canvas already sized in useLayoutEffect; sizing again would clear it.
    if (!sizedRef.current) sizeToContainer(canvas);

    var toSrc    = outcomeType === 'loot' ? (chestSrc || 'Assets/Chests/Chest.png') : (enemySrc || '');
    var effectFn = outcomeType === 'loot' ? applyPixelate : applyGlitch;

    var fromImg = new Image(), toImg = new Image(), loaded = 0;

    function onBothLoaded() {
      loaded++;
      if (loaded < 2) return;

      var PHASE = 1000; // 1 s per half
      var t0 = null;

      function tick(ts) {
        if (!t0) t0 = ts;
        var el = ts - t0, intensity, img;

        if (el < PHASE) {
          intensity = el / PHASE;          // corridor → max effect
          img = fromImg;
        } else if (el < PHASE * 2) {
          intensity = 1 - (el - PHASE) / PHASE; // max effect → clean outcome
          img = toImg;
        } else {
          drawFrame(canvas, toImg, null, 0);
          rafRef.current = null;
          if (!doneRef.current) { doneRef.current = true; onComplete(); }
          return;
        }

        drawFrame(canvas, img, effectFn, intensity);
        rafRef.current = requestAnimationFrame(tick);
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    fromImg.onload = onBothLoaded;
    toImg.onload   = onBothLoaded;
    fromImg.src = fromSrc;
    toImg.src   = toSrc;

    return function() {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    };
  }, []); // run once on mount

  return (
    <canvas id="transition-canvas" ref={canvasRef} style={{ display: 'block' }} />
  );
}
