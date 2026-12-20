import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { imageLightbox, swipeGalleryCard } from '../src/components/studio-v133.mjs';
import { inspectGymPositions, inspectGymResponsive, inspectHeroAlignment, inspectPage } from './gate1-geometry.mjs';
import { assessmentPath, gymArticles, gymPath, hardHtmlPaths, policyArticles } from './paths.mjs';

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

const studioControls = '.button, [data-component="ActionButtonGroup"] .action';
const navBackControl = 'header .navbar > .nav-start > .nav-back';
const gymRoute = {
  path: '/' + gymPath, brand: 'gym', controls: studioControls, disclosureControls: '.accordion-trigger', sectionHeaders: 6,
  required: ['.gym-stack > .hero', '.gym-stack > .hero [data-lightbox-gallery]', '#store h2', '#store .store-card .accordion-trigger',
    '#store #gallery [data-lightbox-gallery]', '#guide h2', '#guide img', '#faq .accordion-trigger',
    'footer a[href="../amosgym-actiondeal.html"]', '.entry-card [data-copy]', '#science .section-header--with-status a.action'],
  grids: ['access', 'steps', 'science-dimensions', 'levels', 'store-gallery', 'guide-topics']
    .map(name => `[data-grid="${name}"]`),
  toolbars: ['.gym-stack > .hero .action-group', '.entry-card .action-group', '#science .action-group'],
};
const assessmentRoute = {
  path: '/' + assessmentPath, brand: 'gym', controls: studioControls, sectionHeaders: 1,
  backHref: './amosgym.html#science',
  required: [navBackControl, '.assessment-intro h1', '#assessment-form',
    '.dimension-card[data-component="FormGroup"]', '#assessment-form button[type="submit"]'],
  grids: ['[data-grid="assessment-dimensions"]'],
  toolbars: ['#assessment-form .action-group'],
};
const poemRoute = {
  path: '/amospoem.html', brand: 'poem', controls: studioControls, sectionHeaders: 3,
  grids: ['[data-grid="poem-introduction"]'],
  toolbars: ['#header .action-group'],
  required: [
    '#header[data-component="PageHeroBanner"][data-variant="product"] h1',
    '#header .product-media img[src$="/AmosPoem-bg.webp"]',
    '#header .action.store use[href="#i-store"]', '#header .action[href="#app-features"]',
    '#app-learning [data-component="SectionHeader"]',
    ...[1, 2, 3].map(index => `#poem-introduction-${index}[data-component="TextInfoCard"][data-variant="grid-short"]`),
    ...Array.from({ length: 9 }, (_, index) => `#poem-feature-${index + 1}[data-variant="split"] .image-lightbox-trigger img`),
  ],
};
function showcaseRoute(path, brand, { sectionHeaders, icon, heroImage, galleryCount, required = [] }) {
  return {
    path, brand, sectionHeaders, icon, galleryCount, controls: studioControls,
    grids: [`[data-grid="${brand}-introduction"]`],
    toolbars: ['#header .action-group'],
    primaryControl: '#header .action.primary',
    required: [
      '#header[data-component="PageHeroBanner"][data-variant="product"] h1',
      `#header .product-media img[src$="/${heroImage}"]`,
      '#header .action[href="#app-features"]',
      ...[1, 2, 3].map(index => `#${brand}-introduction-${index}[data-component="TextInfoCard"][data-variant="grid-short"]`),
      `#${brand}-gallery[data-component="SwipeGalleryCard"][data-variant="swipe-gallery"] .swipe-track img`,
      ...required,
    ],
  };
}

const routes = [
  { path: '/', controls: studioControls, sectionHeaders: 5,
    required: ['.studio-hero picture img', '#applist-title', '[data-grid="apps"]',
    '#bloc-2[data-toolbar][data-component="ActionButtonGroup"] .action.primary[href="#applist-title"]',
    '#bloc-2[data-toolbar][data-component="ActionButtonGroup"] .action.secondary',
    '#platform h2', '#feature h2', '#design h2', '#quote', '#about a[href="./amosgym-actiondeal.html"]'],
    grids: ['[data-grid="apps"]', '[data-grid="platform"]', '[data-grid="home-features"]'], toolbars: ['#bloc-2[data-toolbar]'] },
  gymRoute,
  assessmentRoute,
  ...gymArticles.map(({ file, cover }) => ({
    path: `/amosgym/amosgym-${file}.html`, brand: 'gym', controls: studioControls, sectionHeaders: 0,
    article: true, backHref: '../' + gymPath,
    required: ['article.content-card.prose', navBackControl, '.prose h1', '.prose p', ...(cover ? ['.prose > img'] : [])],
  })),
  ...policyArticles.map(({ file }) => ({
    path: `/amosgym-${file}.html`, brand: 'gym', controls: studioControls, sectionHeaders: 0,
    article: true, backHref: './' + gymPath,
    required: ['article.content-card.prose', navBackControl, '.prose h1', '.prose ol'],
  })),
  { path: '/amosconsole/', required: ['main', 'main h1', '.badge', 'main p'], passthrough: true },
  {
    path: '/amostime/amostime.html', brand: 'time', sectionHeaders: 3,
    required: [
      '[data-component="PageHeroBanner"][data-variant="product"] h1',
      '[data-component="PageHeroBanner"] .product-media img',
      '[data-component="MediaCarouselCard"][data-variant="split"]',
      '#feature-tools img', '#feature-cards img', '#feature-stats img', '#feature-records img',
      '#header .hero-copy .hero-subtitle + .hero-lead', '#header .hero-lead strong',
      '#core-features-title', '#unique-features [data-component="SectionHeader"]',
      '#unique-features [data-variant="vertical"] img',
      '#app-faq [data-component="DetailAccordion"] .accordion-trigger',
      'footer .footer-shell > #quote:first-child blockquote',
    ],
    grids: ['[data-grid="time-features"]'],
    toolbars: ['#header [data-component="ActionButtonGroup"]'],
    controls: '.button, [data-component="ActionButtonGroup"] .action',
    disclosureControls: '.accordion-trigger',
  },
  {
    path: '/amosreview.html', brand: 'review', sectionHeaders: 4,
    required: [
      '[data-component="PageHeroBanner"][data-variant="product"] h1',
      '#header .product-media img', '#header .hero-subtitle + .hero-lead',
      '#about-review [data-variant="full-row-note"]',
      '#app-features [data-component="SectionHeader"]',
      '#review-widget[data-component="MediaCarouselCard"][data-variant="split"] img[src$="/widget.webp"]',
      '#review-widget .split-copy .media-copy > p.card-copy:first-child',
      '#review-widget .split-copy .media-copy > p.card-copy:nth-child(2)',
      ...[1, 2, 3, 4].map(index => `#review-widget .split-copy ul.card-copy > li:nth-child(${index}) > strong`),
      '#unique-features [data-component="MediaCarouselCard"][data-variant="vertical"] img',
      '#app-faq [data-component="DetailAccordion"][data-variant="faq"] .accordion-trigger',
      'footer .footer-shell > #quote:first-child blockquote',
    ],
    grids: ['[data-grid="unique-features"]'],
    toolbars: ['#header .action-group'],
    controls: '.button, [data-component="ActionButtonGroup"] .action',
    primaryControl: '#header .action.primary',
    disclosureControls: '.accordion-trigger',
  },
  poemRoute,
  showcaseRoute('/amoschat.html', 'chat', {
    sectionHeaders: 3, icon: 'AmosChat.webp', heroImage: 'AmosChat-bg.webp', galleryCount: 8,
    required: ['#chat-structured-input[data-component="MediaCarouselCard"][data-variant="split"] img[src$="/AmosChat_1.webp"]'],
  }),
  showcaseRoute('/simple-amosvoice.html', 'voice', {
    sectionHeaders: 2, icon: 'AmosVoice.webp', heroImage: 'AmosVoice-SS1.webp', galleryCount: 4,
  }),
];
assert.deepEqual(routes.map(({ path }) => path.endsWith('/') ? path + 'index.html' : path).map(path => path.slice(1)).sort(),
  [...hardHtmlPaths].sort(), 'Gate 1 must cover every public HTML page exactly once');

const brandTokens = ['--accent', '--button', '--hud-bg', '--button-hover'];
const brandColors = {
  studio: {
    light: ['#076056', '#087064', '#163632', '#075b53'],
    dark: ['#80ded2', '#087064', '#d9f7ef', '#075b53'],
  },
  gym: {
    light: ['#b4232a', '#c4282f', '#4d1115', '#a51f25'],
    dark: ['#ff8e92', '#c4282f', '#ffe3e4', '#d8373e'],
  },
  time: {
    light: ['#1858b8', '#1d62c8', '#132c56', '#174fa3'],
    dark: ['#82b8ff', '#1d62c8', '#dcebff', '#256ee0'],
  },
  poem: {
    light: ['#2d5c82', '#356b96', '#173044', '#285478'],
    dark: ['#8cc1ec', '#356b96', '#e0effa', '#3f79a8'],
  },
  chat: {
    light: ['#4e46c4', '#564ed0', '#252061', '#443db2'],
    dark: ['#afa8ff', '#564ed0', '#e8e6ff', '#655de0'],
  },
  voice: {
    light: ['#9a5200', '#a65800', '#4a2700', '#874600'],
    dark: ['#f4b36c', '#a65800', '#fcead2', '#ba6402'],
  },
  review: {
    light: ['#006b72', '#00747c', '#0e373b', '#005d63'],
    dark: ['#7ce8ee', '#00747c', '#d9f7f8', '#05818a'],
  },
};

function specification(route, width, theme) {
  return {
    width, theme, grids: route.grids ?? [], controls: route.controls, disclosureControls: route.disclosureControls,
    sectionHeaders: route.sectionHeaders, home: route.path === '/', article: route.article ?? false,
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

async function inspectNavBack(page, route) {
  const count = await page.locator('.nav-back').count();
  if (!route.backHref || count !== 1) {
    return report('navbar return link count', count === (route.backHref ? 1 : 0), [`${count} return links`]);
  }

  const control = page.locator(navBackControl);
  if (await control.count() !== 1) {
    return report('navbar return link placement', false, ['Expected return link inside the navbar start group']);
  }

  const actual = await control.evaluate(link => {
    const brand = link.nextElementSibling;
    if (!brand?.matches('.brand')) return { ordered: false };
    const navbar = link.closest('.navbar');
    const actions = navbar.querySelector('.nav-actions');
    const [button, logo, controls, nav] = [link, brand, actions, navbar].map(element => element.getBoundingClientRect());
    const center = box => (box.top + box.bottom) / 2;
    const style = getComputedStyle(link);
    const labels = link.querySelectorAll('span');
    const text = labels[0]?.getBoundingClientRect();
    const root = document.documentElement;
    const theme = getComputedStyle(root);
    const probe = document.createElement('span');
    probe.style.backgroundColor = theme.getPropertyValue('--button').trim();
    probe.style.color = theme.getPropertyValue('--on-button').trim();
    probe.hidden = true;
    root.append(probe);
    const expected = getComputedStyle(probe);
    const themeFill = Boolean(probe.style.backgroundColor && probe.style.color)
      && style.backgroundColor === expected.backgroundColor
      && style.borderTopColor === expected.backgroundColor
      && style.color === expected.color;
    probe.remove();
    return {
      ordered: logo.width > 0
        && button.left >= nav.left && button.right <= logo.left
        && logo.right <= controls.left && controls.right <= nav.right,
      aligned: [button, logo, controls].every(box => Math.abs(center(box) - center(nav)) <= 1),
      fits: labels.length === 1 && text.width > 0 && text.height > 0
        && text.left >= button.left && text.right <= button.right
        && text.top >= button.top && text.bottom <= button.bottom
        && document.documentElement.scrollWidth === innerWidth && nav.scrollWidth === nav.clientWidth,
      label: link.textContent.trim(),
      themeFill,
      whiteSpace: style.whiteSpace,
      width: button.width,
      height: button.height,
      fontSize: parseFloat(style.fontSize),
      radius: parseFloat(style.borderTopLeftRadius),
      background: style.backgroundColor,
      href: link.getAttribute('href'),
      standalone: document.querySelectorAll('.article-shell .action-group, .assessment-intro .action-group').length,
    };
  });
  return {
    ...report('navbar return link geometry and destination',
      actual.ordered && actual.aligned && actual.fits && actual.whiteSpace === 'nowrap'
        && actual.width >= 32 && actual.height >= 32 && actual.radius > 0 && actual.radius < 16
        && actual.themeFill && actual.label === '返回'
        && actual.href === route.backHref && actual.standalone === 0,
      [JSON.stringify(actual)]),
    actual,
  };
}

async function inspectBrand(page, route, theme) {
  const actual = await page.evaluate(tokens => {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    return {
      brand: root.getAttribute('data-brand'),
      colors: tokens.map(token => style.getPropertyValue(token).trim().toLowerCase()),
    };
  }, brandTokens);
  const brand = route.brand ?? null;
  const expected = brandColors[brand ?? 'studio'][theme];
  const checks = [{
    ...report('brand tokens', actual.brand === brand && expected.every((value, index) => value === actual.colors[index]),
      [`Expected brand=${brand} and ${brandTokens.join(', ')}=${expected.join(', ')}`]),
    actual,
  }];
  if (theme === 'dark' && (brand === 'voice' || brand === 'review')) {
    const button = page.locator(route.primaryControl).first();
    await button.hover();
    const actual = await button.evaluate(element => {
      const style = getComputedStyle(element);
      return { text: style.color, background: style.backgroundColor };
    });
    const hover = expected[brandTokens.indexOf('--button-hover')];
    const rgb = hover.slice(1).match(/../g).map(channel => parseInt(channel, 16)).join(', ');
    checks.push({
      ...report('brand button hover', actual.text === 'rgb(0, 0, 0)' && actual.background === `rgb(${rgb})`,
        [`Expected black text and background ${hover}`]),
      actual,
    });
  }
  return checks;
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
  const button = page.locator('.entry-card [data-copy]').nth(index);
  const card = button.locator('xpath=ancestor::article[contains(@class, "entry-card")]');
  const status = page.locator('.site-hud');
  const heights = async () => Promise.all((await page.locator('.entry-card').all())
    .map(async card => (await card.boundingBox())?.height));
  const before = await heights();
  const expectedCopy = index === 0 ? 'AK23运动馆' : await card.locator('a').getAttribute('href');
  const copyLabel = await button.getAttribute('data-copy-label');
  const actualMessage = manual ? '可手动复制：' + expectedCopy : '已复制：' + copyLabel;
  await button.click({ timeout: 3000 });
  await page.waitForFunction(message => {
    const hud = document.querySelector('.site-hud');
    return !hud.hidden && hud.querySelector('span').textContent === message;
  }, actualMessage, { timeout: 3000 });
  const feedback = await status.locator('span').textContent();
  const expectedFeedback = manual ? '可手动复制：' + expectedCopy : '已复制：' + label;
  const after = await heights();
  const geometry = await status.evaluate(element => {
    const style = getComputedStyle(element);
    const pill = element.querySelector('.hud-pill');
    const colors = getComputedStyle(pill);
    const box = pill.getBoundingClientRect();
    const luminance = rgb => rgb.match(/[\d.]+/g).slice(0, 3).map(Number)
      .map(channel => channel / 255)
      .map(t => t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4)
      .reduce((total, channel, index) => total + channel * [.2126, .7152, .0722][index], 0);
    const [light, dark] = [luminance(colors.color), luminance(colors.backgroundColor)].sort((a, b) => b - a);
    return { ratio: (light + .05) / (dark + .05), fixed: style.position === 'fixed',
      pointer: style.pointerEvents, open: element.hasAttribute('data-open'), kind: pill.dataset.kind,
      icon: pill.querySelector('use').getAttribute('href'), inside: box.left >= 15 && box.right <= innerWidth - 15 };
  });
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  return [
    report('clipboard ' + label, clipboard === (manual ? '' : expectedCopy), ['Clipboard content differs']),
    report('copy feedback ' + label, feedback === expectedFeedback && copyLabel === label,
      [`Expected ${expectedFeedback} with label ${label}, got ${feedback} with label ${copyLabel}`]),
    report('copy card isolation ' + label, before.length === 2 && before.every((height, i) => height > 0 && height === after[i])
      && await page.locator('.entry-card [role="status"]').count() === 0 && await status.count() === 1,
      [`Entry card heights changed: ${before} → ${after}`]),
    report('HUD geometry and contrast ' + label, geometry.ratio >= 7 && geometry.fixed
      && geometry.pointer === 'none' && geometry.inside && geometry.open
      && geometry.kind === (manual ? 'warn' : 'success') && geometry.icon === '#time-hud-' + geometry.kind, [JSON.stringify(geometry)]),
  ];
}

async function inspectAssessment(page) {
  const fill = (name, value) => page.locator(`input[name="${name}"]`).fill(String(value));
  const select = (name, value) => page.locator(`select[name="${name}"]`).selectOption(value);
  const secondary = track => page.locator(`[name="secondary"][value="${track}"]`);
  const reportCard = page.locator('#assessment-report');
  const submit = page.locator('#assessment-form button[type="submit"]');
  const copyButton = page.locator('#assessment-copy');
  const readSummary = () => withClipboard(async () => {
    await copyButton.click({ timeout: 3000 });
    const hud = page.locator('.site-hud');
    await hud.waitFor({ state: 'visible', timeout: 3000 });
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    const feedback = await hud.locator('span').textContent();
    await page.keyboard.press('Escape');
    return { clipboard, feedback, closed: await hud.isHidden() };
  });
  const requests = [];
  const storageKeys = () => page.evaluate(() => [Object.keys(localStorage).sort(), Object.keys(sessionStorage).sort()]);
  const storageBefore = await storageKeys();
  const onRequest = request => requests.push(request.method() + ' ' + request.url());
  page.on('request', onRequest);
  const initiallyHidden = await reportCard.isHidden();
  await select('sex', 'male');
  await fill('age', 15);
  const teen = await page.locator('#assessment-age-note').isVisible() && await page.locator('#barbell-inputs').isHidden();
  await fill('age', 67);
  const senior = await page.locator('#senior-inputs').isVisible() && await page.locator('#assessment-age-note').isHidden();
  await fill('age', 35);
  await fill('height', 175);
  await fill('weight', 70);
  await submit.click();
  const baseline = await reportCard.innerText();
  const baselineCopy = await readSummary();
  const hasBaselineLabels = text => text.includes('6 维均未填写实测或自评')
    && (text.match(/未评估（默认基准）/g) ?? []).length === 6 && !text.includes('符合各项晋级条件');
  await page.locator('#assessment-retry').click();

  await fill('waist', 84);
  await select('primary', 'strength');
  await secondary('physique').check();
  await secondary('endurance').check();
  await secondary('athletic').evaluate(field => field.click());
  const trackNote = page.locator('#assessment-track-note');
  const lockedNote = await trackNote.innerText();
  const trackOptionStyle = () => secondary('athletic').evaluate(field => {
    const { cursor, opacity, outlineStyle } = getComputedStyle(field.closest('label'));
    return { cursor, opacity, outlineStyle };
  });
  const lockedStyle = await trackOptionStyle();
  const trackLimit = await secondary('athletic').isDisabled() && !await secondary('athletic').isChecked()
    && await secondary('physique').isEnabled() && await secondary('physique').isChecked()
    && await secondary('endurance').isEnabled() && await secondary('endurance').isChecked()
    && await page.locator('[name="primary"]').inputValue() === 'strength'
    && lockedNote.includes('辅修顺序：形体塑形 → 心肺耐力') && !lockedNote.includes('均衡健康');
  await secondary('endurance').uncheck();
  const trackUnlocked = await secondary('athletic').isEnabled();
  const unlockedNote = await trackNote.innerText();
  const unlockedStyle = await trackOptionStyle();
  await secondary('physique').uncheck();
  await fill('bench_press', 90);
  await fill('squat', 110);
  await fill('run_5km_min', 26);
  await select('d4_manual', '3');
  await fill('weekly_sessions', 4);
  await fill('consistent_weeks', 60);
  await fill('sleep_hours', 7);
  await submit.click();
  const measurements = await page.locator('#assessment-measures').textContent();
  const level = await page.locator('#report-level').textContent();
  const score = await page.locator('#report-score').textContent();
  const bars = await page.locator('#report-bars meter').evaluateAll(meters => meters.map(meter => meter.value));
  const blockers = await page.locator('#report-blockers').textContent();
  const partial = await reportCard.innerText();
  const { clipboard, feedback, closed } = await readSummary();

  await select('primary', 'vitality');
  await fill('age', 32);
  await fill('height', 180);
  await fill('weight', 80);
  await fill('fat', 18);
  await fill('bench_press', '');
  await fill('squat', '');
  await select('d2_manual', '4');
  await select('d3_manual', '4');
  await select('d4_manual', '');
  await fill('pullups', 4);
  await select('movement_squat', '4');
  await fill('weekly_sessions', 3);
  await fill('consistent_weeks', 24);
  await fill('sleep_hours', 8);
  await submit.click();
  const beforeEdit = await reportCard.innerText();
  await select('d3_manual', '1');
  const afterEdit = await reportCard.innerText();
  const updatedD3 = await page.locator('#report-bars meter').nth(2).evaluate(meter => meter.value);
  const editedCopy = await readSummary();

  await fill('fat', 61);
  const invalidBlocked = await reportCard.isHidden() && await copyButton.isDisabled()
    && await page.locator('#assessment-invalid').isVisible();
  await fill('fat', 18);
  const validRestored = await reportCard.isVisible() && await copyButton.isEnabled()
    && await page.locator('#assessment-invalid').isHidden()
    && await page.locator('#report-score').textContent() === '3.56 / 6.00';
  await page.locator('#assessment-retry').click();
  page.off('request', onRequest);
  const storageAfter = await storageKeys();
  const selectAudit = await page.locator('#assessment-form select').evaluateAll(selects => {
    const rootStyle = getComputedStyle(document.documentElement);
    const token = parseFloat(rootStyle.getPropertyValue('--control-padding-inline')) * parseFloat(rootStyle.fontSize);
    const px = value => Math.round(value * 100) / 100;
    return selects.map(select => {
      const wrap = select.closest('.select-wrap');
      const style = getComputedStyle(select);
      const arrow = wrap ? getComputedStyle(wrap, '::after') : null;
      const rect = select.getBoundingClientRect();
      const wrapRect = wrap?.getBoundingClientRect();
      const border = parseFloat(style.borderRightWidth);
      const padding = parseFloat(style.paddingRight);
      const arrowInset = arrow ? parseFloat(arrow.insetInlineEnd) : NaN;
      const arrowWidth = arrow ? parseFloat(arrow.width) : NaN;
      return {
        name: select.name,
        hasWrapper: Boolean(wrap),
        appearance: style.appearance,
        arrowDisplay: arrow?.display,
        arrowVisibility: arrow?.visibility,
        arrowMask: Boolean(arrow && arrow.maskImage !== 'none'),
        arrowPointer: arrow?.pointerEvents,
        arrowInset: px(arrowInset),
        arrowWidth: px(arrowWidth),
        borderRight: px(border),
        paddingRight: px(padding),
        token: px(token),
        width: px(rect.width),
        height: px(rect.height),
        wrapSameWidth: wrapRect ? Math.abs(wrapRect.width - rect.width) <= 1 : false,
        arrowGapFromBorderBox: px(arrowInset),
        arrowGapFromBorderLine: px(arrowInset - border),
        textArrowGap: px(border + padding - arrowInset - arrowWidth),
      };
    });
  });
  const selectFailures = selectAudit.filter(item =>
    !item.hasWrapper || item.appearance !== 'none' || item.arrowDisplay === 'none'
    || item.arrowVisibility === 'hidden' || !item.arrowMask || item.arrowPointer !== 'none'
    || Math.abs(item.arrowGapFromBorderBox - item.token) > .5
    || item.textArrowGap < 4 || !item.wrapSameWidth || item.height < 39.5);
  const selectChecks = [];
  selectChecks.push(report('assessment selects share the scoped arrow and project padding net gap',
    selectAudit.length === 10 && selectFailures.length === 0,
    [JSON.stringify({ count: selectAudit.length, failures: selectFailures, sample: selectAudit[0] })]));

  const selectStates = await page.evaluate(() => {
    const sex = document.querySelector('select[name="sex"]');
    const primary = document.querySelector('select[name="primary"]');
    const wrap = sex.closest('.select-wrap');
    sex.disabled = true;
    const disabledArrow = getComputedStyle(wrap, '::after');
    const disabled = {
      opacity: parseFloat(disabledArrow.opacity),
      display: disabledArrow.display,
      selectOpacity: parseFloat(getComputedStyle(sex).opacity),
    };
    sex.disabled = false;

    const original = primary.value;
    const longOption = new Option('这是一个用于验证长选项不会碰到箭头的超长训练轨道名称', '__long__');
    primary.add(longOption);
    primary.value = '__long__';
    const style = getComputedStyle(primary);
    const canvas = document.createElement('canvas').getContext('2d');
    canvas.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const textWidth = canvas.measureText(longOption.text).width;
    const contentWidth = primary.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const arrow = getComputedStyle(primary.closest('.select-wrap'), '::after');
    const rect = primary.getBoundingClientRect();
    const arrowLeft = rect.right - parseFloat(arrow.insetInlineEnd) - parseFloat(arrow.width);
    const contentRight = rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
    const long = {
      textWidth: Math.round(textWidth * 100) / 100,
      contentWidth: Math.round(contentWidth * 100) / 100,
      arrowGap: Math.round((arrowLeft - contentRight) * 100) / 100,
      clipped: textWidth > contentWidth,
    };
    primary.remove(longOption);
    primary.value = original;

    document.documentElement.dir = 'rtl';
    const rtlArrow = getComputedStyle(sex.closest('.select-wrap'), '::after');
    const rtlRect = sex.getBoundingClientRect();
    const rtl = {
      insetInlineEnd: parseFloat(rtlArrow.insetInlineEnd),
      leftGap: Math.round((rtlRect.left + parseFloat(rtlArrow.insetInlineEnd)) * 100) / 100,
    };
    document.documentElement.dir = '';
    return { disabled, long, rtl };
  });
  const keyboardSelect = page.locator('select[name="sex"]');
  await keyboardSelect.focus();
  const keyboardFocus = await keyboardSelect.evaluate(element => {
    const style = getComputedStyle(element);
    return {
      focused: document.activeElement === element,
      focusVisible: element.matches(':focus-visible'),
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth),
    };
  });
  await page.keyboard.press('Tab');
  const keyboardMoved = await page.evaluate(() => document.activeElement !== document.querySelector('select[name="sex"]'));
  const selectBox = await page.locator('select[name="sex"]').boundingBox();
  await page.mouse.click(selectBox.x + selectBox.width - 20, selectBox.y + selectBox.height / 2);
  const arrowClickFocus = await page.evaluate(() => document.activeElement === document.querySelector('select[name="sex"]'));
  selectChecks.push(report('assessment select keeps its arrow visible when disabled',
    selectStates.disabled.display !== 'none' && selectStates.disabled.opacity <= .6,
    [JSON.stringify(selectStates.disabled)]));
  selectChecks.push(report('assessment long option stays clear of the arrow',
    selectStates.long.arrowGap >= 4,
    [JSON.stringify(selectStates.long)]));
  selectChecks.push(report('assessment RTL arrow follows the logical inline-end padding',
    Math.abs(selectStates.rtl.insetInlineEnd - selectAudit[0].token) <= .5,
    [JSON.stringify({ rtl: selectStates.rtl, token: selectAudit[0].token })]));
  selectChecks.push(report('assessment select keeps native keyboard operation and focus ring',
    keyboardMoved && keyboardFocus.focused && keyboardFocus.focusVisible
    && keyboardFocus.outlineStyle !== 'none' && keyboardFocus.outlineWidth >= 2
    && arrowClickFocus,
    [JSON.stringify({ keyboardMoved, keyboardFocus, arrowClickFocus })]));
  return [
    ...selectChecks,
    report('assessment age and track selection', teen && senior && trackLimit && trackUnlocked, [lockedNote]),
    report('assessment track limit note and disabled label',
      lockedNote.split('\n')[0] === '已选满 2 条辅修上限；取消任一已选项后可改选其他轨道'
      && lockedStyle.cursor === 'not-allowed' && lockedStyle.outlineStyle === 'dashed' && Number(lockedStyle.opacity) <= .5
      && unlockedNote.split('\n')[0] === '最多可选择 2 条辅修轨道'
      && unlockedStyle.cursor !== 'not-allowed' && unlockedStyle.outlineStyle === 'none' && unlockedStyle.opacity === '1',
    [lockedNote, unlockedNote, JSON.stringify({ lockedStyle, unlockedStyle })]),
    report('assessment with no dimensions assessed', hasBaselineLabels(baseline) && hasBaselineLabels(baselineCopy.clipboard),
      [baseline, baselineCopy.clipboard]),
    report('assessment deterministic scores and cap', initiallyHidden && measurements.includes('0.480')
      && level === 'L2 基础' && score === '4.36 / 6.00'
      && bars.join() === '5,5.58,2.6,3,2.5,4.98' && blockers.includes('D5 低于 2.8')
      && partial.includes('D5 动作质量与活动度 · 未评估（默认基准）'),
    [`${level} ${score} ${bars} ${blockers}`]),
    report('assessment clipboard and HUD', clipboard.includes('L2 基础 · 综合加权分 4.36 / 6.00')
      && clipboard.includes('D5 动作质量与活动度 · 未评估（默认基准）')
      && feedback === '已复制：评估摘要' && closed, [feedback]),
    report('assessment live report and clipboard after D3 edit', beforeEdit.includes('L4 进阶') && beforeEdit.includes('4.11 / 6.00')
      && afterEdit.includes('L3 中级') && afterEdit.includes('3.56 / 6.00') && updatedD3 === 1
      && editedCopy.clipboard.includes('L3 中级 · 综合加权分 3.56 / 6.00')
      && editedCopy.clipboard.includes('D3 心肺适能 1.00')
      && [afterEdit, editedCopy.clipboard].every(text => !/L4|4\.11/.test(text)), [afterEdit, editedCopy.clipboard]),
    report('assessment blocks stale copy while invalid and restores on correction', invalidBlocked && validRestored,
      ['Invalid input must hide the report and disable copy until corrected']),
    report('assessment recalculation', await reportCard.isHidden()
      && await page.locator('[name="age"]').inputValue() === '32', ['Report or input state incorrect']),
    report('assessment local-only interaction', requests.length === 0
      && JSON.stringify(storageBefore) === JSON.stringify(storageAfter), [
      `Requests: ${requests.join(', ')} · storage: ${JSON.stringify(storageAfter)}`,
    ]),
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
  checks.push(report('navbarMenuEscape', open && menuLinks === (route.path === '/' ? 5 : 7) && closedAndFocused,
    [`open=${open}, visibleLinks=${menuLinks}, closedAndFocused=${closedAndFocused}`]));

  if (route.path === '/') {
    const toggle = page.locator('.theme-toggle');
    const manual = theme === 'dark' ? 'light' : 'dark';
    await toggle.click();
    const actual = await page.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem('amos-theme')]);
    await toggle.click();
    await page.evaluate(() => localStorage.removeItem('amos-theme'));
    checks.push(report('manualTheme', actual.every(value => value === manual), [`Expected ${manual}, got ${actual}`]));
    const groups = await page.locator('[data-grid="apps"]').evaluateAll(grids => grids.map(grid => [
      grid.children.length, getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    ]));
    const columns = page.viewportSize().width >= 992 ? 4 : 2;
    const expected = [[4, columns], [2, columns], [6, columns]];
    checks.push(report('homepage app group columns', JSON.stringify(groups) === JSON.stringify(expected),
      [JSON.stringify(groups)]));
    if (page.viewportSize().width < 768) {
      await page.keyboard.press('Escape');
      const navToggle = page.locator('#nav-toggle');
      const collapsed = await navToggle.evaluate(element =>
        element.getAttribute('aria-expanded') === 'false' && document.activeElement === element);
      checks.push(report('homepage outer navigation Escape', collapsed && await summary.isHidden(),
        ['Navigation did not collapse and restore focus to the mobile toggle']));
    }
  }
  if (route === gymRoute) {
    const logoClass = theme === 'dark' ? '.logo-dark' : '.logo-light';
    const showHeroLogo = page.viewportSize().width >= 1024;
    checks.push(report('AK23 theme logo', await page.locator('.ak23-brand img:visible').count() === Number(showHeroLogo)
      && await page.locator('.ak23-brand ' + logoClass).isVisible() === showHeroLogo, ['Incorrect AK23 logo for viewport or theme']));
    await withClipboard(async () => {
      const count = await page.locator('.entry-card [data-copy]').count();
      checks.push(report('copy button count', count === copyLabels.length, [`Expected two copy buttons, got ${count}`]));
      for (const index of [0, 1, 0]) checks.push(...await checkCopy(page, index));
      await page.keyboard.press('Escape');
      checks.push(report('HUD closes on Escape', await page.locator('.site-hud').isHidden(), ['HUD remained visible']));
    });
    const store = page.locator('.store-card');
    const facts = store.locator('.store-facts');
    const initiallyClosed = await facts.isHidden();
    await store.locator('.accordion-trigger').click();
    const expanded = await facts.isVisible();
    const parking = await facts.textContent();
    await withClipboard(async () => {
      await store.locator('[data-copy]').click();
      await page.waitForFunction(() => document.querySelector('.site-hud span').textContent === '已复制：门店地址');
      checks.push(report('store address clipboard', await page.evaluate(() => navigator.clipboard.readText()) ===
        '浙江省诸暨市暨阳街道滨江北路45-3号', ['Store address copy differs']));
      await page.keyboard.press('Escape');
    });
    await store.locator('.accordion-trigger').click();
    const factNames = await facts.locator('dt').allTextContents();
    checks.push(report('store details default closed and expand', initiallyClosed && expanded
      && parking.includes('路边免费划线停车位') && parking.includes('07:00–22:00')
      && factNames.join() === '门店地址,营业时间,联系客服' && await facts.isHidden(),
    ['Store details did not toggle or lost its structured facts']));
    const mainText = await page.locator('main').innerText();
    checks.push(report('redundant venue paragraph removed', !mainText.includes('自助营业。场馆有更衣空间与储物柜'),
      ['The removed venue paragraph returned']));
    const faq = page.locator('#faq [data-variant="faq"]');
    const questions = faq.locator('.accordion-trigger');
    const panels = faq.locator('.accordion-panel');
    const defaultClosed = await questions.count() === 9 && await panels.count() === 9
      && await panels.evaluateAll(items => items.every(panel => panel.hidden));
    await questions.first().click();
    const openFaq = await panels.first().isVisible() && await questions.first().getAttribute('aria-expanded') === 'true';
    await questions.first().press('Enter');
    const closedFaq = await panels.first().isHidden() && await questions.first().getAttribute('aria-expanded') === 'false';
    await questions.first().press('ArrowUp');
    const focusIs = index => questions.nth(index).evaluate(element => document.activeElement === element);
    const wrapUp = await focusIs(8);
    await page.keyboard.press('ArrowDown');
    const wrapDown = await focusIs(0);
    await page.keyboard.press('ArrowDown');
    const nextQuestion = await focusIs(1);
    await page.keyboard.press('Home');
    const home = await focusIs(0);
    await page.keyboard.press('Space');
    checks.push(report('faqToggle', defaultClosed && openFaq && closedFaq && wrapUp && wrapDown && nextQuestion
      && home && await panels.first().isVisible(), ['FAQ default, click or keyboard behavior differs']));
    checks.push(...await inspectGymMedia(page));
  }
  if (route === assessmentRoute) checks.push(...await inspectAssessment(page));
  if (route === poemRoute) checks.push(...await inspectPoem(page));
  if (route.galleryCount) checks.push(...await inspectShowcase(page, route));
  return checks;
}

async function inspectShowcase(page, route) {
  const geometry = await page.evaluate(() => {
    const stack = document.querySelector('main .page-stack');
    const intro = stack.querySelector('#app-introduction .card-grid');
    const headers = [...stack.querySelectorAll('.section-header')];
    const gap = (before, after) => after.getBoundingClientRect().top - before.getBoundingClientRect().bottom;
    return {
      navLeft: document.querySelector('header .shell').getBoundingClientRect().left,
      mainLeft: stack.getBoundingClientRect().left,
      titleGaps: headers.map(header => gap(header, header.nextElementSibling)),
      sectionGaps: [...stack.querySelectorAll(':scope > .card-section')]
        .map(section => gap(section.previousElementSibling, section)),
      cardGap: parseFloat(getComputedStyle(intro).gap),
      columns: getComputedStyle(intro).gridTemplateColumns.split(' ').length,
      cards: [...intro.children].map(card => ({
        height: card.getBoundingClientRect().height,
        padding: parseFloat(getComputedStyle(card).paddingLeft),
      })),
    };
  });
  const { width } = page.viewportSize();
  const gutter = Math.max(width < 640 ? 12 : 24, (width - 1216) / 2);
  const stackGap = width < 640 ? 28 : 32;
  const columns = width < 768 ? 1 : width < 1024 ? 2 : 3;
  const icon = page.locator(`#header .app-mark img[src$="/${route.icon}"]`);
  const iconCount = await icon.count();
  const iconVisible = await icon.isVisible();
  const card = page.locator(`#${route.brand}-gallery`);
  const grid = card.locator('.gallery-grid');
  const gallery = card.locator('.swipe-gallery');
  const track = gallery.locator('.swipe-track');
  const controls = card.locator('.swipe-card-controls');
  const slides = track.locator('.swipe-slide');
  const images = slides.locator('img');
  const thumbs = card.locator('.carousel-thumbs:visible .carousel-thumb');
  const trackHeight = await track.evaluate(element => element.getBoundingClientRect().height);
  const expectedHeight = Math.min(480, Math.max(360, width * 0.58));
  const carouselCount = await gallery.locator('.swipe-count:visible').textContent();
  const thumbStates = await thumbs.evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-pressed')));
  const slideTabIndices = await slides.evaluateAll(buttons => buttons.map(button => button.tabIndex));
  const defaultGallery = await controls.count() === 1 && await controls.isHidden()
    && await grid.count() === 1 && await grid.isHidden()
    && await gallery.isVisible() && await track.isVisible()
    && await gallery.locator('.swipe-arrow:visible').count() === 2;
  const defaultNavigation = carouselCount === `1 / ${route.galleryCount}`
    && thumbStates.length === route.galleryCount
    && thumbStates.every((state, index) => state === String(index === 0))
    && slideTabIndices.length === route.galleryCount
    && slideTabIndices.every((tabIndex, index) => tabIndex === (index === 0 ? 0 : -1));
  const imageCount = await images.count();
  const decodes = await images.evaluateAll(async items => Promise.all(items.map(async image => {
    await image.decode().catch(() => {});
    return image.naturalWidth > 0 && image.naturalHeight > 0
      && Number(image.getAttribute('width')) > 0 && Number(image.getAttribute('height')) > 0;
  })));

  const lightbox = page.locator('.image-lightbox');
  const count = lightbox.locator('.image-lightbox__count');
  const preview = lightbox.locator('.image-lightbox__image');
  const opener = slides.first();
  const showsSlide = async index => {
    const src = await slides.nth(index).locator('img').getAttribute('src');
    return await count.textContent() === `${index + 1} / ${route.galleryCount}`
      && await preview.evaluate((image, source) => image.src === new URL(source, location.href).href, src);
  };
  await opener.click();
  const opened = await lightbox.isVisible() && await showsSlide(0);
  await lightbox.locator('.image-lightbox__next').click();
  const next = await showsSlide(1);
  await lightbox.locator('.image-lightbox__previous').click();
  const previous = await showsSlide(0);
  await page.keyboard.press('Escape');
  await lightbox.waitFor({ state: 'hidden' });
  const focused = await opener.evaluate(element => element === document.activeElement);

  return [{
    ...report('app showcase layout',
      geometry.navLeft === gutter && geometry.mainLeft === gutter &&
      geometry.titleGaps.length === route.sectionHeaders && geometry.titleGaps.every(gap => gap === 15) &&
      geometry.sectionGaps.length === route.sectionHeaders && geometry.sectionGaps.every(gap => gap === stackGap) &&
      geometry.cardGap === 16 && geometry.columns === columns && geometry.cards.length === 3 &&
      geometry.cards.every(card => card.padding === (width < 640 ? 8 : 16)),
      [JSON.stringify(geometry)]),
    actual: geometry,
  },
  report('app hero icon visibility at the product breakpoint', iconCount === 1 && iconVisible === (width >= 1024),
    [`Icon matches: ${iconCount}, visible: ${iconVisible}, viewport: ${width}px`]),
  report('app screenshot carousel default and decode',
    defaultGallery && defaultNavigation && Math.abs(trackHeight - expectedHeight) < 0.1
      && imageCount === route.galleryCount && decodes.every(Boolean),
    [`Default carousel: ${defaultGallery}, navigation: ${defaultNavigation}, track: ${trackHeight}px (expected ${expectedHeight}px), images: ${imageCount}, decoded with dimensions: ${decodes.filter(Boolean).length}`]),
  report('app screenshot gallery lightbox navigation and focus', opened && next && previous && focused,
    [`Opened: ${opened}, next: ${next}, previous: ${previous}, focus restored: ${focused}`])];
}

async function inspectPoem(page) {
  const actual = await page.evaluate(() => {
    const gap = (first, next) => next.getBoundingClientRect().top - first.getBoundingClientRect().bottom;
    const introCards = [...document.querySelectorAll('#app-introduction .short-card')];
    const featureGroups = ['#app-features', '#app-learning'].map(selector =>
      [...document.querySelectorAll(`${selector} > .card-grid > .media-split`)]);
    const cards = featureGroups.flat();
    const modules = [...document.querySelectorAll('.page-stack > .card-section')];
    const { left: mainLeft, right: mainRight } = document.querySelector('.page-stack').getBoundingClientRect();
    const { left: navLeft, right: navRight } = document.querySelector('.navbar').getBoundingClientRect();
    const store = document.querySelector('#header .action.store');
    const label = store.querySelector('.label');
    const icon = store.querySelector('svg');
    const center = element => {
      const { top, height } = element.getBoundingClientRect();
      return top + height / 2;
    };
    const padding = [document.querySelector('#header'), ...cards].map(element => {
      const { paddingTop, paddingRight, paddingBottom, paddingLeft } = getComputedStyle(element);
      return [paddingTop, paddingRight, paddingBottom, paddingLeft];
    });
    return {
      navLeft, navRight, mainLeft, mainRight,
      aligned: [...modules, ...cards].every(element => {
        const { left, right } = element.getBoundingClientRect();
        return left === mainLeft && right === mainRight;
      }),
      headerGaps: [...document.querySelectorAll('.page-stack > .card-section > .section-header')]
        .map(element => gap(element, element.nextElementSibling)),
      cardGaps: featureGroups.map(group => group.slice(1).map((card, index) => gap(group[index], card))),
      moduleGaps: modules.map(element => gap(element.previousElementSibling, element)),
      padding,
      introTitleGap: gap(document.querySelector('#app-introduction .section-header'), introCards[0]),
      introCardGaps: introCards.slice(1).map((card, index) => gap(introCards[index], card)),
      introCards: introCards.map(card => {
        const { top, height } = card.getBoundingClientRect();
        const { paddingTop, paddingRight, paddingBottom, paddingLeft } = getComputedStyle(card);
        return { top, height, padding: [paddingTop, paddingRight, paddingBottom, paddingLeft] };
      }),
      iconWidth: icon.getBBox().width,
      iconCenterDelta: Math.abs(center(icon) - center(label)),
      images: cards.map(card => {
        const image = card.querySelector('img');
        return [image.naturalWidth, image.naturalHeight];
      }),
    };
  });
  const { width } = page.viewportSize();
  const gutter = Math.max(width < 640 ? 12 : 24, (width - 1216) / 2);
  const stackGap = width < 640 ? 28 : 32;
  const introColumns = width < 768 ? 1 : width < 1024 ? 2 : 3;
  const introPadding = width < 640 ? '8px' : '16px';
  const checks = [{
    ...report('Amos诗词 measured layout and images',
      actual.navLeft === gutter && actual.mainLeft === gutter && actual.aligned &&
      actual.navRight === width - gutter && actual.mainRight === width - gutter &&
      actual.headerGaps.length === 3 && actual.headerGaps.every(gap => gap === 15) &&
      actual.cardGaps[0].length === 3 && actual.cardGaps[1].length === 4 &&
      actual.cardGaps.flat().every(gap => gap === 16) &&
      actual.moduleGaps.length === 3 && actual.moduleGaps.every(gap => gap === stackGap) &&
      (width >= 640 || actual.padding.flat().every(padding => padding === '8px')) &&
      actual.introCards.length === 3 &&
      actual.introCards.filter(card => card.top === actual.introCards[0].top).length === introColumns &&
      actual.introCards.every(card => card.padding.every(padding => padding === introPadding)) &&
      actual.introTitleGap === 15 &&
      (width >= 640 || actual.introCardGaps.every(gap => gap === 16)) &&
      actual.iconWidth > 0 && actual.iconCenterDelta <= 1 &&
      actual.images.length === 9 && actual.images.every(([width, height]) => width > 0 && height > 0),
      [JSON.stringify(actual)]),
    actual,
  }];
  const dialog = page.locator('.image-lightbox');
  const preview = dialog.locator('.image-lightbox__image');
  const results = [];
  for (const trigger of await page.locator(':is(#header, #app-features, #app-learning) .image-lightbox-trigger').all()) {
    await trigger.click();
    const source = await trigger.locator('img').getAttribute('src');
    const opened = await dialog.isVisible() && await preview.evaluate((image, source) =>
      image.src === new URL(source, location.href).href, source);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement.matches('.image-lightbox-trigger'));
    results.push(opened && await trigger.evaluate(element => element === document.activeElement));
  }
  checks.push(report('Amos诗词 lightbox opens and Escape restores focus',
    results.length === 10 && results.every(Boolean), [JSON.stringify(results)]));
  return checks;
}

async function inspectGymMedia(page) {
  const checks = [];
  await page.keyboard.press('End');
  const lastFaq = page.locator('#faq .accordion-trigger').last();
  checks.push(report('FAQ keyboard traversal', await lastFaq.evaluate(element => element === document.activeElement),
    ['End did not focus the last question']));

  const axes = await page.locator('.gym-stack').evaluate(element => {
    const { left, right, width } = element.getBoundingClientRect();
    return width <= 1216 && [...element.children].every(section => {
      const bounds = section.getBoundingClientRect();
      return Math.abs(bounds.left - left) <= 1 && Math.abs(bounds.right - right) <= 1;
    });
  });
  checks.push(report('AK23 shared 76rem axis', axes, ['Top-level module edges diverge']));

  const dialog = page.locator('.image-lightbox');
  const heroPhoto = page.locator('.gym-stack > .hero [data-lightbox-gallery]');
  await heroPhoto.click();
  checks.push(report('hero lightbox opens as single image', await dialog.isVisible()
    && await dialog.locator('[data-step]:visible').count() === 0, ['Hero lightbox state differs']));
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement.matches('.gym-stack > .hero [data-lightbox-gallery]'));
  checks.push(report('lightbox returns focus', await heroPhoto.evaluate(element => element === document.activeElement),
    ['Lightbox did not restore focus']));

  const gallery = page.locator('#gallery');
  const galleryOnly = await page.locator('#store > #gallery').count() === 1
    && await page.locator('#store > .store-card').count() === 1
    && await page.locator('.gallery-grid').count() === 1
    && await page.locator('[data-media-carousel], .gallery-views, .gallery-slides, .media-thumbs').count() === 0;
  checks.push(report('store facts and single photo grid share a module', galleryOnly, ['Extra store or carousel component']));
  const gridGeometry = await gallery.locator('.gallery-grid').evaluate(element => {
    const photos = [...element.querySelectorAll('[data-lightbox-gallery]')];
    const firstWidth = photos[0].getBoundingClientRect().width;
    const uniquePhotos = new Set(photos.map(photo => photo.querySelector('img').getAttribute('src')));
    return photos.length === 9 && uniquePhotos.size === 9 && element.scrollWidth <= element.clientWidth + 1 && photos.every(photo => {
      const { width, height } = photo.getBoundingClientRect();
      return Math.abs(width - height) <= 1 && Math.abs(firstWidth - width) <= 1
        && getComputedStyle(photo.querySelector('img')).objectFit === 'contain';
    });
  });
  checks.push(report('gallery square frames without overflow', gridGeometry, ['Gallery frames differ or overflow']));
  const photo = gallery.locator('[data-lightbox-gallery]').nth(1);
  await photo.click();
  await page.keyboard.press('ArrowRight');
  checks.push(report('gallery lightbox keyboard navigation', await dialog.locator('.image-lightbox__count').textContent() === '3 / 9',
    ['ArrowRight did not select the third photo']));
  await dialog.locator('.image-lightbox__next').click();
  const next = await dialog.locator('.image-lightbox__count').textContent();
  await dialog.locator('.image-lightbox__previous').click();
  const previous = await dialog.locator('.image-lightbox__count').textContent();
  await dialog.locator('.image-lightbox__stage').evaluate(stage => {
    const touch = x => new Touch({ identifier: 1, target: stage, clientX: x, clientY: 100 });
    stage.dispatchEvent(new TouchEvent('touchstart', { touches: [touch(180)] }));
    stage.dispatchEvent(new TouchEvent('touchend', { changedTouches: [touch(60)] }));
  });
  checks.push(report('gallery lightbox buttons and touch swipe', next === '4 / 9' && previous === '3 / 9'
    && await dialog.locator('.image-lightbox__count').textContent() === '4 / 9', ['Gallery button or swipe did not advance']));
  await dialog.locator('.image-lightbox__close').click();
  await page.waitForFunction(() => document.activeElement.matches('#gallery [data-lightbox-gallery]'));
  checks.push(report('gallery lightbox returns focus to its opener',
    await photo.evaluate(element => document.activeElement === element), ['Gallery focus returned to the wrong photo']));

  const obsoleteSections = page.locator('main :is(#about-ak23, #policies, .membership-note, .feature-carousel)');
  checks.push(report('removed three body modules', await obsoleteSections.count() === 0,
    ['Obsolete section, card or anchor remains']));
  const guide = page.locator('.gym-stack > #guide');
  const guideTitles = await guide.locator('.guide-topics h3').allTextContents();
  const expectedGuideTitles = ['开始之前', '训练前准备与评估', '有效训练原理', '训练方案制定', '高质量训练日', '六个基础动作精讲'];
  const guideText = await guide.innerText();
  checks.push(report('standalone guide has the original cover, six topics and member entry copy',
    JSON.stringify(guideTitles) === JSON.stringify(expectedGuideTitles)
      && await guide.locator('img[src$="/trainbook-cover.webp"]').isVisible()
      && guideText.includes('免费解锁阅读完整版'),
    [JSON.stringify(guideTitles)]));
  const guideButtons = await guide.locator('.actions, .action-group, a.button, a.action, a[href="#access"], a[href*="apps.apple.com"]').count();
  checks.push(report('approved guide entry button stays removed',
    guideButtons === 0 && !guideText.includes('查看小程序与 App 入口'),
    [`Guide still renders ${guideButtons} entry control(s)`]));
  const accessCards = page.locator('#access .entry-card');
  const accessText = await accessCards.allInnerTexts();
  checks.push(report('real App and mini program entries stay in the access section',
    await accessCards.count() === 2
      && accessText[0].includes('AK23运动馆') && accessText[1].includes('App Store')
      && await page.locator('#access .entry-card a[href^="https://apps.apple.com/"]').count() === 1
      && await page.locator('#access .entry-card [data-copy]').count() === 2,
    [accessText.join(' | ') || 'Access entry cards missing']));
  await page.locator('main a[href="#gallery"]').click();
  checks.push(report('in-page gallery link resolves within the store module', new URL(page.url()).hash === '#gallery',
    ['Gallery anchor differs']));

  const [assessmentResponse] = await Promise.all([
    page.waitForNavigation(), page.getByRole('link', { name: '开始自测', exact: true }).click(),
  ]);
  checks.push(report('section title action opens the assessment', assessmentResponse?.ok()
    && new URL(page.url()).pathname === '/' + assessmentPath && await page.locator('#assessment-form').isVisible(),
  ['Assessment navigation failed']));
  await page.goBack();

  const ruleLink = page.locator('footer a[href="../amosgym-actiondeal.html"]');
  const [ruleResponse] = await Promise.all([
    page.waitForNavigation(), ruleLink.click(),
  ]);
  checks.push(report('footer rules link opens the policy document',
    ruleResponse?.ok() && /会员行为守则/.test(await page.locator('.prose h1').textContent()),
    ['Footer policy navigation failed']));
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
    if (route.path === '/' && width < 768) {
      const toggle = page.locator('#nav-toggle');
      const nav = page.locator('#home-nav-actions');
      const startsCollapsed = await nav.isHidden() && await toggle.getAttribute('aria-expanded') === 'false';
      await toggle.click();
      checks.push(report('homepage outer navigation opens from its collapsed default',
        startsCollapsed && await nav.isVisible() && await toggle.getAttribute('aria-expanded') === 'true',
        ['Incorrect mobile navigation state']));
    }
    checks.push(...await page.evaluate(inspectPage, specification(route, width, theme)));
    checks.push(await inspectNavBack(page, route));
    if (!route.passthrough) {
      checks.push(...await inspectBrand(page, route, theme));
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

async function verifySwipeGallery(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 900 }, hasTouch: true, reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const { details } = JSON.parse(await readFile(new URL('../src/content/apps.json', import.meta.url), 'utf8'));
    const poem = details.find(app => app.path === 'amospoem.html');
    const slides = poem.sections.slice(0, 8).map(({ title, images }) => ({ ...images[0], alt: title }));
    const gallery = swipeGalleryCard({ id: 'gallery-fixture', prefix: './', title: '应用截图', slides });
    const dialog = imageLightbox('./', slides[0], { gallery: true });
    const poemHtml = await readFile(resolve(dist, 'amospoem.html'), 'utf8');
    const fixture = poemHtml.replace(/<main id="main">[\s\S]*?<\/main>/,
      () => `<main id="main"><div class="shell">${gallery}</div>${dialog}</main>`);
    const url = origin + '/__swipe-gallery-fixture.html';
    await page.route(url, route => route.fulfill({ contentType: contentTypes['.html'], body: fixture }));
    await page.goto(url);
    const card = page.locator('[data-component="SwipeGalleryCard"]');
    const grid = card.locator('.gallery-grid');
    const track = card.locator('.swipe-track');
    const thumbs = card.locator('.carousel-thumb');
    const lightbox = page.locator('.image-lightbox');
    const count = card.locator('.swipe-count');
    const waitForCount = async position => {
      await count.filter({ hasText: new RegExp(`^${position} / 8$`) }).waitFor({ timeout: 5000 });
      assert.equal(await thumbs.nth(position - 1).getAttribute('aria-pressed'), 'true');
    };

    assert.equal(await track.locator('.swipe-slide').count(), 8);
    assert.equal(await card.locator('.swipe-card-controls').isHidden(), true);
    assert.equal(await grid.isHidden(), true);
    assert.equal(await track.isVisible(), true);
    assert.equal(await track.evaluate(element => element.getBoundingClientRect().height), 360);
    await waitForCount(1);
    const opener = track.locator('.swipe-slide').first();
    await opener.click();
    assert.equal(await lightbox.isVisible(), true);
    assert.equal(await lightbox.locator('.image-lightbox__count').textContent(), '1 / 8');
    await lightbox.locator('.image-lightbox__next').click();
    assert.equal(await lightbox.locator('.image-lightbox__count').textContent(), '2 / 8');
    await lightbox.locator('.image-lightbox__previous').click();
    assert.equal(await lightbox.locator('.image-lightbox__count').textContent(), '1 / 8');
    await page.keyboard.press('ArrowRight');
    assert.equal(await lightbox.locator('.image-lightbox__count').textContent(), '2 / 8');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await lightbox.locator('.image-lightbox__count').textContent(), '1 / 8');
    await page.keyboard.press('Escape');
    await lightbox.waitFor({ state: 'hidden' });
    assert.equal(await opener.evaluate(element => element === document.activeElement), true);

    await track.hover();
    await card.locator('.swipe-arrow[data-step="1"]').click();
    await waitForCount(2);
    await card.locator('.swipe-arrow[data-step="-1"]').click();
    await waitForCount(1);
    await thumbs.nth(2).click();
    await waitForCount(3);
    await track.hover();
    await page.mouse.wheel(80, 0);
    await waitForCount(4);

    await track.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await track.boundingBox();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.synthesizeScrollGesture', {
      x: x + width * 0.86, y: y + height / 3,
      xDistance: -Math.round(width * 0.78),
      gestureSourceType: 'touch', preventFling: true,
    });
    await waitForCount(5);
    assert.equal(await lightbox.isHidden(), true);

    // Exercise the retained view switching only after verifying the default carousel.
    await page.addStyleTag({ content: '.swipe-card .swipe-card-controls { display: grid !important; }' });
    assert.equal(await card.locator('.swipe-card-controls').isVisible(), true);
    await card.locator('[data-gallery-view="grid"]').click();
    assert.equal(await grid.locator('.swipe-slide').count(), 8);
    await card.locator('[data-gallery-view="swipe"]').click();
    await waitForCount(5);
    assert.deepEqual(errors, []);
    console.log('Gate 1 component fixture: SwipeGalleryCard default carousel passed arrows, thumbnails, wheel, touch, lightbox and focus with hidden view controls. Fixture-only view switching passed.');
  } finally {
    await context.close();
  }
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
      { label: 'unequal controls', css: '.gym-stack > .hero .action:first-child { height: 49px }', check: 'ControlHeightMismatch' },
      { label: 'horizontal overflow', css: '#main { width: calc(100vw + 8px) }', check: 'documentWidth' },
      { label: 'CTA overlay', css: '.gym-stack > .hero::after { content: ""; position: fixed; inset: 0; z-index: 8 }', check: 'ctaHit' },
      { label: 'button wraps', css: '.gym-stack > .hero .action:first-child { white-space: normal; width: 40px; min-width: 0 }', check: 'singleLineControls' },
      { label: 'partial-width card', css: '.store-card { width: 85% }', check: 'fullRow' },
      { label: 'excessive title gap', css: '#store .section-header { margin-bottom: 47px }', check: 'sectionHeaderGap' },
      { label: 'title touches content', css: '#store .section-header { margin-bottom: 5px }', check: 'sectionHeaderGap' },
      { label: 'desktop card padding', css: 'main .content-card { padding-right: 20px !important }', check: 'responsiveCardPadding' },
    ];
    async function verifyMutations(mutations, spec) {
      for (const mutation of mutations) {
        const style = await page.addStyleTag({ content: mutation.css });
        const checks = await page.evaluate(inspectPage, spec);
        assert(checks.some(check => check.check.startsWith(mutation.check) && check.status === 'failed'), mutation.label);
        await style.evaluate(element => element.remove());
      }
    }
    await verifyMutations(mutations, spec);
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
    const articleRoute = routes.find(route => route.article);
    await page.goto(origin + articleRoute.path, { waitUntil: 'networkidle' });
    const articleSpec = specification(articleRoute, 390, 'light');
    const articleBaseline = await page.evaluate(inspectPage, articleSpec);
    assert.deepEqual(articleBaseline.filter(check => check.status !== 'passed'), [], 'Mobile article mutation control fixture must pass');
    const mobileMutations = [
      { label: 'mobile header gutter', css: 'header .shell { width: calc(100% - 3rem) }', check: 'responsiveHeaderGutter' },
      { label: 'mobile main gutter', css: 'main .article-shell { width: calc(100% - 3rem) }', check: 'responsiveMainGutter' },
      { label: 'mobile shell misalignment', css: 'main .article-shell { margin-left: 16px }', check: 'responsiveShellAlignment' },
      { label: 'mobile reading padding', css: 'main .prose { padding: 16px }', check: 'responsiveCardPadding' },
    ];
    await verifyMutations(mobileMutations, articleSpec);
    const mutationCount = mutations.length + mobileMutations.length + 3;
    console.log(`Gate 1 self-check: ${mutationCount}/${mutationCount} browser mutations detected.`);

    assert.equal((await inspectNavBack(page, articleRoute)).status, 'passed', 'Navbar return control fixture');
    const returnMutations = [
      '.nav-back { order: 1 }',
      '.nav-back { transform: translateY(10px) }',
      '.nav-back { background: transparent }',
      '.nav-back { color: transparent }',
    ];
    for (const css of returnMutations) {
      const style = await page.addStyleTag({ content: css });
      assert.equal((await inspectNavBack(page, articleRoute)).status, 'failed', css);
      await style.evaluate(element => element.remove());
    }
    await page.locator(`${navBackControl} span`).evaluate(label => { label.textContent = '返回运动馆'; });
    assert.equal((await inspectNavBack(page, articleRoute)).status, 'failed', 'Extra return text');
    console.log('Gate 1 navbar return self-check: 5/5 mutations detected.');
    await page.goto(origin + gymRoute.path, { waitUntil: 'networkidle' });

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

async function verifyGymResponsive(browser, origin) {
  const failures = [];
  const check = (condition, message) => { if (!condition) failures.push(message); };
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ colorScheme: theme });
    try {
      await page.goto(origin + gymRoute.path);
      await page.evaluate(() => document.fonts.ready);
      const themeLogo = `logo-${theme}`;
      let normalTextSize;
      for (const [width, percent] of [320, 360, 361, 375, 390, 767, 768, 1023, 1024, 1440]
        .map(width => [width, 100]).concat([[768, 200]])) {
        await page.setViewportSize({ width, height: 900 });
        await page.locator('html').evaluate((root, value) => { root.style.fontSize = value + '%'; }, percent);
        const actual = await page.evaluate(inspectGymResponsive);
        const positions = await page.evaluate(inspectGymPositions);
        const hero = await page.evaluate(inspectHeroAlignment);
        const label = `${width}px ${percent}% ${theme}`;
        check(actual.width === width, `${label} viewport reports ${actual.width}px`);
        check(actual.scrollWidth === width, `${label} document overflow ${actual.scrollWidth}px > ${width}px`);
        check(actual.allTextFits, `${label} guide text leaves its container or is clipped`);
        check(positions.heroOrder, `${label} hero copy and photo are out of order`);
        check(positions.assessmentPosition, `${label} assessment button is off the right end of the section title row`);
        check(positions.entryLogoFree, `${label} entry cards have a logo or reserved space`);
        check(JSON.stringify(actual.visibleHeaderLogos) === JSON.stringify([themeLogo]), `${label} header logo`);
        check(JSON.stringify(actual.visibleHeroLogos) === JSON.stringify(width < 1024 ? [] : [themeLogo]),
          `${label} hero logo`);
        check(hero.order, `${label} hero column order or shared axis is wrong`);
        check(hero.photoUncropped, `${label} hero photo must preserve its intrinsic aspect ratio`);
        check(hero.textIssues.length === 0, `${label} hero text does not wrap inside its container: ${hero.textIssues.join('; ')}`);
        if (hero.narrow) {
          check(hero.topDelta > 0, `${label} narrow hero photo must stay above the copy block`);
        } else {
          check(hero.topAnchorAligned,
            `${label} wide hero ${hero.anchorName} top must align with the photo top edge (delta ${hero.topDelta})`);
          check(hero.copyTallerThanMedia ? hero.copyBottomAligned : hero.bottomAnchorAligned,
            `${label} wide hero last action row must align with the bottom of the longer column (photo delta ${hero.bottomDelta})`);
          check(hero.mediaInsideCard,
            `${label} wide hero photo leaves its ${hero.mediaTrack}px grid column`
            + ` (width ${hero.mediaWidth}, left delta ${hero.mediaLeftDelta}, right delta ${hero.mediaRightDelta})`);
        }
        if (width < 1024) {
          check(!actual.heroBrandDisplayed && actual.heroBrandHeight === 0 && Math.abs(actual.headingOffset) <= 1,
            `${label} hidden logo leaves a reserved row`);
        } else {
          check(actual.heroBrandDisplayed && actual.heroBrandHeight > 0 && actual.headingOffset > actual.heroBrandHeight,
            `${label} visible logo layout`);
        }
        if (width === 768 && percent === 100) normalTextSize = actual.textSize;
        if (width === 768 && percent === 200) check(actual.textSize === normalTextSize * 2, `${label} guide text scale`);
        const { copy, photo, button } = positions;
        console.log(`AK23 responsive: ${label} · guide ${actual.columns} at ${actual.textSize}px · hero logo ${actual.heroBrandHeight}px`
          + ` · photo ${photo.left},${photo.top} / copy ${copy.left},${copy.top} · assessment right ${button.right}`
          + ` · hero ${hero.anchorName}Δ${hero.topDelta} btnΔ${hero.bottomDelta}`
          + ` · media ${hero.mediaWidth}/${hero.mediaTrack} outside=${hero.mediaOutsideCard}`);
      }

      if (theme === 'light') {
        await page.setViewportSize({ width: 390, height: 900 });
        await page.locator('html').evaluate(root => { root.style.fontSize = ''; });
        const mutations = [
          ['heroOrder', '.gym-stack > .hero > .hero-media { order: 0 }'],
          ['assessmentPosition', '#science .section-header--with-status .action-group { transform: translateX(-8px) }'],
          ['entryLogoFree', '.entry-heading { padding-inline-start: 56px }'],
        ];
        for (const [check, css] of mutations) {
          const style = await page.addStyleTag({ content: css });
          assert.equal((await page.evaluate(inspectGymPositions))[check], false, `${check} mutation was missed`);
          await style.evaluate(element => element.remove());
        }
        console.log('AK23 responsive self-check: 3/3 position mutations detected.');
      }
      if (theme === 'light') {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.locator('html').evaluate(root => { root.style.fontSize = ''; });
        const baseline = await page.evaluate(inspectHeroAlignment);
        assert(baseline.topAnchorAligned && baseline.bottomAnchorAligned && baseline.mediaInsideCard,
          'Hero anchor control fixture must pass: ' + JSON.stringify(baseline));
        const heroMutations = [
          ['topAnchorAligned', '.gym-page .gym-stack > .hero .ak23-brand { margin-block-start: 14px }'],
          ['bottomAnchorAligned', '.gym-stack > .hero .hero-copy > .action-group { margin-block-end: 20px }'],
        ];
        for (const [check, css] of heroMutations) {
          const style = await page.addStyleTag({ content: css });
          const mutated = await page.evaluate(inspectHeroAlignment);
          assert.equal(mutated[check], false, `${check} mutation was missed`);
          await style.evaluate(element => element.remove());
        }
        await page.setViewportSize({ width: 1024, height: 900 });
        const columnBaseline = await page.evaluate(inspectHeroAlignment);
        assert(columnBaseline.mediaInsideCard,
          'Hero column control fixture must pass: ' + JSON.stringify(columnBaseline));
        const columnStyle = await page.addStyleTag({ content: '.gym-page .gym-stack > .hero figure { width: calc(100% + 24px); }' });
        const columnMutated = await page.evaluate(inspectHeroAlignment);
        assert.equal(columnMutated.mediaInsideCard, false, 'mediaInsideCard mutation was missed');
        await columnStyle.evaluate(element => element.remove());
        const cropStyle = await page.addStyleTag({ content: '.gym-page .gym-stack > .hero figure img { height: 80px; object-fit: cover; }' });
        assert.equal((await page.evaluate(inspectHeroAlignment)).photoUncropped, false, 'photoUncropped mutation was missed');
        await cropStyle.evaluate(element => element.remove());
        console.log('AK23 hero self-check: 4/4 hero geometry mutations detected.');
      }
    } finally {
      await page.close();
    }
  }
  if (failures.length) {
    console.log(`AK23 responsive: ${failures.length} failed checks`);
    for (const failure of failures) console.log('  ✗ ' + failure);
  }
  return failures;
}

async function verifyNavBackResponsive(browser, origin) {
  const failures = [];
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ colorScheme: theme, viewport: { width: 320, height: 900 } });
    try {
      for (const route of routes.filter(route => route.backHref)) {
        const sample = route === assessmentRoute || route.path === '/amosgym-actiondeal.html';
        await page.setViewportSize({ width: 320, height: 900 });
        await page.goto(origin + route.path);
        await page.evaluate(() => document.fonts.ready);
        const sizes = [];
        for (const width of sample ? [320, 390, 519, 520, 768, 919, 920, 1440] : [320, 390, 768, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          const { status, actual, failures: details } = await inspectNavBack(page, route);
          const label = `${route.path} ${width}px ${theme}`;
          if (status !== 'passed') failures.push(`${label}: ${details.join(', ')}`);
          if (sample && [320, 390, 768, 1440].includes(width) && actual) {
            sizes.push(actual);
            console.log(`Navbar return: ${label} · ${actual.width}×${actual.height}px · font ${actual.fontSize}px · radius ${actual.radius}px`);
          }
        }
        if (sample) {
          const [narrow, phone, tablet, desktop] = sizes;
          if (sizes.length !== 4 || narrow.width > phone.width || phone.width >= tablet.width || tablet.width >= desktop.width
            || narrow.fontSize > phone.fontSize || phone.fontSize >= tablet.fontSize || tablet.fontSize >= desktop.fontSize) {
            failures.push(`${route.path} ${theme}: return link width and font must follow the responsive sizes`);
          }
          const destination = new URL(route.backHref, page.url()).href;
          await page.locator(navBackControl).click();
          if (page.url() !== destination) failures.push(`${route.path} ${theme}: expected click to open ${destination}`);
        }
      }
    } finally {
      await page.close();
    }
  }
  for (const failure of failures) console.log('  ✗ Navbar return: ' + failure);
  return failures;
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
  await verifySwipeGallery(browser, origin);
  const responsiveFailures = [
    ...await verifyGymResponsive(browser, origin),
    ...await verifyNavBackResponsive(browser, origin),
  ];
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
  if (responsiveFailures.length) console.log(`Gate 1 responsive: ${responsiveFailures.length} failed checks`);
  if (failed || notRun || responsiveFailures.length) process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise((ready, reject) => server.close(error => error ? reject(error) : ready()));
}
