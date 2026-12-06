// Automated checks for the personal site in src/.
//
// Usage (from the repository root):
//   node tests/check_site.mjs                 # check the local copy of src/
//   node tests/check_site.mjs --url https://… # check the deployed site instead
//
// Needs Playwright with Chromium. In this repo: `cd tests && npm install && npx playwright install chromium`.
// Exit code 0 = all checks passed, 1 = at least one failed.
// Results are also written to tests/results/latest.json and screenshots to docs/evidence/tests/.

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, extname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const require = createRequire(import.meta.url); // honours NODE_PATH for a global Playwright
const { chromium } = require('playwright');

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const SHOTS = join(ROOT, 'docs', 'evidence', 'tests');
const RESULTS = join(ROOT, 'tests', 'results');
const LANGS = ['kk', 'ru', 'en'];
const SECTIONS = ['intro', 'education', 'subjects', 'activities', 'projects', 'plans', 'contact', 'privacy'];
const KAZAKH_LETTERS = ['ә', 'ғ', 'қ', 'ң', 'ө', 'ұ', 'ү', 'һ', 'і'];

const argUrl = process.argv.indexOf('--url');
const REMOTE = argUrl > -1 ? process.argv[argUrl + 1].replace(/\/$/, '') : null;

const results = [];
function record(id, name, ok, detail = '') {
  results.push({ id, name, result: ok ? 'PASS' : 'FAIL', detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${name}${detail ? '  — ' + detail : ''}`);
}
async function check(id, name, fn) {
  try {
    const out = await fn();
    const ok = out === true || (out && out.ok);
    record(id, name, ok, out && out.detail ? out.detail : '');
  } catch (e) {
    record(id, name, false, 'error: ' + (e && e.message ? e.message.split('\n')[0] : e));
  }
}

// ---------- Helpers ----------

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

function loadDictionary() {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(join(SRC, 'js', 'i18n.js'), 'utf8'), sandbox);
  return sandbox.window.I18N;
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml',
};

function startServer() {
  // Mimics InfinityFree + .htaccess: static files, and 404.html with status 404 for missing paths.
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = resolve(SRC, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    if (!file.startsWith(SRC) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404, { 'Content-Type': MIME['.html'] });
      res.end(readFileSync(join(SRC, '404.html')));
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

// Relative luminance contrast (WCAG 2.x) between two CSS rgb() colours.
function contrast(fg, bg) {
  const lum = (c) => {
    const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// ---------- Static checks (files) ----------

const I18N = loadDictionary();
const srcFiles = walk(SRC);
const htmlFiles = srcFiles.filter((f) => f.endsWith('.html'));
const textFiles = srcFiles.filter((f) => /\.(html|css|js|htaccess)$/.test(f) || f.endsWith('.htaccess'));

await check('C-01', 'Every page has <meta charset="utf-8">, a viewport meta tag and a non-empty <title>', () => {
  const bad = htmlFiles.filter((f) => {
    const s = readFileSync(f, 'utf8');
    return !/<meta charset="utf-8">/i.test(s) || !/<meta name="viewport"[^>]*width=device-width/i.test(s) || !/<title[^>]*>[^<]{10,}<\/title>/i.test(s);
  });
  return { ok: bad.length === 0, detail: bad.length ? bad.map((f) => relative(ROOT, f)).join(', ') : `${htmlFiles.length} pages` };
});

await check('C-02', 'No http:// anywhere in src/ (no insecure assets or links)', () => {
  const hits = textFiles.filter((f) => readFileSync(f, 'utf8').includes('http://'));
  return { ok: hits.length === 0, detail: hits.map((f) => relative(ROOT, f)).join(', ') };
});

await check('C-03', 'Every local href/src in every page points to an existing file', () => {
  const missing = [];
  for (const f of htmlFiles) {
    const s = readFileSync(f, 'utf8');
    for (const [, url] of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https:|mailto:|#)/.test(url)) continue;
      const clean = url.split(/[?#]/)[0];
      const target = clean.startsWith('/') ? join(SRC, clean) : join(dirname(f), clean);
      const path = clean === '/' || clean === '' ? join(SRC, 'index.html') : target;
      if (!existsSync(path)) missing.push(`${relative(ROOT, f)} → ${url}`);
    }
  }
  return { ok: missing.length === 0, detail: missing.join('; ') };
});

await check('C-04', 'kk, ru and en dictionaries have exactly the same keys, and no value is empty', () => {
  const keys = (l) => Object.keys(I18N[l]).sort().join('|');
  const empty = LANGS.flatMap((l) => Object.entries(I18N[l]).filter(([, v]) => !String(v).trim()).map(([k]) => `${l}:${k}`));
  const same = keys('kk') === keys('en') && keys('ru') === keys('en');
  return { ok: same && empty.length === 0, detail: `${Object.keys(I18N.en).length} keys per language${empty.length ? '; empty: ' + empty.join(', ') : ''}` };
});

await check('C-05', 'Every data-i18n / data-i18n-attr key used in the pages exists in the dictionary', () => {
  const missing = [];
  for (const f of htmlFiles) {
    const s = readFileSync(f, 'utf8');
    const used = [...s.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1])
      .concat([...s.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap((m) => m[1].split(';').map((p) => p.split(':')[1])));
    used.filter((k) => !(k in I18N.en)).forEach((k) => missing.push(`${relative(ROOT, f)}:${k}`));
  }
  return { ok: missing.length === 0, detail: missing.join(', ') };
});

await check('C-06', 'Kazakh text uses Kazakh-specific letters (ә ғ қ ң ө ұ ү һ і)', () => {
  const text = Object.values(I18N.kk).join(' ');
  const present = KAZAKH_LETTERS.filter((ch) => text.includes(ch));
  const absent = KAZAKH_LETTERS.filter((ch) => !text.includes(ch));
  return { ok: present.length >= 8, detail: `present: ${present.join(' ')}${absent.length ? '; not used: ' + absent.join(' ') : ''}` };
});

await check('C-07', 'No secrets, phone numbers or private identifiers in src/', () => {
  // Assignments of credentials (key = value / key: value), Kazakhstan phone numbers and the student ID.
  const patterns = [/(api[_-]?key|secret|password|passwd|access[_-]?token|auth[_-]?token)\s*['"]?\s*[:=]/i, /\+7[\s(-]*\d{3}/, /\b8[\s(-]*7\d{2}[\s)-]*\d{3}/, /24B032085/i];
  const hits = [];
  for (const f of textFiles) {
    const s = readFileSync(f, 'utf8');
    patterns.forEach((p) => { if (p.test(s)) hits.push(`${relative(ROOT, f)} matches ${p}`); });
  }
  return { ok: hits.length === 0, detail: hits.join('; ') };
});

await check('C-08', 'No placeholder text in src/ (lorem ipsum, TODO, TBD, FIXME)', () => {
  const hits = [];
  for (const f of textFiles) {
    readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      if (/lorem ipsum|\bTODO\b|\bTBD\b|\bFIXME\b/i.test(line)) hits.push(`${relative(ROOT, f)}:${i + 1}`);
    });
  }
  return { ok: hits.length === 0, detail: hits.join(', ') };
});

await check('C-31', 'Every page sets a strict Content-Security-Policy (self only, no inline script, no plugins)', () => {
  const bad = htmlFiles.filter((f) => {
    const m = readFileSync(f, 'utf8').match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    return !m || !/default-src 'self'/.test(m[1]) || !/object-src 'none'/.test(m[1]) || /unsafe-inline|unsafe-eval/.test(m[1]);
  });
  return { ok: bad.length === 0, detail: bad.map((f) => relative(ROOT, f)).join(', ') || `${htmlFiles.length} pages` };
});

// ---------- Browser checks ----------

let server = null;
let base = REMOTE;
if (!REMOTE) {
  server = await startServer();
  base = `http://127.0.0.1:${server.address().port}`; // local test server only
}
mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();

// Free hosts such as InfinityFree answer a first visit with a JavaScript anti-bot
// check that sets a cookie and reloads. A real visitor passes it once; do the same
// here, so the checks below test the site and not the host's check page.
let hostCookies = null;
if (REMOTE) {
  const warm = await browser.newContext();
  const page = await warm.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  hostCookies = await warm.storageState();
  console.log(`(host anti-bot check passed once; cookies kept: ${hostCookies.cookies.map((c) => c.name).join(', ') || 'none'})\n`);
  await warm.close();
}

async function openPage(opts = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...(hostCookies ? { storageState: hostCookies } : {}), ...opts });
  const page = await context.newPage();
  page.errors = [];
  page.requests = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => {
    // A 404 page is meant to return status 404; Chromium logs that as a console error.
    if (m.type() === 'error' && !(page.expect404 && /status of 404/.test(m.text()))) page.errors.push('console: ' + m.text());
  });
  page.on('request', (r) => page.requests.push(r.url()));
  page.on('requestfailed', (r) => { if (!r.url().startsWith('mailto:')) page.errors.push('failed: ' + r.url()); });
  return { context, page };
}

async function textMismatches(page, lang) {
  return page.evaluate((lang) => {
    const dict = window.I18N[lang];
    const bad = [];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (el.textContent !== dict[key]) bad.push(key);
    });
    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.getAttribute('data-i18n-attr').split(';').forEach((pair) => {
        const [attr, key] = pair.split(':');
        if (el.getAttribute(attr) !== dict[key]) bad.push(`${attr}:${key}`);
      });
    });
    return bad;
  }, lang);
}

// C-09 markers on every main page (index) and on 404.
await check('C-09', 'lang-kk / lang-ru / lang-en buttons are visible on every page (desktop and 375 px); menu button has data-testid="menu"', async () => {
  const problems = [];
  for (const [path, label] of [['/', 'index'], ['/404.html', '404']]) {
    for (const width of [1280, 375]) {
      const { context, page } = await openPage({ viewport: { width, height: 800 } });
      await page.goto(base + path);
      for (const l of LANGS) {
        const btn = page.locator(`button[data-testid="lang-${l}"]`);
        if ((await btn.count()) !== 1 || !(await btn.isVisible())) problems.push(`${label}@${width}: lang-${l}`);
      }
      if (label === 'index' && width === 375 && !(await page.locator('button[data-testid="menu"]').isVisible())) problems.push('index@375: menu');
      await context.close();
    }
  }
  return { ok: problems.length === 0, detail: problems.join(', ') };
});

await check('C-10', 'All 8 data-section blocks exist exactly once on the main page', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  const counts = await page.evaluate((s) => s.map((n) => [n, document.querySelectorAll(`[data-section="${n}"]`).length]), SECTIONS);
  await context.close();
  const bad = counts.filter(([, c]) => c !== 1);
  return { ok: bad.length === 0, detail: bad.map(([n, c]) => `${n}×${c}`).join(', ') };
});

// C-11..13 language switching: html lang, title, meta, all text and attributes.
for (const [id, lang] of [['C-11', 'ru'], ['C-12', 'kk'], ['C-13', 'en']]) {
  await check(id, `Clicking lang-${lang} sets <html lang="${lang}"> and every text, title, meta description, aria-label and alt to ${lang}`, async () => {
    const { context, page } = await openPage();
    await page.goto(base + '/');
    if (lang === 'en') await page.click('[data-testid="lang-kk"]'); // switch away first
    await page.click(`[data-testid="lang-${lang}"]`);
    const htmlLang = await page.evaluate(() => document.documentElement.lang);
    const title = await page.title();
    const meta = await page.getAttribute('meta[name="description"]', 'content');
    const bad = await textMismatches(page, lang);
    const pressed = await page.getAttribute(`[data-testid="lang-${lang}"]`, 'aria-pressed');
    await page.screenshot({ path: join(SHOTS, `lang-${lang}.png`) });
    await context.close();
    const ok = htmlLang === lang && title === I18N[lang]['meta.title'] && meta === I18N[lang]['meta.description'] && bad.length === 0 && pressed === 'true';
    return { ok, detail: `html lang=${htmlLang}; title ok=${title === I18N[lang]['meta.title']}; mismatches=${bad.length ? bad.join(',') : 0}` };
  });
}

await check('C-14', 'Language choice survives a reload (localStorage)', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  await page.click('[data-testid="lang-kk"]');
  await page.reload();
  const lang = await page.evaluate(() => document.documentElement.lang);
  const stored = await page.evaluate(() => localStorage.getItem('lang'));
  await context.close();
  return { ok: lang === 'kk' && stored === 'kk', detail: `after reload html lang=${lang}, stored=${stored}` };
});

await check('C-15', '?lang=ru opens in Russian; ?lang=xx falls back to English', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/?lang=ru');
  const ru = await page.evaluate(() => document.documentElement.lang);
  const ruBad = await textMismatches(page, 'ru');
  await page.click('[data-testid="lang-kk"]');
  const urlAfter = page.url();
  await context.close();
  const { context: c2, page: p2 } = await openPage();
  await p2.goto(base + '/?lang=xx');
  const fallback = await p2.evaluate(() => document.documentElement.lang);
  await c2.close();
  const synced = /[?&]lang=kk/.test(urlAfter);
  return { ok: ru === 'ru' && ruBad.length === 0 && fallback === 'en' && synced, detail: `?lang=ru→${ru}; ?lang=xx→${fallback}; URL after switching to kk: ${urlAfter.replace(base, '')}` };
});

await check('C-16', 'Site still works when localStorage throws (blocked storage)', async () => {
  const { context, page } = await openPage();
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  await page.goto(base + '/');
  await page.click('[data-testid="lang-ru"]');
  const lang = await page.evaluate(() => document.documentElement.lang);
  const errors = page.errors.slice();
  await context.close();
  return { ok: lang === 'ru' && errors.length === 0, detail: `html lang=${lang}; page errors=${errors.length ? errors.join(' | ') : 0}` };
});

await check('C-17', 'No horizontal scrolling at 375 px and 320 px in all three languages (menu closed and open)', async () => {
  const problems = [];
  for (const width of [375, 320]) {
    const { context, page } = await openPage({ viewport: { width, height: 800 } });
    await page.goto(base + '/');
    for (const lang of LANGS) {
      await page.click(`[data-testid="lang-${lang}"]`);
      for (const menu of [false, true]) {
        if (menu) await page.click('[data-testid="menu"]');
        const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        if (sw > cw) problems.push(`${width}px ${lang}${menu ? ' menu' : ''}: ${sw}>${cw}`);
        if (menu) await page.click('[data-testid="menu"]');
      }
    }
    if (width === 375) await page.screenshot({ path: join(SHOTS, 'mobile-375-en.png'), fullPage: true });
    await context.close();
  }
  return { ok: problems.length === 0, detail: problems.join('; ') || 'scrollWidth = clientWidth everywhere' };
});

await check('C-18', 'Mobile menu: opens, jumping to Projects closes it and scrolls there; Escape closes it', async () => {
  const { context, page } = await openPage({ viewport: { width: 375, height: 800 } });
  await page.goto(base + '/');
  const menu = page.locator('[data-testid="menu"]');
  await menu.click();
  const openState = await menu.getAttribute('aria-expanded');
  await page.screenshot({ path: join(SHOTS, 'mobile-menu-open.png') });
  await page.click('#site-nav a[href="#projects"]');
  await page.waitForTimeout(300);
  const closedState = await menu.getAttribute('aria-expanded');
  const top = await page.evaluate(() => document.getElementById('projects').getBoundingClientRect().top);
  await menu.click();
  await page.keyboard.press('Escape');
  const afterEsc = await menu.getAttribute('aria-expanded');
  await context.close();
  return { ok: openState === 'true' && closedState === 'false' && top >= 0 && top < 150 && afterEsc === 'false', detail: `open=${openState}, after link=${closedState}, Projects top=${Math.round(top)}px, after Esc=${afterEsc}` };
});

await check('C-19', 'Every <img> has a non-empty alt text, translated in every language', async () => {
  const { context, page } = await openPage();
  const problems = [];
  for (const path of ['/', '/404.html']) {
    await page.goto(base + path);
    for (const lang of LANGS) {
      await page.click(`[data-testid="lang-${lang}"]`);
      const alts = await page.$$eval('img', (imgs) => imgs.map((i) => i.getAttribute('alt')));
      alts.forEach((a, i) => { if (!a || !a.trim()) problems.push(`${path} img#${i} (${lang})`); });
      if (alts[0] !== I18N[lang]['brand.alt']) problems.push(`${path} alt not ${lang}`);
    }
  }
  await context.close();
  return { ok: problems.length === 0, detail: problems.join(', ') };
});

await check('C-20', 'Keyboard: first Tab focuses the skip link; focused controls show an outline', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => document.activeElement.className);
  const problems = [];
  for (let i = 0; i < 12; i++) {
    const style = await page.evaluate(() => {
      const el = document.activeElement;
      const cs = getComputedStyle(el);
      return { tag: el.tagName, outline: cs.outlineStyle, width: cs.outlineWidth };
    });
    if (style.outline === 'none' || style.width === '0px') problems.push(style.tag);
    await page.keyboard.press('Tab');
  }
  await context.close();
  return { ok: first.includes('skip-link') && problems.length === 0, detail: `first focus: .${first}; without outline: ${problems.join(',') || 'none'}` };
});

await check('C-21', 'Contact form: empty submit shows errors in the current language and does not open email; errors re-translate', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  await page.click('[data-testid="lang-ru"]');
  await page.click('#contact-form button[type="submit"]');
  const errors = await page.$$eval('.field__error', (els) => els.map((e) => e.textContent));
  const invalid = await page.$$eval('.field__input', (els) => els.map((e) => e.getAttribute('aria-invalid')));
  const expectedRu = ['name', 'email', 'subject', 'message'].map((k) => I18N.ru[`form.error.${k}`]);
  await page.click('[data-testid="lang-kk"]');
  const errorsKk = await page.$$eval('.field__error', (els) => els.map((e) => e.textContent));
  const expectedKk = ['name', 'email', 'subject', 'message'].map((k) => I18N.kk[`form.error.${k}`]);
  await page.screenshot({ path: join(SHOTS, 'form-errors-kk.png'), fullPage: false, clip: await page.locator('#contact-form').boundingBox() });
  const mailto = page.requests.some((u) => u.startsWith('mailto:'));
  await context.close();
  const ok = JSON.stringify(errors) === JSON.stringify(expectedRu) && invalid.every((v) => v === 'true') && JSON.stringify(errorsKk) === JSON.stringify(expectedKk) && !mailto;
  return { ok, detail: `ru errors ok=${JSON.stringify(errors) === JSON.stringify(expectedRu)}, kk after switch ok=${JSON.stringify(errorsKk) === JSON.stringify(expectedKk)}, mailto opened=${mailto}` };
});

await check('C-22', 'Contact form: invalid email is rejected; valid input builds the expected mailto link', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  await page.fill('#cf-name', 'Test Visitor');
  await page.fill('#cf-email', 'not-an-email');
  await page.fill('#cf-subject', 'Hello & welcome');
  await page.fill('#cf-message', 'Line one\nLine two — тест');
  await page.click('#contact-form button[type="submit"]');
  const emailErr = await page.textContent('#cf-email-error');
  const before = page.requests.filter((u) => u.startsWith('mailto:')).length;
  await page.fill('#cf-email', 'visitor@example.com');
  const req = page.waitForRequest((r) => r.url().startsWith('mailto:'), { timeout: 3000 });
  await page.click('#contact-form button[type="submit"]');
  const url = (await req).url();
  await context.close();
  const expected = 'mailto:o_umirzakov@kbtu.kz?subject=' + encodeURIComponent('Hello & welcome') + '&body=' +
    encodeURIComponent('Name: Test Visitor\nEmail: visitor@example.com\n\nLine one\nLine two — тест');
  return { ok: emailErr === I18N.en['form.error.email'] && before === 0 && url === expected, detail: `email error shown=${emailErr === I18N.en['form.error.email']}; mailto matches=${url === expected}` };
});

await check('C-23', 'Missing URL returns the 404 page (status 404) with working assets, link home and language switch', async () => {
  const { context, page } = await openPage();
  page.expect404 = true;
  const resp = await page.goto(base + '/no/such/page');
  const status = resp.status();
  await page.click('[data-testid="lang-ru"]');
  const h1 = await page.textContent('h1');
  const home = await page.getAttribute('main a.button', 'href');
  const cssLoaded = await page.evaluate(() => getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)');
  await page.screenshot({ path: join(SHOTS, '404-ru.png') });
  const errors = page.errors.slice();
  await context.close();
  return { ok: status === 404 && h1 === I18N.ru['nf.title'] && home === '/' && cssLoaded && errors.length === 0, detail: `status=${status}, h1="${h1}", css=${cssLoaded}, errors=${errors.length}` };
});

await check('C-24', 'With JavaScript disabled, all 8 sections show English text and the nav links stay reachable on mobile', async () => {
  const { context, page } = await openPage({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  await page.goto(base + '/');
  const texts = await page.evaluate((s) => s.map((n) => (document.querySelector(`[data-section="${n}"]`).innerText || '').trim().length), SECTIONS);
  const navVisible = await page.locator('#site-nav a[href="#projects"]').isVisible();
  const lang = await page.evaluate(() => document.documentElement.lang);
  await context.close();
  return { ok: texts.every((n) => n > 20) && navVisible && lang === 'en', detail: `chars per section: ${texts.join('/')}; nav visible=${navVisible}` };
});

await check('C-25', 'No third-party requests and total transfer under 150 KB', async () => {
  const { context, page } = await openPage();
  let bytes = 0;
  page.on('response', async (r) => { try { bytes += (await r.body()).length; } catch { /* ignore */ } });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const origin = new URL(base).origin;
  const external = page.requests.filter((u) => !u.startsWith(origin) && !u.startsWith('data:'));
  await context.close();
  return { ok: external.length === 0 && bytes < 150 * 1024, detail: `${(bytes / 1024).toFixed(1)} KB; external: ${external.join(', ') || 'none'}` };
});

await check('C-26', 'No JavaScript errors, console errors or failed requests on load and language switches', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  for (const l of LANGS) await page.click(`[data-testid="lang-${l}"]`);
  const errors = page.errors.slice();
  await context.close();
  return { ok: errors.length === 0, detail: errors.join(' | ') };
});

await check('C-27', 'Text contrast is at least 4.5:1 for body text, muted text, links and buttons (light and dark themes)', async () => {
  const problems = [];
  for (const scheme of ['light', 'dark']) {
    const { context, page } = await openPage({ colorScheme: scheme });
    await page.goto(base + '/');
    const pairs = await page.evaluate(() => {
      const sel = ['.intro__lead', '.section__note', '.timeline__date', '.nav__link', '.email-link', '.button', '.button--ghost', '.lang-switch__btn[aria-pressed="true"]', '.lang-switch__btn[aria-pressed="false"]', '.card__stack', '.site-footer'];
      const bgOf = (el) => {
        for (let e = el; e; e = e.parentElement) {
          const bg = getComputedStyle(e).backgroundColor;
          if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
        }
        return getComputedStyle(document.body).backgroundColor;
      };
      return sel.map((s) => { const el = document.querySelector(s); return el ? [s, getComputedStyle(el).color, bgOf(el)] : [s, null, null]; });
    });
    for (const [s, fg, bg] of pairs) {
      if (!fg) { problems.push(`${scheme} ${s}: missing`); continue; }
      const ratio = contrast(fg, bg);
      if (ratio < 4.5) problems.push(`${scheme} ${s}: ${ratio.toFixed(2)}`);
    }
    await context.close();
  }
  return { ok: problems.length === 0, detail: problems.join('; ') || 'all ≥ 4.5' };
});

await check('C-28', 'Reduced motion: no animation or smooth scrolling when prefers-reduced-motion is set', async () => {
  const { context, page } = await openPage({ reducedMotion: 'reduce' });
  await page.goto(base + '/');
  const r = await page.evaluate(() => ({ anim: getComputedStyle(document.querySelector('main')).animationName, scroll: getComputedStyle(document.documentElement).scrollBehavior }));
  await context.close();
  const { context: c2, page: p2 } = await openPage({ reducedMotion: 'no-preference' });
  await p2.goto(base + '/');
  const anim = await p2.evaluate(() => getComputedStyle(document.querySelector('main')).animationName);
  await c2.close();
  return { ok: r.anim === 'none' && r.scroll === 'auto' && anim !== 'none', detail: `reduce: animation=${r.anim}, scroll=${r.scroll}; no-preference: animation=${anim}` };
});

await check('C-29', 'Header: logo, name, nav links, language and menu buttons do not overlap at 1280, 1024, 960 and 768 px in kk, ru and en', async () => {
  const problems = [];
  for (const width of [1280, 1024, 960, 768]) {
    const { context, page } = await openPage({ viewport: { width, height: 800 } });
    await page.goto(base + '/');
    for (const lang of LANGS) {
      await page.click(`[data-testid="lang-${lang}"]`);
      // Compare the visible pieces, not the flex items: a shrunk .brand box can hide text that overflows it.
      const boxes = await page.evaluate(() => [...document.querySelectorAll('.brand__mark, .brand__name, .nav__link, .lang-switch__btn, .menu-btn')]
        .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden')
        .map((el) => { const r = el.getBoundingClientRect(); return { n: el.textContent.trim() || el.className, l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
      const vw = await page.evaluate(() => document.documentElement.clientWidth);
      boxes.forEach((a) => { if (a.r > vw + 1) problems.push(`${width}px ${lang}: "${a.n}" outside viewport`); });
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]; const b = boxes[j];
          if (a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1) problems.push(`${width}px ${lang}: "${a.n}" overlaps "${b.n}"`);
        }
      }
      if (lang === 'kk') await page.screenshot({ path: join(SHOTS, `header-${width}-kk.png`), clip: { x: 0, y: 0, width, height: 80 } });
    }
    await context.close();
  }
  return { ok: problems.length === 0, detail: problems.join('; ') };
});

await check('C-32', 'Choosing Education in the nav scrolls to it; it shows KBTU, Information Systems and the Bilim-Innovation lyceum', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  await page.click('#site-nav a[href="#education"]');
  await page.waitForTimeout(300);
  const top = await page.evaluate(() => document.getElementById('education').getBoundingClientRect().top);
  const text = await page.textContent('[data-section="education"]');
  await context.close();
  const ok = top >= 0 && top < 150 && /KBTU/.test(text) && /Information Systems/.test(text) && /Bilim-Innovation/.test(text);
  return { ok, detail: `Education top=${Math.round(top)}px; KBTU, major and lyceum present=${ok}` };
});

await check('C-33', 'Subjects: five subjects, each with a non-empty description, and no grades or GPA anywhere on the page', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  const items = await page.$$eval('[data-section="subjects"] .subjects__item', (els) => els.map((e) => [e.querySelector('dt').textContent.trim(), e.querySelector('dd').textContent.trim()]));
  const body = await page.evaluate(() => document.body.innerText);
  await context.close();
  const gradeLike = /\bGPA\b|\bgrade:\s*[A-F]\b|\b[A-F][+-]?\s*\(\d{2,3}\s*%\)|\b\d{2,3}\s*\/\s*100\b/i.test(body);
  const ok = items.length === 5 && items.every(([n, d]) => n && d.length > 20) && !gradeLike;
  return { ok, detail: `${items.length} subjects; grade-like text found=${gradeLike}` };
});

await check('C-34', 'Projects: every card shows a name, a stack and a description; every link on the page is https:, mailto: or same-page', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  const cards = await page.$$eval('[data-section="projects"] .card', (els) => els.map((e) => [e.querySelector('.card__title')?.textContent.trim(), e.querySelector('.card__stack')?.textContent.trim(), e.querySelector('p:not(.card__stack)')?.textContent.trim()]));
  const links = await page.$$eval('a[href]', (els) => els.map((a) => a.getAttribute('href')));
  await context.close();
  const badLinks = links.filter((h) => !/^(https:|mailto:|#)/.test(h));
  const ok = cards.length === 3 && cards.every((c) => c.every((v) => v && v.length > 1)) && badLinks.length === 0;
  return { ok, detail: `${cards.length} cards; links checked=${links.length}; other links: ${badLinks.join(', ') || 'none'}` };
});

await check('C-35', 'Privacy statement in kk, ru and en mentions cookies, localStorage and the hosting provider', async () => {
  const { context, page } = await openPage();
  await page.goto(base + '/');
  const problems = [];
  for (const lang of LANGS) {
    await page.click(`[data-testid="lang-${lang}"]`);
    const text = await page.textContent('[data-section="privacy"] p');
    ['cookie', 'localStorage', 'InfinityFree'].forEach((w) => { if (!text.includes(w)) problems.push(`${lang}: no "${w}"`); });
  }
  await context.close();
  return { ok: problems.length === 0, detail: problems.join(', ') || 'all three languages' };
});

await browser.close();
if (server) server.close();

// ---------- HTML validation (html-validate, if installed) ----------
await check('C-30', 'HTML validates with html-validate (recommended rules)', async () => {
  let HtmlValidate;
  try { ({ HtmlValidate } = require('html-validate')); } catch { return { ok: false, detail: 'html-validate not installed (cd tests && npm install)' }; }
  const v = new HtmlValidate({ extends: ['html-validate:recommended'] });
  const messages = [];
  for (const f of htmlFiles) {
    const report = await v.validateFile(f);
    report.results.forEach((r) => r.messages.forEach((m) => messages.push(`${relative(ROOT, f)}:${m.line} ${m.ruleId}: ${m.message}`)));
  }
  return { ok: messages.length === 0, detail: messages.slice(0, 12).join(' | ') + (messages.length > 12 ? ` | …${messages.length - 12} more` : '') };
});

// ---------- Summary ----------
mkdirSync(RESULTS, { recursive: true });
const summary = { date: new Date().toISOString(), target: REMOTE || 'local src/ via test server', passed: results.filter((r) => r.result === 'PASS').length, failed: results.filter((r) => r.result === 'FAIL').length, results };
writeFileSync(join(RESULTS, REMOTE ? 'deployed.json' : 'latest.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(`\n${summary.passed} passed, ${summary.failed} failed (${summary.target})`);
process.exit(summary.failed ? 1 : 0);
