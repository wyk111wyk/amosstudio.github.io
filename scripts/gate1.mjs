import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { inspectPage } from './gate1-geometry.mjs';
import { gymArticles, gymPath, hardHtmlPaths, policyArticles } from './paths.mjs';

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

const gymRoute = {
  path: '/' + gymPath, required: ['.gym-hero', '.store-facts', '#pricing table', '.faq summary', '#policies a', '[data-copy]'],
  grids: ['access', 'steps', 'levels', 'gallery', 'features'].map(name => `[data-grid="${name}"]`),
  toolbars: ['.gym-hero .actions', '.entry-card .actions', '#policies .actions'],
};
const routes = [
  { path: '/', required: ['.studio-hero', '#applist-title', '[data-grid="apps"]'],
    grids: ['[data-grid="apps"]', '[data-grid="platform"]'], toolbars: ['.studio-hero .actions'] },
  gymRoute,
  ...gymArticles.map(({ file, cover }) => ({
    path: `/amosgym/amosgym-${file}.html`,
    required: ['article.prose', '.prose h1', '.prose p', ...(cover ? ['.prose > img'] : [])],
  })),
  ...policyArticles.map(({ file }) => ({
    path: `/amosgym-${file}.html`, required: ['article.prose', '.prose h1', '.prose ol'],
  })),
  { path: '/amosconsole/', required: ['main', 'main h1', '.badge', 'main p'], passthrough: true },
  ...['/amoscar/amoscar.html', '/amostime/amostime.html', '/amospoem.html', '/amoschat.html',
    '/amosreview.html', '/simple-amosvoice.html'].map(path => ({
    path, required: ['.app-hero h1', '.app-feature', '.app-hero .app-media img'], toolbars: ['.app-hero .actions'],
  })),
];
assert.deepEqual(routes.map(({ path }) => path.endsWith('/') ? path + 'index.html' : path).map(path => path.slice(1)).sort(),
  [...hardHtmlPaths].sort(), 'Gate 1 must cover every public HTML page exactly once');

function specification(route, width, theme) {
  return {
    width, theme, grids: route.grids ?? [],
    toolbars: ['.nav-actions', ...(route.toolbars ?? [])],
    required: route.passthrough ? route.required : [
      'header .navbar', '.nav-menu summary', '.theme-toggle', 'main', 'footer', ...route.required,
    ],
    passthrough: route.passthrough ?? false,
  };
}

function report(name, condition, details) {
  return { check: name, status: condition ? 'passed' : 'failed', count: 1, failures: condition ? [] : details };
}

let clipboardTurn = Promise.resolve();
function withClipboard(action) {
  const result = clipboardTurn.then(action);
  clipboardTurn = result.catch(() => {});
  return result;
}

const copyLabels = ['小程序名称「AK23运动馆」', 'App Store 下载链接'];

async function checkCopy(page, index, { manual = false } = {}) {
  const label = copyLabels[index];
  const button = page.locator('[data-copy]').nth(index);
  const card = button.locator('xpath=ancestor::article[contains(@class, "entry-card")]');
  const status = card.locator('.copy-status');
  const expectedCopy = index === 0 ? 'AK23运动馆' : await card.locator('a').getAttribute('href');
  const copyLabel = await button.getAttribute('data-copy-label');
  await button.click({ timeout: 3000 });
  await status.waitFor({ state: 'visible', timeout: 3000 });
  const feedback = await status.textContent();
  const expectedFeedback = manual ? '可手动复制：' + expectedCopy : '已复制：' + label;
  const statuses = await page.locator('.copy-status').allTextContents();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  return [
    report('clipboard ' + label, clipboard === (manual ? '' : expectedCopy), ['Clipboard content differs']),
    report('copy feedback ' + label, feedback === expectedFeedback && copyLabel === label,
      [`Expected ${expectedFeedback} with label ${label}, got ${feedback} with label ${copyLabel}`]),
    report('copy card isolation ' + label, statuses.length === 2 && statuses[1 - index] === '',
      [`Expected the peer status to be empty, got ${JSON.stringify(statuses)}`]),
  ];
}

async function inspectControls(page, route, theme) {
  if (route.passthrough) return [];
  const checks = [];
  const menu = page.locator('.nav-menu');
  const summary = menu.locator('summary');
  await summary.click();
  const open = await menu.evaluate(element => element.open);
  const menuLinks = await menu.locator('a:visible').count();
  await page.keyboard.press('Escape');
  const closedAndFocused = await summary.evaluate(element =>
    !element.parentElement.open && document.activeElement === element);
  checks.push(report('navbarMenuEscape', open && menuLinks === 8 && closedAndFocused,
    [`open=${open}, visibleLinks=${menuLinks}, closedAndFocused=${closedAndFocused}`]));

  if (route.path === '/') {
    const toggle = page.locator('.theme-toggle');
    const manual = theme === 'dark' ? 'light' : 'dark';
    await toggle.click();
    const actual = await page.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem('amos-theme')]);
    await toggle.click();
    await page.evaluate(() => localStorage.removeItem('amos-theme'));
    checks.push(report('manualTheme', actual.every(value => value === manual), [`Expected ${manual}, got ${actual}`]));
  }
  if (route === gymRoute) {
    await withClipboard(async () => {
      const count = await page.locator('[data-copy]').count();
      checks.push(report('copy button count', count === copyLabels.length, [`Expected two copy buttons, got ${count}`]));
      // The last click also exercises clearing the App Store card when switching back.
      for (const index of [0, 1, 0]) checks.push(...await checkCopy(page, index));
    });
    const entry = page.locator('.faq details').first();
    await entry.locator('summary').click();
    const openFaq = await entry.evaluate(element => element.open);
    checks.push(report('faqToggle', openFaq, ['FAQ did not open']));
  }
  return checks;
}

async function checkRoute(context, origin, route, width, theme) {
  const page = await context.newPage();
  const errors = { consoleErrors: [], consoleWarnings: [], pageErrors: [], httpErrors: [], failedRequests: [] };
  page.on('console', message => {
    if (message.type() === 'error') errors.consoleErrors.push(message.text());
    if (message.type() === 'warning') errors.consoleWarnings.push(message.text());
  });
  page.on('pageerror', error => errors.pageErrors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.httpErrors.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', request => errors.failedRequests.push(`${request.url()} ${request.failure()?.errorText}`));
  const checks = [];
  try {
    await page.goto(origin + route.path, { waitUntil: 'load' });
    await page.evaluate(() => {
      for (const image of document.images) image.loading = 'eager';
    });
    await page.waitForLoadState('networkidle');
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.allSettled(document.getAnimations().map(animation => animation.finished));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    checks.push(...await page.evaluate(inspectPage, specification(route, width, theme)));
    if (!route.passthrough) {
      const brokenImages = await page.evaluate(() => [...document.images]
        .filter(image => !image.complete || image.naturalWidth === 0).map(image => image.src));
      checks.push(report('decodedImages', brokenImages.length === 0, brokenImages));
    }
    checks.push(...await inspectControls(page, route, theme));
  } catch (error) {
    checks.push(report('navigationAndChecks', false, [error.message]));
  } finally {
    await page.close();
  }
  checks.push(...Object.entries(errors).map(([name, failures]) => report(name, !failures.length, failures)));
  return { path: route.path, checks };
}

async function verifyGeometryMutations(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1024, height: 900 }, colorScheme: 'light',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  try {
    const page = await context.newPage();
    await page.goto(origin + gymRoute.path, { waitUntil: 'networkidle' });
    const spec = specification(gymRoute, 1024, 'light');
    const baselineFailures = (await page.evaluate(inspectPage, spec)).filter(check => check.status !== 'passed');
    assert.deepEqual(baselineFailures, [], 'Mutation control fixture must pass');
    const mutations = [
      { label: 'unequal cards', css: '[data-grid="levels"] > :first-child { align-self: start; height: 50px }', check: 'UnequalGridRowHeight' },
      { label: 'unequal controls', css: '.gym-hero .button:first-child { height: 49px }', check: 'ControlHeightMismatch' },
      { label: 'horizontal overflow', css: 'main { width: calc(100vw + 8px) }', check: 'documentWidth' },
      { label: 'CTA overlay', css: '.gym-hero::after { content: ""; position: fixed; inset: 0; z-index: 8 }', check: 'ctaHit' },
      { label: 'button wraps', css: '.gym-hero .button:first-child { white-space: normal; width: 40px; min-width: 0 }', check: 'singleLineControls' },
      { label: 'partial-width card', css: '.store-card { width: 85% }', check: 'fullRow' },
    ];
    for (const mutation of mutations) {
      const style = await page.addStyleTag({ content: mutation.css });
      const checks = await page.evaluate(inspectPage, spec);
      assert(checks.some(check => check.check.startsWith(mutation.check) && check.status === 'failed'), mutation.label);
      await style.evaluate(element => element.remove());
    }
    const missing = await page.evaluate(inspectPage, { ...spec, required: ['.missing-selector'] });
    assert(missing.some(check => check.status === 'not_run' && check.failures[0].includes('MissingRequiredTarget')));
    await page.setViewportSize({ width: 390, height: 900 });
    await page.addStyleTag({ content: '.theme-toggle { min-width: 0; min-height: 0; height: 28px; width: 28px; padding: 0 }' });
    const small = await page.evaluate(inspectPage, specification(gymRoute, 390, 'light'));
    assert(small.some(check => check.check === 'touchTargets' && check.status === 'failed'));
    await page.locator('[data-copy]').first().evaluate(button => {
      button.dataset.copyLabel = '复制成功';
    });
    const ambiguous = await checkCopy(page, 0);
    assert(ambiguous.some(check => check.check.startsWith('copy feedback ') && check.status === 'failed'));
    await page.locator('[data-copy]').first().evaluate((button, label) => {
      button.dataset.copyLabel = label;
    }, copyLabels[0]);
    console.log('Gate 1 self-check: 9/9 browser mutations detected.');

    await page.evaluate(async () => {
      await navigator.clipboard.writeText('');
      Object.defineProperty(navigator.clipboard, 'writeText', {
        configurable: true,
        value: async () => { throw new Error('Clipboard API disabled for fallback check'); },
      });
    });
    const fallback = await checkCopy(page, 0);
    assert.deepEqual(fallback.filter(check => check.status !== 'passed'), [], 'Selection fallback must copy successfully');
    await page.evaluate(async () => {
      document.execCommand = () => false;
      delete navigator.clipboard.writeText;
      await navigator.clipboard.writeText('');
      navigator.clipboard.writeText = async () => { throw new Error('Clipboard API disabled for manual fallback check'); };
    });
    const manual = await checkCopy(page, 1, { manual: true });
    assert.deepEqual(manual.filter(check => check.status !== 'passed'), [], 'Manual fallback must expose the exact value');
    console.log('Gate 1 self-check: selection and manual clipboard fallbacks verified.');
  } finally {
    await context.close();
  }
}

await stat(dist);
await new Promise((ready, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', ready);
});
let browser;
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  });
  await verifyGeometryMutations(browser, origin);
  const matrix = [390, 768, 1024, 1440].flatMap(width => ['light', 'dark'].map(theme => ({ width, theme })));
  const results = await Promise.all(matrix.map(async ({ width, theme }) => {
    const context = await browser.newContext({
      viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: 'reduce',
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    try {
      const pages = [];
      for (const route of routes) pages.push(await checkRoute(context, origin, route, width, theme));
      return { width, theme, pages };
    } finally {
      await context.close();
    }
  }));

  let failed = 0;
  let notRun = 0;
  let passed = 0;
  for (const { width, theme, pages } of results) {
    const counts = { passed: 0, failed: 0, not_run: 0 };
    for (const { path, checks } of pages) {
      for (const check of checks) {
        counts[check.status]++;
        if (process.env.GATE1_VERBOSE === '1' || check.status !== 'passed') {
          console.log(JSON.stringify({ width, theme, path, ...check }));
        }
      }
    }
    passed += counts.passed;
    failed += counts.failed;
    notRun += counts.not_run;
    console.log(`${width}px ${theme}: ${pages.length}/${routes.length} pages · ${counts.passed} passed · ${counts.failed} failed · ${counts.not_run} not run`);
  }
  console.log(`Gate 1: ${results.length * routes.length} page runs · ${passed} passed · ${failed} failed · ${notRun} not run`);
  if (failed || notRun) process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise((ready, reject) => server.close(error => error ? reject(error) : ready()));
}
