// Render Mermaid (.mmd) files to PNG with headless Chromium (build-time only).
// Usage: node tools/render_mermaid.mjs <out_dir> <file.mmd>...
// Needs mermaid.min.js: set MERMAID_JS, or run `npm install` in tools/.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { basename, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// createRequire honours NODE_PATH, so a globally installed Playwright also works.
const { chromium } = createRequire(import.meta.url)('playwright');
const mermaidJs = process.env.MERMAID_JS || join(here, 'node_modules/mermaid/dist/mermaid.min.js');
if (!existsSync(mermaidJs)) {
  console.error(`mermaid.min.js not found at ${mermaidJs}. Run "npm install" in tools/ or set MERMAID_JS.`);
  process.exit(2);
}
const [outDir, ...files] = process.argv.slice(2);
if (!outDir || files.length === 0) {
  console.error('Usage: node tools/render_mermaid.mjs <out_dir> <file.mmd>...');
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
await page.setContent('<!DOCTYPE html><html><body style="margin:0;background:#fff"><div id="out"></div></body></html>');
await page.addScriptTag({ content: readFileSync(mermaidJs, 'utf8') });
await page.evaluate(() => window.mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' }));

let failed = 0;
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const name = basename(file).replace(/\.mmd$/, '');
  const result = await page.evaluate(async ([id, code]) => {
    try {
      const { svg } = await window.mermaid.render(id, code);
      document.getElementById('out').innerHTML = svg;
      return 'ok';
    } catch (e) { return String(e && e.message || e); }
  }, [`d_${name.replace(/\W/g, '_')}`, src]);
  if (result !== 'ok') { console.error(`FAIL ${file}: ${result}`); failed++; continue; }
  const svg = await page.$('#out svg');
  await svg.screenshot({ path: join(outDir, `${name}.png`), omitBackground: false });
  console.log(`ok   ${file} -> ${join(outDir, name + '.png')}`);
}
await browser.close();
process.exit(failed ? 1 : 0);
