// W3 review helper: before/after comparison of the AK23 hero media column.
// Test-only: measures the built page, then re-measures with the previous
// (pre-round) hero rules restored, at identical viewport conditions.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { gymPath } from './paths.mjs';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
  '.gif': 'image/gif', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const fullPath = resolve(dist, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    if (!fullPath.startsWith(dist + sep)) throw new Error('Outside dist');
    const bytes = await readFile(fullPath);
    res.writeHead(200, { 'Content-Type': contentTypes[extname(fullPath)] ?? 'application/json' }).end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});

// The hero rules this round replaced (git HEAD version of src/styles/site.css).
const previousRules = `
  .page-hero-banner > .hero-media { align-self: auto !important; }
  .gym-page .gym-hero figure { aspect-ratio: auto !important; height: 100% !important; min-height: clamp(20rem, 29vw, 25rem) !important; }
  .gym-page .gym-hero { overflow: hidden !important; }
`;

function measure() {
  const hero = document.querySelector('.gym-hero');
  const media = document.querySelector('.gym-hero figure');
  const heroStyle = getComputedStyle(hero);
  const tracks = heroStyle.gridTemplateColumns.split(' ').map(value => parseFloat(value)).filter(Number.isFinite);
  const rect = media.getBoundingClientRect();
  const heroRect = hero.getBoundingClientRect();
  const contentRight = heroRect.right - parseFloat(heroStyle.borderRightWidth) - parseFloat(heroStyle.paddingRight);
  return {
    mediaWidth: +rect.width.toFixed(3),
    mediaRight: +rect.right.toFixed(3),
    track: tracks.length > 1 ? +tracks[1].toFixed(3) : null,
    cardContentRight: +contentRight.toFixed(3),
    overflowPastColumn: tracks.length > 1 ? +(rect.width - tracks[1]).toFixed(3) : null,
    overflowPastCard: +(rect.right - contentRight).toFixed(3),
    documentScrollWidth: document.documentElement.scrollWidth,
    documentClientWidth: document.documentElement.clientWidth,
  };
}

const widths = [767, 768, 1023, 1024, 1440];
const out = [];
await new Promise((ready, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', ready);
});
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(origin + '/' + gymPath, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const width of widths) {
    for (const percent of [100, 200]) {
      await page.setViewportSize({ width, height: 900 });
      await page.locator('html').evaluate((root, value) => { root.style.fontSize = value + '%'; }, percent);
      const current = await page.evaluate(measure);
      const style = await page.addStyleTag({ content: previousRules });
      const previous = await page.evaluate(measure);
      await style.evaluate(element => element.remove());
      out.push({ width, percent, current, previous });
    }
  }
  await context.close();
} finally {
  await browser.close();
  await new Promise((ready, reject) => server.close(error => error ? reject(error) : ready()));
}

const pad = (value, width) => String(value).padStart(width);
console.log('AK23 hero media column — current build vs previous hero rules (same viewport, same page)\n');
console.log('  w    zoom | media W   track   pastCol | pastCard | docScroll/client | verdict');
for (const row of out) {
  const broken = row.current.documentScrollWidth > row.current.documentClientWidth
    || (row.current.overflowPastColumn ?? 0) > 1;
  console.log(`${pad(row.width, 4)} ${pad(row.percent + '%', 6)} |`
    + ` ${pad(row.current.mediaWidth, 7)} ${pad(row.current.track ?? '-', 7)} ${pad(row.current.overflowPastColumn ?? '-', 8)} |`
    + ` ${pad(row.current.overflowPastCard, 8)} |`
    + ` ${pad(row.current.documentScrollWidth + '/' + row.current.documentClientWidth, 15)} |`
    + ` ${broken ? 'CURRENT BREAKS' : 'ok'}`
    + ` (previous: W=${row.previous.mediaWidth} pastCol=${row.previous.overflowPastColumn}`
    + ` pastCard=${row.previous.overflowPastCard} doc=${row.previous.documentScrollWidth}/${row.previous.documentClientWidth})`);
}
