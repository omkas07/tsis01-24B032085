// Print an HTML file to PDF with headless Chromium (build-time only).
// Usage: node tools/print_pdf.mjs <in.html> <out.pdf> "<footer title>"
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const [input, output, title = ''] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node tools/print_pdf.mjs <in.html> <out.pdf> "<footer title>"');
  process.exit(2);
}
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(input).href, { waitUntil: 'load' });
await page.pdf({
  path: output,
  format: 'A4',
  printBackground: true,
  margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' },
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: `<div style="font-size:8px;width:100%;padding:0 16mm;display:flex;justify-content:space-between;color:#555"><span>${title}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
});
await browser.close();
console.log(`ok   ${output}`);
