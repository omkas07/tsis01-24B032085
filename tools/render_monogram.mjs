// Render tools/assets/monogram.svg to src/img/monogram.png (128 x 128).
// Usage: node tools/render_monogram.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = readFileSync(new URL('./assets/monogram.svg', import.meta.url), 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 128, height: 128 } });
await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', '<svg width="128" height="128" ')}</body></html>`);
await page.locator('svg').screenshot({ path: new URL('../src/img/monogram.png', import.meta.url).pathname, omitBackground: true });
await browser.close();
console.log('wrote src/img/monogram.png');
