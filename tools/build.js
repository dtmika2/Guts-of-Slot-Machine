// Makes the online version of the game in dist/. GitHub runs this on every push (.github/workflows/pages.yml).
// To try it yourself: npm ci --prefix tools, then node tools/build.js, then serve dist/.
//
//   pictures   PNG becomes lossless WebP: a third smaller, every pixel the same (checked below, one by one)
//              and once more for phones (folder phone/): same size, but compressed to about a seventh. See pic() in src/loading.js
//   code       all files of index.html in one, already translated, so the browser does not need Babel
//   React      the small version, from here instead of unpkg.com
//   sw.js      keeps pictures and music in the player's browser, see src/loading.js
//
// The originals in Assets/ are never touched. Pictures that nothing mentions are left out.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const sharp = require('sharp'), esbuild = require('esbuild');

const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'dist'), MADE = path.join(__dirname, '.pictures'); // MADE: finished pictures, so that only new ones take time
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const hash = data => crypto.createHash('sha256').update(data).digest('hex').slice(0, 10);
function write(f, data) { const to = path.join(OUT, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, data); }

async function shrink(png) {
  const kept = path.join(MADE, hash(png) + '.webp');
  if (fs.existsSync(kept)) return fs.readFileSync(kept);
  const webp = await sharp(png).keepIccProfile().webp({ lossless: true, effort: 6, exact: true }).toBuffer();
  const pixels = data => sharp(data).ensureAlpha().toColourspace('srgb').raw().toBuffer();
  if (!(await pixels(png)).equals(await pixels(webp))) throw new Error('lost pixels');
  fs.mkdirSync(MADE, { recursive: true });
  fs.writeFileSync(kept, webp);
  return webp;
}

// For small screens: loses a little, but nothing that can be seen there
async function shrinkForPhone(png) {
  const kept = path.join(MADE, hash(png) + '.phone60.webp');
  if (fs.existsSync(kept)) return fs.readFileSync(kept);
  const webp = await sharp(png).webp({ quality: 60, effort: 6 }).toBuffer();
  fs.mkdirSync(MADE, { recursive: true });
  fs.writeFileSync(kept, webp);
  return webp;
}

async function build() {
  fs.rmSync(OUT, { recursive: true, force: true });

  // The code, in the order of index.html
  let page = read('index.html');
  const scripts = [...page.matchAll(/<script[^>]*\ssrc="(src\/[^"]+)"/g)].map(m => m[1]);
  const names = {};
  scripts.forEach(f => [...read(f).matchAll(/^(?:function|var|class) (\w+)/gm)].forEach(m => {
    if (names[m[1]] && names[m[1]] !== f) throw new Error(m[1] + ' is in ' + names[m[1]] + ' and in ' + f);
    names[m[1]] = f;
  }));
  let code = scripts.map(read).join('\n;\n').replace(/\.png(?=['"`])/g, '.webp');
  code = esbuild.transformSync(code, { loader: 'jsx', minify: true, target: 'es2019', charset: 'utf8' }).code;
  const styles = [...page.matchAll(/<link rel="stylesheet" href="(src\/[^"]+)"/g)].map(m => m[1]);
  const style = esbuild.transformSync(styles.map(read).join('\n'), { loader: 'css', minify: true }).code;

  // Pictures and sounds
  const folders = {}, small = {};
  let before = 0, after = 0, phone = 0;
  for (const f of fs.readdirSync(path.join(ROOT, 'Assets'), { recursive: true }).map(f => 'Assets/' + f.split(path.sep).join('/')).sort()) {
    const ext = path.extname(f), name = path.basename(f, ext);
    if (!/^\.(png|mp3|aac)$/.test(ext)) continue;
    if (!code.includes(name)) { console.log('not used: ' + f); continue; }
    const data = fs.readFileSync(path.join(ROOT, f)), done = ext === '.png' ? await shrink(data).catch(e => { throw new Error(f + ': ' + e.message); }) : data;
    const to = ext === '.png' ? f.replace(/\.png$/, '.webp') : f;
    write(to, done);
    before += data.length; after += done.length;
    if (ext === '.png') {
      const less = await shrinkForPhone(data), at = to.replace(/^Assets\//, 'phone/');
      write(at, less);
      phone += less.length;
      (small[path.dirname(f)] = small[path.dirname(f)] || []).push([at, hash(less)]);
    }
    (folders[path.dirname(f)] = folders[path.dirname(f)] || []).push([to, hash(done)]);
  }
  // Windows does not care about upper and lower case, the server does
  const there = Object.values(folders).flat().map(a => a[0]);
  for (const [, f] of code.matchAll(/["'`]((?:[A-Z][\w -]*\/)+[^"'`/]+\.webp)["'`]/g)) {
    if (!there.includes(f) && !there.includes('Assets/' + f)) throw new Error('There is no ' + f.replace(/webp$/, 'png') + ' (check upper and lower case)');
  }
  // Loaded one from each folder in turn, so that a little of everything is there early. Music is large and can wait.
  function inTurn(lists) { const all = []; for (let i = 0; lists.some(d => d[i]); i++) lists.forEach(d => { if (d[i]) all.push(d[i]); }); return all; }
  const music = folders['Assets/Music'], assets = inTurn(Object.keys(folders).filter(d => d !== 'Assets/Music').map(d => folders[d])).concat(music), forPhone = inTurn(Object.values(small));

  // The page
  const app = 'app.' + hash(code) + '.js', css = 'style.' + hash(style) + '.css', list = 'assets.' + hash(JSON.stringify([assets, forPhone])) + '.js';
  write(app, code);
  write(css, style);
  write(list, 'var ASSETS=' + JSON.stringify(assets) + ',ASSETS_PHONE=' + JSON.stringify(forPhone) + ';');
  ['manifest.webmanifest', 'src/icon/180.png', 'src/icon/192.png', 'src/icon/512.png'].forEach(f => write(f, fs.readFileSync(path.join(ROOT, f))));
  write('sw.js', read('tools/sw.js').replace('var ASSETS = {};', () => 'var ASSETS = ' + JSON.stringify(Object.fromEntries(assets.concat(forPhone))) + ';'));
  const react = ['react', 'react-dom'].map(n => {
    const f = n + '.' + require(n + '/package.json').version + '.js';
    write(f, fs.readFileSync(path.join(__dirname, 'node_modules', n, 'umd', n + '.production.min.js')));
    return f;
  });
  page = page.replace(/<!--[\s\S]*?-->\s*/g, '').replace(/\s*<script[\s\S]*?<\/script>/g, '')
    .replace(styles[0], css).replace(/\s*<link rel="stylesheet" href="src\/[^>]*>/g, '')
    .replace('</body>', [...react, list, app].map(f => '  <script src="' + f + '"></script>\n').join('') + '</body>');
  write('index.html', page);
  console.log(assets.length + ' files, ' + (before / 1e6).toFixed(1) + ' MB before, ' + (after / 1e6).toFixed(1) + ' MB now, pictures for phones ' + (phone / 1e6).toFixed(1) + ' MB. Code: ' + (code.length / 1e3).toFixed(0) + ' KB');
}
build().catch(e => { console.error(e); process.exit(1); });
