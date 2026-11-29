// Zapisuje wyrenderowaną treść #root do plików HTML w gem/.
// Strony rysuje React w przeglądarce, więc bez tego w samym HTML jest pusty <div id="root">.
// Po prerenderze tekst jest w HTML od razu (dla wyszukiwarek i przed załadowaniem skryptów),
// a React przy starcie i tak podmienia całą zawartość #root na świeży render.
//
// Użycie (z katalogu repo):
//   npm i --no-save --no-package-lock playwright && npx playwright install chromium
//   node scripts/prerender.mjs                 # wszystkie strony z <div id="root">
//   node scripts/prerender.mjs gem.html        # wybrane strony
//
// Bez sieci: KW_CDN_DIR=<katalog> podstawia pliki z <katalog>/unpkg/<ścieżka z unpkg.com>
// i <katalog>/tailwind.js w miejsce cdn.tailwindcss.com.
// Google Analytics i fonty są zawsze blokowane, żeby prerender nie liczył się jako wizyta.

import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'gem');
const CDN_DIR = process.env.KW_CDN_DIR || '';
const ROOT_RE = /<div id="root">(?:<!--prerender-->[\s\S]*?<!--\/prerender-->)?<\/div>/;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.jsx': 'text/babel', '.json': 'application/json',
                '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };

const pages = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && ROOT_RE.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))).sort();

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
await context.route('**/*', route => {
  const u = new URL(route.request().url());
  if (u.origin === base) return route.continue();
  if (/googletagmanager|google-analytics|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)) return route.abort();
  if (CDN_DIR && u.hostname === 'unpkg.com') {
    const f = path.join(CDN_DIR, 'unpkg', u.pathname);
    return fs.existsSync(f) ? route.fulfill({ path: f, contentType: 'text/javascript' }) : route.abort();
  }
  if (CDN_DIR && u.hostname === 'cdn.tailwindcss.com') {
    const f = path.join(CDN_DIR, 'tailwind.js');
    return fs.existsSync(f) ? route.fulfill({ path: f, contentType: 'text/javascript' }) : route.fulfill({ body: '', contentType: 'text/javascript' });
  }
  return route.continue();
});

let failed = 0;
for (const name of pages) {
  const file = path.join(ROOT, name);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(`${base}/${name}`, { waitUntil: 'networkidle' });
    // Gotowe, gdy React podmienił #root (znika komentarz prerender) i nic się nie wczytuje.
    await page.waitForFunction(() => {
      const r = document.getElementById('root');
      return r && r.firstElementChild && !(r.firstChild && r.firstChild.nodeType === 8) && !r.querySelector('[data-loading]');
    }, null, { timeout: 30000 });
    await page.waitForTimeout(400);
    if (errors.length) throw new Error(errors.join('; '));
    const html = (await page.$eval('#root', el => el.innerHTML)).replace(/<!--\/?prerender-->/g, '');
    const src = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(file, src.replace(ROOT_RE, () => `<div id="root"><!--prerender-->${html}<!--/prerender--></div>`));
    console.log(`ok  ${name}  ${Math.round(html.length / 1024)} KB`);
  } catch (e) {
    failed++;
    console.error(`ERR ${name}: ${e.message}`);
  } finally {
    await page.close();
  }
}

await browser.close();
server.close();
process.exit(failed ? 1 : 0);
