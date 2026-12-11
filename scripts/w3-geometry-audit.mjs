// W3 review helper: measures the AK23 hero geometry that the review brief requires.
// Test-only: it never touches src/ or dist/ contents.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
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

export function measureHero() {
  const box = element => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return {
      left: +rect.left.toFixed(3), top: +rect.top.toFixed(3), right: +rect.right.toFixed(3),
      bottom: +rect.bottom.toFixed(3), width: +rect.width.toFixed(3), height: +rect.height.toFixed(3),
    };
  };
  const hero = document.querySelector('.gym-hero');
  const copy = document.querySelector('.gym-hero-copy');
  const media = document.querySelector('.gym-hero figure');
  const brand = document.querySelector('.gym-hero .ak23-brand');
  const title = document.querySelector('.gym-hero h1');
  const actions = document.querySelector('.gym-hero .actions');
  const buttons = [...(actions?.querySelectorAll('.button') ?? [])];
  const lastButton = buttons.at(-1);
  const brandVisible = brand && getComputedStyle(brand).display !== 'none' && brand.getClientRects().length > 0;
  const topAnchor = brandVisible ? brand : title;
  const topAnchorName = brandVisible ? 'logo' : 'title';
  const style = getComputedStyle(actions ?? document.body);
  const copyStyle = getComputedStyle(copy);
  const heroStyle = getComputedStyle(hero);
  return {
    viewport: { width: innerWidth, height: innerHeight },
    root: { clientWidth: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth },
    narrow: matchMedia('(width < 768px)').matches,
    hero: box(hero),
    heroPadding: { top: heroStyle.paddingTop, bottom: heroStyle.paddingBottom },
    heroRowGap: heroStyle.rowGap,
    copy: box(copy),
    copyAlignSelf: copyStyle.alignSelf,
    copyDisplay: copyStyle.display,
    copyPadding: { top: copyStyle.paddingTop, bottom: copyStyle.paddingBottom },
    copyGap: copyStyle.gap,
    actionsMarginTop: style.marginTop,
    actionsPaddingTop: style.paddingTop,
    actions: box(actions),
    brand: { box: box(brand), visible: Boolean(brandVisible), display: getComputedStyle(brand).display },
    title: box(title),
    media: box(media),
    mediaAspect: getComputedStyle(media).aspectRatio,
    mediaAlignSelf: getComputedStyle(media).alignSelf,
    mediaHeight: getComputedStyle(media).height,
    lastButton: box(lastButton),
    buttons: buttons.map(button => box(button)),
  };
}

export function findOverflow() {
  const limit = document.documentElement.clientWidth;
  const offenders = [];
  for (const element of document.querySelectorAll('body *')) {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;
    if (rect.right > limit + 1 || rect.left < -1) {
      const style = getComputedStyle(element);
      offenders.push({
        tag: element.tagName,
        className: String(element.className).slice(0, 90),
        id: element.id,
        left: +rect.left.toFixed(2), right: +rect.right.toFixed(2), width: +rect.width.toFixed(2),
        position: style.position, display: style.display, overflowX: style.overflowX,
        minWidth: style.minWidth, width: style.width,
        parent: element.parentElement ? element.parentElement.tagName + '.' + String(element.parentElement.className).slice(0, 60) : null,
      });
    }
  }
  return { limit, scrollWidth: document.documentElement.scrollWidth, offenders: offenders.slice(0, 40) };
}

export function measureTextFit() {
  const results = [];
  const check = (name, element) => {
    if (!element) return;
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    const left = box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
    const right = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
    const range = document.createRange();
    range.selectNodeContents(element);
    const lines = [...range.getClientRects()].filter(rect => rect.width > 1 && rect.height > 1);
    const overflow = lines.filter(line => line.left < left - 1 || line.right > right + 1);
    const clipped = style.overflowX !== 'visible' || element.scrollWidth > element.clientWidth + 1;
    results.push({
      name,
      lines: lines.length,
      maxLineWidth: +Math.max(0, ...lines.map(line => line.width)).toFixed(3),
      containerWidth: +(right - left).toFixed(3),
      overflow: overflow.length,
      clipped,
    });
  };
  document.querySelectorAll('.gym-hero h1, .gym-hero .lead, .gym-hero .hero-subtitle, .gym-hero .hero-meta')
    .forEach(element => check('hero:' + element.className + ':' + element.tagName, element));
  document.querySelectorAll('.gym-hero .button').forEach((element, index) => check('heroButton:' + index, element));
  document.querySelectorAll('#guide .guide-card h3, #guide .guide-card p').forEach((element, index) =>
    check('guide:' + element.tagName + ':' + index, element));
  return results;
}

const args = process.argv.slice(2);
const fileMode = args[0] === '--file';
const widthArg = fileMode ? args[2] : args[0];
const themeArg = fileMode ? args[3] : args[1];
const widths = widthArg ? widthArg.split(',').map(Number) : [320, 375, 390, 767, 768, 1023, 1024, 1440];
const themes = themeArg ? themeArg.split(',') : ['light', 'dark'];
const out = { generatedAt: new Date().toISOString(), dist: fileMode ? args[1] : dist, rows: [] };

await new Promise((ready, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', ready);
});
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const target = fileMode ? pathToFileURL(args[1]).href : origin + '/' + gymPath;
  for (const theme of themes) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme });
    const page = await context.newPage();
    await page.goto(target, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    for (const width of widths) {
      for (const percent of [100, ...(width === 768 ? [200] : [])]) {
        await page.setViewportSize({ width, height: 900 });
        await page.locator('html').evaluate((root, value) => { root.style.fontSize = value + '%'; }, percent);
        const hero = await page.evaluate(measureHero);
        const text = await page.evaluate(measureTextFit);
        const overflow = await page.evaluate(findOverflow);
        out.rows.push({ theme, width, percent, hero, text, overflow: overflow.offenders.length ? overflow : null });
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((ready, reject) => server.close(error => error ? reject(error) : ready()));
}
console.log(JSON.stringify(out, null, 2));
