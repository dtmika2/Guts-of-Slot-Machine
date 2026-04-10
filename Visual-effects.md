<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Dungeon Canvas Lab</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=IBM+Plex+Mono:wght@300;400;500&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    background: #0a0a0c;
    color: #c8c0b0;
    font-family: 'IBM Plex Mono', monospace;
    min-height: 100vh;
    overflow-x: hidden;
  }

  .header {
    text-align: center;
    padding: 32px 20px 16px;
  }

  .header h1 {
    font-family: 'Cinzel', serif;
    font-size: clamp(1.4rem, 4vw, 2.2rem);
    color: #e8dcc8;
    letter-spacing: 6px;
    text-transform: uppercase;
    text-shadow: 0 0 40px rgba(255, 180, 60, 0.15);
  }

  .header p {
    font-size: 0.7rem;
    color: #665e50;
    margin-top: 6px;
    letter-spacing: 3px;
    text-transform: uppercase;
  }

  .canvas-wrap {
    display: flex;
    justify-content: center;
    padding: 16px 20px;
    position: relative;
  }

  canvas {
    max-width: 100%;
    height: auto;
    border: 1px solid #1e1c18;
    box-shadow: 0 0 60px rgba(0,0,0,0.8), inset 0 0 30px rgba(0,0,0,0.3);
    cursor: crosshair;
    image-rendering: auto;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    padding: 12px 20px 20px;
    max-width: 900px;
    margin: 0 auto;
  }

  .btn {
    background: #14130f;
    border: 1px solid #2a261e;
    color: #9e9480;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 0.7rem;
    padding: 8px 16px;
    cursor: pointer;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }

  .btn:hover {
    background: #1e1b14;
    color: #d4c8a8;
    border-color: #44392a;
    box-shadow: 0 0 20px rgba(255, 180, 60, 0.05);
  }

  .btn.active {
    background: #1e1a10;
    color: #f0d890;
    border-color: #6b5a30;
    box-shadow: 0 0 15px rgba(255, 180, 60, 0.1);
  }

  .btn.active::before {
    content: '';
    position: absolute;
    top: 0; left: 0;
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, transparent, #c8a040, transparent);
  }

  .slider-group {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 20px;
    justify-content: center;
  }

  .slider-group label {
    font-size: 0.65rem;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #665e50;
    min-width: 80px;
    text-align: right;
  }

  input[type="range"] {
    -webkit-appearance: none;
    width: 200px;
    height: 3px;
    background: #1e1c18;
    border-radius: 2px;
    outline: none;
  }

  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #a08040;
    cursor: pointer;
    box-shadow: 0 0 8px rgba(160, 128, 64, 0.3);
  }

  .pixel-info {
    position: fixed;
    bottom: 16px;
    left: 16px;
    background: rgba(10, 10, 12, 0.92);
    border: 1px solid #2a261e;
    padding: 10px 14px;
    font-size: 0.65rem;
    letter-spacing: 1px;
    color: #9e9480;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s;
    z-index: 10;
  }

  .pixel-info.visible { opacity: 1; }

  .pixel-info .swatch {
    display: inline-block;
    width: 12px;
    height: 12px;
    border: 1px solid #44392a;
    margin-right: 6px;
    vertical-align: middle;
  }

  .divider {
    width: 60px;
    height: 1px;
    background: linear-gradient(90deg, transparent, #3a3020, transparent);
    margin: 4px auto 12px;
  }

  .section-label {
    text-align: center;
    font-size: 0.6rem;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #4a4438;
    margin-bottom: 8px;
  }
</style>
</head>
<body>

<div class="header">
  <h1>Dungeon Canvas Lab</h1>
  <p>Image → Pixel Data → Live Effects</p>
</div>

<div class="canvas-wrap">
  <canvas id="fx"></canvas>
</div>

<div class="section-label">Effects</div>
<div class="divider"></div>
<div class="controls" id="effectBtns">
  <button class="btn active" data-fx="original">Original</button>
  <button class="btn" data-fx="invert">Invert</button>
  <button class="btn" data-fx="threshold">Threshold</button>
  <button class="btn" data-fx="edges">Edge Detect</button>
  <button class="btn" data-fx="emboss">Emboss</button>
  <button class="btn" data-fx="pixelate">Pixelate</button>
  <button class="btn" data-fx="scanlines">Scanlines</button>
  <button class="btn" data-fx="heat">Heat Map</button>
  <button class="btn" data-fx="glitch">Glitch</button>
  <button class="btn" data-fx="rain">Matrix Rain</button>
</div>

<div class="slider-group">
  <label>Intensity</label>
  <input type="range" id="intensity" min="1" max="100" value="50">
</div>

<div class="section-label" style="margin-top:8px">Mouse → Torch light</div>
<div class="divider"></div>

<div class="pixel-info" id="pixelInfo">
  <span class="swatch" id="swatch"></span>
  <span id="pxData">—</span>
</div>

<script>
const canvas = document.getElementById('fx');
const ctx = canvas.getContext('2d');
const intensitySlider = document.getElementById('intensity');
const pixelInfo = document.getElementById('pixelInfo');
const swatchEl = document.getElementById('swatch');
const pxDataEl = document.getElementById('pxData');

let originalData = null;
let img = null;
let currentFx = 'original';
let mouseX = -1, mouseY = -1;
let animFrame = null;

// Load the image — no default image embedded; drop or click to load your own
function loadImage() {
  // Go straight to drag/drop placeholder (base64 default removed to keep file lightweight)
  loadFromFileInput();
}

function loadFromFileInput() {
  // Create a fallback with the raw uploaded image using a different approach
  const img2 = new Image();
  img2.onload = () => {
    img = img2;
    const maxW = Math.min(900, window.innerWidth - 40);
    const scale = maxW / img.width;
    canvas.width = Math.floor(img.width * scale);
    canvas.height = Math.floor(img.height * scale);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    originalData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyEffect();
  };
  // Try data URL embedded approach - draw a placeholder
  canvas.width = 800;
  canvas.height = 400;
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, 800, 400);
  ctx.fillStyle = '#665e50';
  ctx.font = '14px "IBM Plex Mono"';
  ctx.textAlign = 'center';
  ctx.fillText('Drop an image onto this canvas, or click to load', 400, 190);
  ctx.fillText('(The uploaded dungeon image will be embedded below)', 400, 215);
  setupDragDrop();
}

function setupDragDrop() {
  canvas.addEventListener('dragover', e => { e.preventDefault(); });
  canvas.addEventListener('drop', e => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const im = new Image();
      im.onload = () => {
        img = im;
        const maxW = Math.min(900, window.innerWidth - 40);
        const scale = maxW / img.width;
        canvas.width = Math.floor(img.width * scale);
        canvas.height = Math.floor(img.height * scale);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        originalData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        applyEffect();
      };
      im.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// --- EFFECTS ---

function getOriginal() {
  return new ImageData(
    new Uint8ClampedArray(originalData.data),
    originalData.width,
    originalData.height
  );
}

function applyEffect() {
  if (!originalData) return;
  if (animFrame) cancelAnimationFrame(animFrame);

  const data = getOriginal();
  const d = data.data;
  const w = data.width, h = data.height;
  const val = parseInt(intensitySlider.value);

  switch(currentFx) {
    case 'original':
      break;

    case 'invert':
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i];
        d[i+1] = 255 - d[i+1];
        d[i+2] = 255 - d[i+2];
      }
      break;

    case 'threshold': {
      const t = val * 2.55;
      for (let i = 0; i < d.length; i += 4) {
        const g = 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2];
        const v = g > t ? 255 : 0;
        d[i] = d[i+1] = d[i+2] = v;
      }
      break;
    }

    case 'edges': {
      const src = new Uint8ClampedArray(originalData.data);
      const str = val / 10;
      for (let y = 1; y < h-1; y++) {
        for (let x = 1; x < w-1; x++) {
          const idx = (y*w+x)*4;
          const gx =
            -src[((y-1)*w+x-1)*4] + src[((y-1)*w+x+1)*4]
            -2*src[(y*w+x-1)*4] + 2*src[(y*w+x+1)*4]
            -src[((y+1)*w+x-1)*4] + src[((y+1)*w+x+1)*4];
          const gy =
            -src[((y-1)*w+x-1)*4] - 2*src[((y-1)*w+x)*4] - src[((y-1)*w+x+1)*4]
            +src[((y+1)*w+x-1)*4] + 2*src[((y+1)*w+x)*4] + src[((y+1)*w+x+1)*4];
          const mag = Math.min(255, Math.sqrt(gx*gx + gy*gy) * str);
          d[idx] = d[idx+1] = d[idx+2] = mag;
        }
      }
      break;
    }

    case 'emboss': {
      const src = new Uint8ClampedArray(originalData.data);
      const str = val / 25;
      for (let y = 1; y < h-1; y++) {
        for (let x = 1; x < w-1; x++) {
          const idx = (y*w+x)*4;
          for (let c = 0; c < 3; c++) {
            const v = 128 + str * (
              -src[((y-1)*w+x-1)*4+c] - src[((y-1)*w+x)*4+c]
              + src[((y+1)*w+x)*4+c] + src[((y+1)*w+x+1)*4+c]
            );
            d[idx+c] = Math.max(0, Math.min(255, v));
          }
        }
      }
      break;
    }

    case 'pixelate': {
      const size = Math.max(2, Math.floor(val / 4));
      for (let y = 0; y < h; y += size) {
        for (let x = 0; x < w; x += size) {
          let r=0, g=0, b=0, count=0;
          for (let dy=0; dy<size && y+dy<h; dy++) {
            for (let dx=0; dx<size && x+dx<w; dx++) {
              const i = ((y+dy)*w+x+dx)*4;
              r += d[i]; g += d[i+1]; b += d[i+2]; count++;
            }
          }
          r = r/count; g = g/count; b = b/count;
          for (let dy=0; dy<size && y+dy<h; dy++) {
            for (let dx=0; dx<size && x+dx<w; dx++) {
              const i = ((y+dy)*w+x+dx)*4;
              d[i] = r; d[i+1] = g; d[i+2] = b;
            }
          }
        }
      }
      break;
    }

    case 'scanlines': {
      const gap = Math.max(2, Math.floor((101-val) / 10));
      for (let y = 0; y < h; y++) {
        if (y % gap === 0) {
          for (let x = 0; x < w; x++) {
            const i = (y*w+x)*4;
            d[i] *= 0.3; d[i+1] *= 0.3; d[i+2] *= 0.3;
          }
        }
      }
      // Add slight green tint
      for (let i = 0; i < d.length; i += 4) {
        d[i] = d[i] * 0.6;
        d[i+1] = Math.min(255, d[i+1] * 1.2);
        d[i+2] = d[i+2] * 0.6;
      }
      break;
    }

    case 'heat': {
      for (let i = 0; i < d.length; i += 4) {
        const g = 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2];
        const t = g / 255;
        // Cold to hot: blue -> cyan -> green -> yellow -> red
        if (t < 0.25) {
          d[i] = 0; d[i+1] = Math.floor(t*4*255); d[i+2] = 255;
        } else if (t < 0.5) {
          d[i] = 0; d[i+1] = 255; d[i+2] = Math.floor((1-(t-0.25)*4)*255);
        } else if (t < 0.75) {
          d[i] = Math.floor((t-0.5)*4*255); d[i+1] = 255; d[i+2] = 0;
        } else {
          d[i] = 255; d[i+1] = Math.floor((1-(t-0.75)*4)*255); d[i+2] = 0;
        }
      }
      break;
    }

    case 'glitch': {
      const slices = Math.floor(val / 5) + 2;
      for (let s = 0; s < slices; s++) {
        const y0 = Math.floor(Math.random() * h);
        const sliceH = Math.floor(Math.random() * 15) + 2;
        const shift = Math.floor((Math.random() - 0.5) * val * 1.5);
        for (let y = y0; y < Math.min(y0+sliceH, h); y++) {
          const row = new Uint8ClampedArray(w * 4);
          for (let x = 0; x < w; x++) {
            const sx = ((x + shift) % w + w) % w;
            const si = (y*w+sx)*4;
            const di = x*4;
            row[di] = d[si]; row[di+1] = d[si+1]; row[di+2] = d[si+2]; row[di+3] = d[si+3];
          }
          for (let x = 0; x < w; x++) {
            const i = (y*w+x)*4;
            d[i] = row[x*4]; d[i+1] = row[x*4+1]; d[i+2] = row[x*4+2];
          }
        }
      }
      // Channel split
      const chShift = Math.floor(val / 8);
      const src2 = new Uint8ClampedArray(d);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y*w+x)*4;
          const sx = Math.min(w-1, x + chShift);
          d[i] = src2[(y*w+sx)*4]; // shift red channel
        }
      }
      break;
    }

    case 'rain': {
      // Darken original
      for (let i = 0; i < d.length; i += 4) {
        d[i] *= 0.15; d[i+1] *= 0.2; d[i+2] *= 0.15;
      }
      // Falling characters based on brightness
      const colW = 10;
      const rowH = 14;
      for (let cx = 0; cx < w; cx += colW) {
        const speed = Math.random();
        const len = 5 + Math.floor(Math.random() * 15);
        const offset = Math.floor(Math.random() * h);
        for (let cy = 0; cy < h; cy += rowH) {
          // Sample brightness from original
          const si = (cy*w + Math.min(cx, w-1))*4;
          const bright = (originalData.data[si] + originalData.data[si+1] + originalData.data[si+2]) / 765;
          if (bright < 0.2 && Math.random() > 0.3) continue;

          const distFromHead = ((cy + offset) % h) / rowH;
          const fade = distFromHead < len ? (1 - distFromHead/len) : 0;
          if (fade <= 0) continue;

          const green = Math.floor(100 + 155 * fade * bright);
          for (let dy = 0; dy < Math.min(rowH, h-cy); dy++) {
            for (let dx = 0; dx < Math.min(colW, w-cx); dx++) {
              const pi = ((cy+dy)*w + cx+dx)*4;
              d[pi+1] = Math.min(255, d[pi+1] + green * 0.3);
            }
          }
        }
      }
      break;
    }
  }

  ctx.putImageData(data, 0, 0);

  // Apply torch light at mouse position
  if (mouseX >= 0 && mouseY >= 0) {
    applyTorchLight();
  }
}

function applyTorchLight() {
  const radius = 100;
  const rect = canvas.getBoundingClientRect();
  const cx = mouseX;
  const cy = mouseY;

  // Darken everything, then brighten around cursor
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = 'rgba(30, 20, 10, 0.6)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  grad.addColorStop(0, 'rgba(255, 200, 100, 0.7)');
  grad.addColorStop(0.4, 'rgba(255, 160, 60, 0.3)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(cx-radius, cy-radius, radius*2, radius*2);
  ctx.restore();
}

// --- EVENT LISTENERS ---

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  mouseX = Math.floor((e.clientX - rect.left) * scaleX);
  mouseY = Math.floor((e.clientY - rect.top) * scaleY);

  // Show pixel info
  if (originalData && mouseX >= 0 && mouseX < canvas.width && mouseY >= 0 && mouseY < canvas.height) {
    const i = (mouseY * canvas.width + mouseX) * 4;
    const r = originalData.data[i], g = originalData.data[i+1], b = originalData.data[i+2];
    pixelInfo.classList.add('visible');
    swatchEl.style.background = `rgb(${r},${g},${b})`;
    pxDataEl.textContent = `(${mouseX}, ${mouseY})  R:${r} G:${g} B:${b}`;
  }

  applyEffect();
});

canvas.addEventListener('mouseleave', () => {
  mouseX = -1; mouseY = -1;
  pixelInfo.classList.remove('visible');
  applyEffect();
});

document.querySelectorAll('.btn[data-fx]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFx = btn.dataset.fx;
    applyEffect();
  });
});

intensitySlider.addEventListener('input', () => applyEffect());

// Embed the image as base64 if external load fails
loadImage();

// Also support clicking canvas to load file
canvas.addEventListener('click', () => {
  if (originalData) return;
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const im = new Image();
      im.onload = () => {
        img = im;
        const maxW = Math.min(900, window.innerWidth - 40);
        const scale = maxW / img.width;
        canvas.width = Math.floor(img.width * scale);
        canvas.height = Math.floor(img.height * scale);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        originalData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        applyEffect();
      };
      im.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };
  inp.click();
});
</script>
</body>
</html>
