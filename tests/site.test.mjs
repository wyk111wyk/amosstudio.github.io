import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { asset, escapeHtml, siteUrl } from '../src/components/html.mjs';
import { footer } from '../src/components/footer.mjs';
import { assessmentPath, gymArticles, gymPath, hardHtmlPaths, hardPaths, policyArticles, staticHardPaths } from '../scripts/paths.mjs';
import { assess } from '../src/assessment-engine.mjs';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const staticDir = fileURLToPath(new URL('../static', import.meta.url));
const content = JSON.parse(await readFile(new URL('../src/content/apps.json', import.meta.url), 'utf8'));
const html = Object.fromEntries(await Promise.all(hardHtmlPaths.map(async path => [
  path, await readFile(join(dist, path), 'utf8'),
])));

const originalSha256 = {
  '.well-known/apple-app-site-association': '06f42c55842da448d6ee199bab75cfd780edff46ac7b9f1df7276bcdc177b90c',
  'amosconsole/index.html': 'aa7569a9ab36b78006b19cfd6c7847b1a04391f67896b270c05c0a4e1329e9f8',
  'avatar/avatar_f.png': 'e0f51d1e885d08a5c5cef24f8a1d23ab5a39a1dda0f33fafc7aee214e5f5fb57',
  'avatar/avatar_m.png': '0d888eea783518cf73ebfa660c63ed3fc916fb91b7f1a5d64dffb5d4fd057ae9',
  'favicon.png': 'b502fb9127a492ca1720314ca36c048a491a46f1e6ee243a641691f6d9cf096d',
  'css/fonts.css': '72e746f2cc724ce2d6efd6264c6d67e2f986953797c183da73ebbfbf1aa5cbe8',
};

test('all 41 hard paths exist and protected files are unchanged', async () => {
  assert.equal(hardPaths.length, 41);
  for (const path of hardPaths) assert((await stat(join(dist, path))).isFile(), path);
  for (const path of staticHardPaths) {
    const bytes = await readFile(join(dist, path));
    assert.deepEqual(bytes, await readFile(join(staticDir, path)), path);
    if (originalSha256[path]) {
      assert.equal(createHash('sha256').update(bytes).digest('hex'), originalSha256[path], path);
    }
  }
});

function htmlAttributes(source, attribute) {
  return [...source.matchAll(new RegExp(`\\s${attribute}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'gi'))]
    .map(match => (match[1] ?? match[2]).replaceAll('&amp;', '&'));
}

test('only the AK23 articles and assessment place their return link before the navbar logo', () => {
  const articleLinks = Object.fromEntries([
    ...gymArticles.map(({ file }) => [`amosgym/amosgym-${file}.html`, '../' + gymPath]),
    ...policyArticles.map(({ file }) => [`amosgym-${file}.html`, './' + gymPath]),
  ]);
  assert.equal(Object.keys(articleLinks).length, 9);
  for (const path of hardHtmlPaths) {
    const assessment = path === assessmentPath;
    const href = assessment ? './amosgym.html#science' : articleLinks[path];
    const page = html[path];
    const links = [...page.matchAll(/(<a class="button nav-back"[^>]*>)([\s\S]*?)<\/a>/g)];
    assert.equal(links.length, href ? 1 : 0, path);
    if (!href) continue;

    const [, link, contents] = links[0];
    const ariaLabel = assessment ? '返回科学训练指南' : '返回 AK23 运动馆';
    assert.deepEqual(htmlAttributes(link, 'href'), [href], path);
    assert.deepEqual(htmlAttributes(link, 'aria-label'), [ariaLabel], path);
    assert.match(page, /<nav class="shell navbar"[^>]*>\s*<div class="nav-start">\s*<a class="button nav-back"[^>]*>[\s\S]*?<\/a>\s*<a class="brand"/, path);
    assert.match(contents, /^\s*<svg aria-hidden="true"[^>]*>[\s\S]*?<\/svg>\s*<span>返回<\/span>\s*$/, path);
    if (assessment) {
      const intro = page.match(/<section class="content-card assessment-intro"[^>]*>[\s\S]*?<\/section>/)?.[0];
      assert(intro, path);
      assert.doesNotMatch(intro, /class="action-group\b/, path);
    } else {
      assert.match(page, /<div class="shell page-stack article-shell">\s*<article\b/, path);
    }
  }
});

test('every generated public page renders the shared footer and the authorization return page stays independent', async () => {
  const outputs = (await readdir(dist, { recursive: true })).filter(path => path.endsWith('.html'));
  assert.deepEqual(outputs.sort(), [...hardHtmlPaths].sort());
  for (const path of outputs) {
    const footers = html[path].match(/<footer\b[\s\S]*?<\/footer>/g) ?? [];
    if (path === 'amosconsole/index.html') {
      assert.deepEqual(footers, [], path);
      continue;
    }
    const home = path === 'index.html';
    const prefix = path.includes('/') ? '../' : './';
    const quote = content.details.find(app => app.path === path && app.presentation === 'standard')?.quote;
    assert.deepEqual(footers, [footer(prefix, { home, quote })], path);
    const legal = footers[0].match(/<div class="footer-legal">([\s\S]*?)<\/div>/)[1];
    assert.match(legal, new RegExp(`Copyright © 2021-${home ? '2025' : '2026'} Amos系列应用介绍`));
    assert.deepEqual(htmlAttributes(legal, 'href'), [
      'https://beian.miit.gov.cn',
      'https://beian.mps.gov.cn/#/query/webSearch?code=33068102000965',
    ]);
    assert.match(legal, /浙ICP备2023033227号-6[\s\S]*浙公网安备33068102000965/);
  }
});

test('the homepage and console have no brand, and every app page has its own brand', () => {
  const gymPages = hardHtmlPaths.filter(path => path.startsWith('amosgym/') || path.startsWith('amosgym-'));
  assert.equal(gymPages.length, 11);
  for (const path of gymPages) {
    assert.match(html[path], /class="[^"]* amos-v133"/, path);
    assert.match(html[path], /href="[^"]*\/css\/studio-v133\.css\?v=[0-9a-f]{8}"/, path);
    assert.doesNotMatch(html[path], /href="[^"]*\/css\/(?:tokens|content-cards)\.css"/, path);
    assert.match(html[path], /data-component="SiteHudToast"/, path);
  }
  const expected = {
    'index.html': [],
    'amosconsole/index.html': [],
    ...Object.fromEntries(gymPages.map(path => [path, ['gym']])),
    'amostime/amostime.html': ['time'],
    'amospoem.html': ['poem'],
    'amoschat.html': ['chat'],
    'simple-amosvoice.html': ['voice'],
    'amosreview.html': ['review'],
  };
  assert.deepEqual(Object.keys(expected).sort(), [...hardHtmlPaths].sort());
  for (const [path, brands] of Object.entries(expected)) {
    const rootTag = html[path].match(/<html\b[^>]*>/i)?.[0];
    assert(rootTag, path);
    assert.deepEqual(htmlAttributes(rootTag, 'data-brand'), brands, path);
  }
});

async function checkReference(from, reference) {
  const url = new URL(reference, `${siteUrl}/${from}`);
  if (url.origin !== siteUrl) return false;
  const path = decodeURIComponent(url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : ''));
  let file;
  try {
    file = await stat(join(dist, path));
  } catch (error) {
    assert.fail(`${from}: ${reference} resolves to missing ${path} (${error.code})`);
  }
  assert(file.isFile(), `${from}: expected file at ${path}`);
  if (url.hash && path.endsWith('.html')) {
    const target = html[path] ?? await readFile(join(dist, path), 'utf8');
    assert(htmlAttributes(target, 'id').includes(decodeURIComponent(url.hash.slice(1))),
      `${from}: missing anchor ${reference}`);
  }
  return true;
}

test('internal links, scripts, styles, fonts and photos all resolve in dist', async () => {
  let checked = 0;
  for (const [path, body] of Object.entries(html)) {
    const refs = [...htmlAttributes(body, 'href'), ...htmlAttributes(body, 'src')];
    for (const ref of refs) if (await checkReference(path, ref)) checked++;
  }
  for (const path of ['css/fonts.css', 'css/site.css', 'css/home.css']) {
    const stylesheet = await readFile(join(dist, path), 'utf8');
    for (const [, ref] of stylesheet.matchAll(/url\(\s*['"]?([^)'"]+)['"]?\s*\)/gi)) {
      if (await checkReference(path, ref.trim())) checked++;
    }
  }
  assert(checked > 300, `Expected broad reference coverage, checked ${checked}`);
});

test('every local HTML stylesheet and module URL carries the emitted content fingerprint', async () => {
  const tokenBytes = await readFile(join(dist, 'css/studio-v133-tokens.css'));
  const tokenVersion = createHash('sha256').update(tokenBytes).digest('hex').slice(0, 8);
  const studioPath = 'css/studio-v133.css';
  const studioCss = await readFile(join(dist, studioPath), 'utf8');
  assert(studioCss.includes(`@import "./studio-v133-tokens.css?v=${tokenVersion}";`));
  for (const file of (await readdir(join(dist, 'js'))).filter(file => file.endsWith('.mjs'))) {
    const code = await readFile(join(dist, 'js', file), 'utf8');
    for (const [, reference] of code.matchAll(/^import\s+(?:[^'"]+?\s+from\s+)?['"](\.\/[^'"]+)['"]/gm)) {
      const url = new URL(reference, `${siteUrl}/js/${file}`);
      const bytes = await readFile(join(dist, url.pathname));
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 8);
      assert.equal(url.search, `?v=${hash}`, `${file}: ${reference}`);
    }
  }

  for (const [page, body] of Object.entries(html)) {
    const references = [...htmlAttributes(body, 'href'), ...htmlAttributes(body, 'src')];
    const assets = references.map(ref => new URL(ref, `${siteUrl}/${page}`))
      .filter(url => url.origin === siteUrl && /^\/(?:css\/.+\.css|js\/.+\.mjs)$/.test(url.pathname));
    if (page !== 'amosconsole/index.html') {
      for (const required of ['/css/fonts.css', '/css/site.css', '/js/site.mjs']) {
        assert(assets.some(url => url.pathname === required), `${page}: missing ${required}`);
      }
    }
    for (const url of assets) {
      const path = url.pathname.slice(1);
      const hash = createHash('sha256').update(await readFile(join(dist, path)));
      if (path === studioPath) hash.update(tokenBytes);
      assert.equal(url.search, '?v=' + hash.digest('hex').slice(0, 8), `${page}: ${path}`);
    }
  }
});

test('pages are rendered HTML with local dependencies, metadata, shared landmarks and public IDs', async () => {
  for (const [path, body] of Object.entries(html)) {
    assert.doesNotMatch(body, /fonts\.(?:googleapis|gstatic)\.com|(?:jquery|bootstrap|blocsaddons|marked\.min)\.(?:m?js|css)/i, path);
    assert.match(body, /<main\b[^>]*>/, path);
    assert.equal([...body.matchAll(/<h1[\s>]/g)].length, 1, path);
    if (path === 'amosconsole/index.html') continue;
    for (const tag of ['header', 'nav', 'footer', 'section|article']) {
      assert.match(body, new RegExp(`<(?:${tag})[\\s>]`), path);
    }
    assert.match(body, /<meta name="description" content="[^"]+">/, path);
    assert.match(body, /<meta name="color-scheme" content="light dark">/, path);
    assert.match(body, /<meta name="darkreader-lock">/, path);
    assert(body.includes(`Copyright © 2021-${path === 'index.html' ? 2025 : 2026} Amos系列应用介绍`), path);
    assert.match(body, /浙ICP备2023033227号-6/, path);
    assert.match(body, /浙公网安备33068102000965/, path);
  }
  const dependencies = await Promise.all(['css/fonts.css', 'css/site.css', 'js/site.mjs']
    .map(path => readFile(join(dist, path), 'utf8')));
  for (const contents of dependencies) {
    assert.doesNotMatch(contents, /(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com\b/);
  }
  assert.match(html['amospoem.html'], /<title>Amos诗词 · Amos Studio<\/title>/);
  assert.match(html['amoschat.html'], /<title>Amos助理 · Amos Studio<\/title>/);
});

test('sitemap includes every canonical page and robots advertises it', async () => {
  const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const expected = hardHtmlPaths.map(path => {
    if (path === 'index.html') return siteUrl + '/';
    return siteUrl + '/' + path.replace(/\/index\.html$/, '/');
  });
  assert.deepEqual(urls.sort(), expected.sort());
  for (const url of urls) assert(await checkReference('sitemap.xml', url));
  const robots = await readFile(join(dist, 'robots.txt'), 'utf8');
  assert(robots.includes('Sitemap: ' + siteUrl + '/sitemap.xml'));
});

test('only the homepage links to the original online vehicle page and the build emits no replacement page', async () => {
  await assert.rejects(stat(join(dist, 'amoscar')), { code: 'ENOENT' });
  const files = await readdir(dist, { recursive: true });
  for (const path of files.filter(path => path.endsWith('.html') || path === 'sitemap.xml')) {
    const body = await readFile(join(dist, path), 'utf8');
    if (path === 'index.html') {
      const links = htmlAttributes(body, 'href').filter(href => /amoscar/i.test(href));
      assert.deepEqual(links, [
        'https://amosstudio.com.cn/amoscar/amoscar.html',
        'https://amosstudio.com.cn/amoscar/amoscar.html',
        'https://apps.apple.com/us/app/amoscar-for-tesla/id1548183212',
      ]);
    } else assert.doesNotMatch(body, /amoscar|Amos特电车/i, path);
  }
});

test('AK23 has a valid ExerciseGym JSON-LD and nine complete FAQ answers', async () => {
  const path = 'amosgym/amosgym.html';
  const body = html[path];
  const scripts = [...body.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)];
  assert.equal(scripts.length, 1);
  const data = JSON.parse(scripts[0][1]);
  assert.equal(data['@context'], 'https://schema.org');
  assert.equal(data['@type'], 'ExerciseGym');
  assert.equal(data.name, 'AK23自助健身房');
  assert.equal(data.alternateName, 'AK23运动馆');
  assert.equal(data.address.addressRegion + data.address.addressLocality + data.address.streetAddress,
    '浙江省诸暨市暨阳街道滨江北路45-3号');
  assert.deepEqual(data.openingHoursSpecification.dayOfWeek,
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
  assert.equal(data.openingHoursSpecification.opens, '07:00');
  assert.equal(data.openingHoursSpecification.closes, '22:00');
  assert.equal(data.image.length, 9);
  for (const url of data.image) assert(await checkReference(path, url));
  const answers = [...body.matchAll(/id="gym-faq-\d+-panel" data-slot="panel" hidden>/g)];
  assert.equal(answers.length, 9);
  assert.doesNotMatch(body, /{{\w+}}/);
  for (const marker of ['L1', 'L6', 'id6443551105', '路边免费划线停车位',
    '抖音团购', 'trainbook-cover.webp', 'ak23-logo-black.webp', 'ak23-logo-white.webp']) {
    assert(body.includes(marker), marker);
  }
  assert.doesNotMatch(body, /id="pricing"|¥\d|class="copy-status"/);
  assert.match(body, /class="accordion-list store-card" data-component="DetailAccordion" data-variant="key-value" data-full-row/);
  assert.match(body, /data-component="PageHeroBanner"[^>]*data-full-row/);
  assert.equal([...body.matchAll(/data-component="SectionHeader"/g)].length, 6);
  assert.match(body, /data-component="GalleryGrid" data-grid="store-gallery"/);
});

test('homepage app names, order, icons, descriptions and hard links match the pre-rebuild list', () => {
  const original = [
    ['Amos特电车', 'AmosTesla.webp', ['用现代的方式查看车辆信息'], ['https://amosstudio.com.cn/amoscar/amoscar.html', 'https://apps.apple.com/us/app/amoscar-for-tesla/id1548183212']],
    ['AK23运动馆', 'AmosGym.webp', ['自助专业级运动馆'], ['./amosgym/amosgym.html', 'https://apps.apple.com/us/app/ak23%E8%BF%90%E5%8A%A8%E9%A6%86/id6443551105']],
    ['Amos时间志', 'icon_AmosTime.webp', ['时间管理者的全能工具箱', '二代正在制作中'], ['./amostime/amostime.html']],
    ['Amos诗词', 'AmosPoem.webp', ['现代化的诗词阅读体验'], ['./amospoem.html', 'https://apps.apple.com/us/app/amos%E8%AF%97%E6%AD%8C/id6743143437']],
    ['Amos朗读者', 'AmosVoice.webp', ['神经网络驱动的文字转语音', '即将上线'], ['./simple-amosvoice.html']],
    ['Amos助理', 'AmosChat.webp', ['让人工智能从概念到实用', '即将上线'], []],
    ['Amos查海拔', 'AmosElevation.webp', ['查询地图上任意点的海拔'], []],
    ['Amos评论集', 'icon_AmosReviews.webp', ['小组件查看AppStore的用户评论'], ['./amosreview.html']],
    ['Amos记分板', 'AmosScoreboard.webp', ['实时查看NBA赛程和比分'], ['./amostime/amostime.html']],
    ['Amos背单词', 'AmosMemory_light.webp', ['真正的掌握每一个单词'], []],
    ['Amos时间志2', 'AmosTime2.webp', ['最好用的时间管理应用正在进化'], []],
    ['Amos小组件', 'AmosShortcut.webp', ['小组件查看运动相关图表'], []],
  ];
  const home = html['index.html'];
  const cards = [...home.matchAll(/<article class="card app-card"[^>]*>([\s\S]*?)<\/article>/g)].map(([, card]) => [
    card.match(/<h3>([^<]+)<\/h3>/)[1],
    htmlAttributes(card, 'src')[0].split('/').at(-1),
    [...card.matchAll(/<p>([^<]+)<\/p>/g)].map(([, text]) => text),
    htmlAttributes(card, 'href'),
  ]);
  assert.deepEqual(cards, original);
  assert.deepEqual([...home.matchAll(/<h3 id="app-group-\d+">([^<]+)<\/h3>/g)].map(([, title]) => title),
    ['已上线应用', '测试中应用', '实验性应用']);
  assert(home.includes('id="amos-elevation"'));
  assert(home.includes('./img/TestFlight.webp'));
});

test('assessment code loads only on the self-assessment page and promotional pages use the common HUD', () => {
  for (const [path, body] of Object.entries(html)) {
    if (path !== 'amosconsole/index.html') {
      assert.equal([...body.matchAll(/class="site-hud"/g)].length, 1, path);
    }
    const assessed = /src="[^"]*\/js\/assessment\.mjs\?v=[0-9a-f]{8}"/.test(body);
    assert.equal(assessed, path === assessmentPath, path);
    if (!path.endsWith('deal.html')) assert.doesNotMatch(body, /美团|trainbook\.amosstudio\.com\.cn/, path);
  }
  assert.match(html[assessmentPath], /纯浏览器本地计算，不上传或保存任何个人身体数据/);
  assert.match(html[assessmentPath], /《小白健身指南》（封面印制为初版书名《小白训练指南》）/);
  assert.match(html['amosgym/amosgym.html'], /<section id="guide" aria-labelledby="guide-title">[\s\S]*<h2 id="guide-title">小白健身指南<\/h2>[\s\S]*封面印制为初版书名《小白训练指南》/);
  assert.match(html['amostime/amostime.html'], /class="accordion-title">适合什么样的用户？<\/span>/);
});

test('Amos助理 and Amos朗读者 render v1.3.3 introductions, features and screenshot galleries', () => {
  for (const [path, brand, icon, galleryTitle, count] of [
    ['amoschat.html', 'chat', 'AmosChat.webp', 'iPhone 实机界面', 8],
    ['simple-amosvoice.html', 'voice', 'AmosVoice.webp', '朗读与文档截图', 4],
  ]) {
    const page = html[path];
    const { name, hero, about, sections } = content.details.find(app => app.path === path);
    assert(page.includes(`class="amos-v133 amos-${brand}"`), path);
    assert.match(page, /href="\.\/css\/studio-v133\.css\?v=[0-9a-f]{8}"/);
    assert.match(page, /src="\.\/js\/studio-v133-interactions\.mjs\?v=[0-9a-f]{8}"/);
    const heroCard = page.match(/<article\b[^>]*data-component="PageHeroBanner" data-variant="product"[\s\S]*?<\/article>/)?.[0];
    assert(heroCard, path);
    assert(heroCard.includes(`src="${asset('./', icon)}" alt="${name}应用图标" width="360" height="360"`));
    assert(heroCard.includes(`<p class="hero-lead">${escapeHtml(hero.summary)}</p>`));
    assert(heroCard.includes(`src="${asset('./', hero.images[0].file)}" alt="${name}应用画面"`));
    assert.match(heroCard, /href="#app-features" data-primary><span class="label">了解应用<\/span>/);

    const intro = page.match(/<section id="app-introduction"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert(intro, path);
    assert(intro.includes(`data-component="SectionHeader"><h2 id="app-introduction-title">关于${name}</h2>`));
    assert(intro.includes(`data-grid="${brand}-introduction"`));
    const cards = [...intro.matchAll(/<article\b[^>]*data-component="TextInfoCard" data-variant="grid-short"[\s\S]*?<\/article>/g)];
    assert.equal(cards.length, 3);
    assert.equal(about.cards.length, 3);
    for (const [index, { title, text }] of about.cards.entries()) {
      const [card] = cards[index];
      assert(card.includes(`>${escapeHtml(title)}</h3>`), title);
      assert(card.includes(`>${escapeHtml(text)}</p>`), title);
    }
    for (const paragraph of hero.paragraphs.flatMap(text => text.split('\n'))) {
      assert(!page.includes(escapeHtml(paragraph)), `${path}: legacy introduction returned`);
    }

    const sectionTitles = [...page.matchAll(/data-component="SectionHeader"><h2[^>]*>(.*?)<\/h2>/g)]
      .map(([, title]) => title);
    assert.deepEqual(sectionTitles, brand === 'chat'
      ? ['关于Amos助理', '核心功能', '各平台截图']
      : ['关于Amos朗读者', '朗读与文档界面']);
    const subtitle = brand === 'chat' ? sections.at(-1).text[0].text : sections[0].text[0].text;
    assert(page.includes(`<p class="section-header__subtitle">${escapeHtml(subtitle)}</p>`));
    const gallery = page.match(/<article\b[^>]*data-component="SwipeGalleryCard" data-variant="swipe-gallery"[\s\S]*?<\/article>/)?.[0];
    assert(gallery, path);
    assert(gallery.includes(`>${galleryTitle}</h3>`));
    const track = gallery.match(/<div class="swipe-gallery">\s*<div class="swipe-track"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    assert(track, path);
    const slides = [...track.matchAll(/<button\b[^>]*class="swipe-slide"[^>]*>.*?<\/button>/g)];
    assert.equal(slides.length, count);
    assert.deepEqual([...gallery.matchAll(/class="swipe-arrow" type="button" data-step="([^"]+)"/g)]
      .map(([, step]) => step), ['-1', '1']);
    assert(gallery.includes(`<output class="swipe-count" aria-live="polite" aria-atomic="true">1 / ${count}</output>`));
    const thumbs = gallery.match(/<div class="carousel-thumbs"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    assert(thumbs, path);
    assert.deepEqual([...thumbs.matchAll(/class="carousel-thumb"[^>]*aria-pressed="([^"]+)"/g)]
      .map(([, pressed]) => pressed), Array.from({ length: count }, (_, index) => String(index === 0)));
    for (const [index, { file, alt, width, height }] of sections.at(-1).images.entries()) {
      const [slide] = slides[index];
      assert(slide.includes(`data-lightbox-gallery="${brand}-gallery"`));
      assert(slide.includes(`src="${asset('./', file)}" alt="${escapeHtml(alt)}" width="${width}" height="${height}"`));
      assert.deepEqual([width, height], brand === 'chat' ? [285, 531] : [295, 562]);
    }
    assert.match(page, /data-component="ImageLightbox"/);
    assert.match(page, /image-lightbox__previous/);
    assert.match(page, /image-lightbox__next/);
    assert.match(page, /data-component="SiteHudToast"/);
    assert.doesNotMatch(page, /gallery-showcase/);
  }

  const chat = html['amoschat.html'];
  const split = chat.match(/<article\b[^>]*data-component="MediaCarouselCard" data-variant="split"[\s\S]*?<\/article>/)?.[0];
  assert(split);
  assert.match(split, />结构化输入<\/h3>/);
  assert.match(split, /class="image-lightbox-trigger" type="button" aria-haspopup="dialog"/);
  assert.match(split, /src="\.\/img\/AmosChat_1\.webp" alt="结构化输入" width="340" height="549"/);
  assert.match(split, /<p class="card-copy">用独立字段描述任务、受众和材料，让助理更容易理解需求。<\/p>/);
  assert.deepEqual([...split.matchAll(/<li>(.*?)<\/li>/g)].map(([, text]) => text),
    ['按需补充资料和背景', '填写期望的答案格式与字数']);
});

test('Amos诗词 renders three introduction cards and two groups of illustrated v1.3.3 feature cards', () => {
  const path = 'amospoem.html';
  const page = html[path];
  const { hero, about, sections } = content.details.find(app => app.path === path);
  assert.match(page, /class="amos-v133 amos-poem"/);
  assert.match(page, /href="\.\/css\/studio-v133\.css\?v=[0-9a-f]{8}"/);
  assert.match(page, /src="\.\/js\/studio-v133-interactions\.mjs\?v=[0-9a-f]{8}"/);
  const banner = page.match(/<article\b[^>]*data-component="PageHeroBanner"[\s\S]*?<\/article>/)?.[0];
  assert(banner);
  assert.match(banner, /id="product-title">Amos诗词<\/h1>/);
  assert.match(banner, /src="\.\/img\/AmosPoem\.webp" alt="Amos诗词应用图标" width="360" height="360"/);
  assert(banner.includes(`<p class="hero-lead">${escapeHtml(hero.summary)}</p>`));
  assert(banner.includes(`href="${escapeHtml(hero.links[0].href)}"`));
  assert.match(banner, /class="action live store"[^>]*target="_blank" rel="noopener"><svg aria-hidden="true" focusable="false"><use href="#i-store"\/><\/svg><span class="label">App Store 下载/);
  assert.match(banner, /class="action live secondary" href="#app-features"><span class="label">了解应用/);
  assert.match(banner, /src="\.\/img\/AmosPoem-bg\.webp"/);
  assert.equal([...page.matchAll(/<symbol id="i-store"/g)].length, 1);
  assert.match(page, /<linearGradient id="store-gradient"/);

  const introduction = page.match(/<section id="app-introduction"[\s\S]*?<\/section>/)?.[0];
  assert(introduction);
  assert.match(introduction, /data-component="SectionHeader"><h2 id="app-introduction-title">关于Amos诗词<\/h2>/);
  const introGrid = introduction.match(/<div class="card-grid three-column" data-grid="poem-introduction">([\s\S]*)<\/div>\s*<\/section>/)?.[1];
  assert(introGrid);
  const introCards = [...introGrid.matchAll(/<article class="content-card short-card" id="poem-introduction-(\d)" data-component="TextInfoCard" data-variant="grid-short"[\s\S]*?<\/article>/g)];
  assert.equal(introCards.length, 3);
  assert.equal(about.cards.length, 3);
  for (const [index, { title, text }] of about.cards.entries()) {
    const [card, number] = introCards[index];
    assert.equal(number, String(index + 1));
    assert(card.includes(`id="poem-introduction-${number}-title">${escapeHtml(title)}</h3>`), title);
    assert.deepEqual([...card.matchAll(/<p class="card-copy"[^>]*>(.*?)<\/p>/g)].map(([, copy]) => copy), [escapeHtml(text)]);
  }
  assert.doesNotMatch(introduction, /data-variant="full-row-note"/);
  for (const paragraph of hero.paragraphs.flatMap(text => text.split('\n'))) {
    assert(!page.includes(escapeHtml(paragraph)), 'The former long introduction returned');
  }

  const groups = [...page.matchAll(/<section id="(app-features|app-learning)" class="card-section" aria-labelledby="([^"]+)">\s*<header class="section-header" data-component="SectionHeader"><h2 id="\2">([^<]+)<\/h2><\/header>\s*<div class="card-grid">([\s\S]*?)<\/div>\s*<\/section>/g)];
  assert.deepEqual(groups.map(([, id, headingId, title]) => [id, headingId, title]), [
    ['app-features', 'core-features-title', '沉浸阅读与赏析'],
    ['app-learning', 'learning-features-title', '检索、书库与系统学习'],
  ]);
  const groupCards = groups.map(([, , , , grid]) =>
    [...grid.matchAll(/<article\b[^>]*id="poem-feature-(\d+)" data-component="MediaCarouselCard" data-variant="split"[\s\S]*?<\/article>/g)]);
  assert.deepEqual(groupCards.map(cards => cards.map(([, number]) => Number(number))), [
    [1, 2, 3, 4], [5, 6, 7, 8, 9],
  ]);
  assert.equal([...page.matchAll(/data-component="MediaCarouselCard" data-variant="split"/g)].length, 9);
  assert.equal(sections.length, 9);
  const cards = groupCards.flat().map(([card]) => card);
  for (const [index, { title, text, images }] of sections.entries()) {
    const card = cards[index];
    assert(card.includes(`>${escapeHtml(title)}</h3>`), title);
    assert.deepEqual(htmlAttributes(card, 'src'), [asset('./', images[0].file)], title);
    assert.match(card, /class="image-lightbox-trigger" type="button" aria-haspopup="dialog"/);
    assert(card.includes(`<p class="card-copy">${escapeHtml(text[0].text)}</p>`), title);
    assert.deepEqual([...card.matchAll(/<li>(.*?)<\/li>/g)].map(([, item]) => item),
      text.slice(1).map(item => escapeHtml(item.text)), title);
  }
  assert.doesNotMatch(page, /class="[^"]*related-apps|返回顶部/);
  assert.match(page, /data-component="ImageLightbox"/);
  assert.match(page, /data-component="SiteHudToast"/);
  assert.match(page, /<footer\b/);
});

test('every assessment select shares the scoped arrow control and padding token', async () => {
  const assessment = html[assessmentPath];
  const css = await readFile(join(dist, 'css/site.css'), 'utf8');
  assert.equal([...assessment.matchAll(/<fieldset class="card dimension-card" data-component="FormGroup"/g)].length, 6);
  assert.equal([...assessment.matchAll(/<select\b/g)].length, 10);
  assert.equal([...assessment.matchAll(/<span class="select-wrap">\s*<select\b/g)].length, 10);
  assert.equal([...assessment.matchAll(/class="assessment-field select-field[^"]*"/g)].length, 10);
  assert.match(css, /--control-padding-inline: \.65rem;/);
  assert.match(css, /\.select-wrap select \{\s*-webkit-appearance: none;\s*appearance: none;\s*padding-inline-end: calc\(var\(--control-padding-inline\) \+ var\(--select-arrow-size\) \+ var\(--select-arrow-gap\)\);/);
  assert.match(css, /\.select-wrap::after \{[\s\S]*?inset-inline-end: var\(--control-padding-inline\);[\s\S]*?pointer-events: none;/);
  assert.match(css, /@media \(forced-colors: active\) \{[\s\S]*?\.select-wrap::after \{ display: none; \}[\s\S]*?appearance: auto;/);
});

test('assessment fixtures match the trainer engine for age bands, optional metrics, caps and weight reset', () => {
  const adult = assess({ age: 35, sex: 'male', height: 175, weight: 70, waist: 84, primary: 'strength',
    metrics: { bench_press: 90, squat: 110, run_5km_min: 26, d4_manual: 3,
      weekly_sessions: 4, consistent_weeks: 60, sleep_hours: 7 } });
  assert.deepEqual(adult.scores, [5, 5.58, 2.6, 3, 2.5, 4.98]);
  assert.equal(adult.measures.whtr, .48);
  assert.equal(adult.weighted, 4.36);
  assert.equal(adult.level, 2);
  assert.equal(adult.assessedCount, 5);
  assert.equal(adult.dimsMeta.D5.assessed, false);
  assert(adult.blockers.some(text => text.startsWith('D5 低于 2.8')));

  const senior = assess({ age: 67, sex: 'female', height: 160, weight: 55, fat: 26,
    primary: 'endurance', secondary: ['strength'],
    metrics: { grip_kg: 20, chair_stand_5x_sec: 10, cooper_12min_m: 1500,
      single_leg_balance_sec: 27, d5_movement_quality: 3.25, weekly_sessions: 3, consistent_weeks: 40, sleep_hours: 5.5 } });
  assert.deepEqual(senior.scores, [3, 4, 4.56, 4.62, 3.25, 3.46]);
  assert.equal(senior.measures.effectiveWeight, 52.18);
  assert.equal(senior.weighted, 4.1);
  assert.equal(senior.level, 3);

  const teen = assess({ age: 15, sex: 'female', height: 160, weight: 53, waist: 72, primary: 'strength',
    metrics: { d2_manual: 3, continuous_cardio_min: 50, weekly_sessions: 2, consistent_weeks: 9, sleep_hours: 8 } });
  assert.deepEqual(teen.scores, [4.5, 3, 2.8, 2, 2.5, 3.62]);
  assert.equal(teen.weighted, 2.8);

  const reset = assess({ age: 29, sex: 'male', height: 178, weight: 74,
    secondary: ['endurance', 'physique', 'athletic'] });
  assert(reset.plan.reset);
  assert.deepEqual(reset.plan.active, ['vitality']);
  assert.equal(reset.plan.weights[0], .1);
  assert.equal(reset.weighted, 2.03);
  assert.equal(reset.assessedCount, 0);
});

test('assessment marks explicit movement and habit inputs and ignores non-finite metrics', () => {
  const profile = { age: 30, sex: 'male', height: 178, weight: 74 };
  const baseline = assess(profile);
  assert.deepEqual(assess({ ...profile, metrics: {
    bench_press: NaN, cooper_12min_m: Infinity, d5_movement_quality: NaN, sleep_hours: NaN,
  } }), baseline);
  const partial = assess({ ...profile, metrics: { d5_movement_quality: 2.5, weekly_sessions: 0 } });
  assert.equal(partial.assessedCount, 2);
  assert.equal(partial.dimsMeta.D5.assessed, true);
  assert.equal(partial.dimsMeta.D6.assessed, true);
});

test('reissued AK23 policy and article terms appear in server-rendered HTML', () => {
  const member = html['amosgym-memberdeal.html'];
  const behavior = html['amosgym-actiondeal.html'];
  const privacy = html['amosgym-privacydeal.html'];
  assert.match(member, /2026年12月7日/);
  assert.match(behavior, /生效日期：2026年12月7日/);
  assert.match(privacy, /2026年12月7日/);
  assert.doesNotMatch(member, /达人认证|用完次数前无法改为|单个账户/);
  assert.doesNotMatch(behavior, /24小时|按日期返还剩余部分/);
  assert.doesNotMatch(privacy, /IMEI|IMSI|AndroidID|OAID|MAC地址|微博平台|社交达人/);
  for (const path of ['amosgym/amosgym-banner01.html', 'amosgym/amosgym-letter.html']) {
    assert.match(html[path], /每日 07:00–22:00 超长时段无人自助营业/);
    assert.doesNotMatch(html[path], /一定还亮着|随时随地|随时可以运动|随时健身|24\s*小时|通宵营业/, path);
  }
  const management = html['amosgym/amosgym-banner02.html'];
  assert.match(management, /微信小程序与 iOS App 都可以查看门店设施/);
  assert.match(management, /免费解锁《小白健身指南》/);
});

test('AK23 transfer and expiry terms qualify eligibility in the agreement and gym FAQ', () => {
  const member = html['amosgym-memberdeal.html'];
  const gym = html['amosgym/amosgym.html'];
  const transfers = [
    ...[...member.matchAll(/<li>[^<]*通过系统整卡转让[^<]*<\/li>/g)].map(([clause]) => clause),
    gym.match(/<span class="accordion-title">次卡什么时候冻结？可以转让吗？<\/span>[\s\S]*?<p class="card-body answer" data-slot="answer">([^<]+)<\/p>/)?.[1],
  ];
  assert.equal(transfers.length, 3, 'Expected both agreement clauses and the FAQ answer');
  for (const clause of transfers) {
    assert.match(clause, /所购次卡商品明确开放转让功能且次卡未过期、仍有剩余次数/);
    assert.match(clause, /通过系统整卡转让给其他注册会员/);
    assert.match(clause, /受防刷频控限制，已兑换的日期不随卡转让/);
    assert.match(clause, /以购买下单时该卡种公示说明为准/);
    assert.match(clause, /时段卡不支持转让/);
  }
  for (const body of [member, transfers.at(-1)]) {
    assert.match(body, /设有有效期的次卡到期后剩余未用次数清零/);
  }
  assert.match(member, /仅限已设置学生折扣价的在售商品享受学生折扣/);
  assert.doesNotMatch(gym, /灵活会籍说明|仅限已设置学生折扣价的在售商品享受学生折扣/);
});

test('AK23 agreement, behavior rules and FAQ agree on age boundaries for verification', () => {
  const gym = html['amosgym/amosgym.html'];
  const faqAnswer = gym.match(/<span class="accordion-title">第一次到店怎样实名认证、录入人脸和绑定门店？<\/span>[\s\S]*?<p class="card-body answer" data-slot="answer">([^<]+)<\/p>/)?.[1];
  const behavior = html['amosgym-actiondeal.html'];
  for (const body of [html['amosgym-memberdeal.html'], behavior, faqAnswer]) {
    assert.match(body, /16 至 60 周岁（含）持中国大陆居民身份证的会员，可通过线上身份证二要素（姓名、身份证号码）核验/);
    assert.match(body, /超过 60 周岁或持非大陆身份证件/);
    assert.match(body, /未满 16 周岁暂不提供服务/);
    assert.doesNotMatch(body, /16\s*[-–—]\s*60|60\s*周岁以上/);
  }
  assert.match(behavior, /超过 60 周岁会员按《AK23会员协议》办理核验及适用路径/);
});

test('Amos时间志 uses the approved card forms and drops the retired affordances', () => {
  const body = html['amostime/amostime.html'];
  assert.match(body, /<p class="hero-subtitle">[^<]+<\/p>\s*<p class="hero-lead">[^<]+<\/p>\s*<p class="hero-lead">[^<]+<strong>设置主要项目和计划时间，通过执行进行记录，在结束后回溯并改进。<\/strong>[^<]+<\/p>\s*<div class="group action-group"/);
  const heroLead = [...body.matchAll(/<p class="hero-lead">([\s\S]*?)<\/p>/g)].map(([, copy]) => copy.replace(/<[^>]+>/g, ''));
  assert.equal(heroLead.length, 2);
  assert.ok(heroLead.join('').length <= 90);
  assert.ok(heroLead[0].includes('做减法的时间管理哲学'));
  assert.doesNotMatch(body, /id="app-introduction"|data-component="TextInfoCard"|media-copy-toggle|展开全文|收起/);
  const tiles = [...body.matchAll(/<article class="content-card media-tile" id="unique-features-\d" data-component="MediaCarouselCard" data-variant="vertical"[^>]*>[\s\S]*?<img src="[^"]*img\/(check|share|recordnote|sync)\.webp"[^>]*width="132" height="132"/g)];
  assert.deepEqual(tiles.map(([, asset]) => asset), ['check', 'share', 'recordnote', 'sync']);
  const features = [
    ['feature-tools', 'Tools.webp', ['记录时间', '推进目标', '专注执行', '安排生活'], ['时间日志', '白噪声']],
    ['feature-cards', 'Cards.webp', ['功能组合', '首页取用', '统计视图', '定制流程'],
      ['快捷计时', '座右铭', '习惯打卡', '自我激励', '量化目标', '未选中的卡片保持隐藏']],
    ['feature-stats', 'Stats.webp', ['每日明细', '表格统计', '项目用时', '导出存档'],
      ['列表、统计和图表', '从分钟到年度', '导出全部记录和日记']],
    ['feature-records', 'Records.webp', ['执行留痕', '任务详情', '计时纠正', '投入回顾'],
      ['番茄钟', '结束后自动记录用时', '时间日记', '子项和备注', '累计投入', '一键恢复计划时间']],
    ['unique-features-1', 'check.webp', ['快捷录入', '健康导入', '设备与指令', '电影导入', '休息记录'],
      ['一键录入', '手动补录', '修改记录', '运动和正念记录', '快捷计时卡片', 'Apple Watch', 'Siri 快捷指令', '自动读取片长', '自动检测并导入睡眠与小憩数据']],
    ['unique-features-2', 'share.webp', ['记录导出', '日记导出', '跨应用调用', '语音操作'],
      ['时间记录及子项', 'TEXT 或 CSV', '习惯打卡', 'Markdown', 'URL Scheme', 'Siri']],
    ['unique-features-3', 'recordnote.webp', ['富文本排版', '插入图片', '导入记录', '记录心情'],
      ['私人日记', '加粗', '列表', '图片', '将时间记录导入日记', '日历会用不同颜色显示']],
    ['unique-features-4', 'sync.webp', ['自动同步', '手动备份', '定期备份', '导出与恢复'],
      ['iCloud 同步数据与设置', '分别开关', '无需另外注册或登录', '导出备份数据', '导入恢复']],
  ];
  for (const [id, image, labels, terms] of features) {
    const card = body.match(new RegExp(`id="${id}"[\\s\\S]*?</article>`))?.[0];
    assert.ok(card, id);
    assert.ok(card.includes(`img/${image}"`), id);
    const paragraphs = [...card.matchAll(/<p class="card-copy">([^<]+)<\/p>/g)].map(([, copy]) => copy);
    assert.equal(paragraphs.length, 2, id);
    assert.ok(paragraphs[0].length <= 45 && paragraphs[1].length <= 60, id);
    assert.match(card, new RegExp(`<ul class="card-copy">(?:<li><strong>[^<]{4,6}</strong> [^<]+</li>){${labels.length}}</ul>`));
    assert.deepEqual([...card.matchAll(/<li><strong>([^<]+)<\/strong>/g)].map(([, label]) => label), labels);
    for (const term of terms) assert.ok(card.includes(term), `${id} · ${term}`);
  }
  const recordsCard = body.match(/id="feature-records"[\s\S]*?<\/article>/)?.[0];
  const channelsCard = body.match(/id="unique-features-1"[\s\S]*?<\/article>/)?.[0];
  assert.doesNotMatch(recordsCard, /手动补录|一键录入|片长|运动与睡眠|Apple Watch|快捷指令/);
  assert.doesNotMatch(channelsCard, /番茄钟|时间日记|子项|恢复计划时间|累计投入/);
  assert.equal([...channelsCard.matchAll(/运动/g)].length, 1);
  assert.deepEqual([...body.matchAll(/id="unique-features-\d-title">([^<]+)</g)].map(([, title]) => title),
    ['丰富的时间记录方式', '数据可导出&amp;URL Scheme', '富文本日记', '同步和备份']);
  assert.match(body, /data-component="DetailAccordion" data-variant="faq"/);
  assert.equal([...body.matchAll(/class="accordion-trigger[^>]+aria-expanded="false"/g)].length, 3);
  assert.equal([...body.matchAll(/id="time-faq-\d-panel" data-slot="panel" hidden/g)].length, 3);
  for (const component of ['PageHeroBanner', 'SectionHeader', 'ActionButtonGroup', 'SiteHudToast', 'ImageLightbox']) {
    assert.ok(body.includes(`data-component="${component}"`), component);
  }
  assert.doesNotMatch(body, /查看更多|review-more|返回顶部|back-to-top|related-apps|继续探索其他应用/);
  assert.match(body, /<footer class="site-footer"[^>]*>\s*<div class="footer-shell">\s*<figure id="quote" class="footer-quote">[\s\S]*Steve Jobs<\/figcaption>\s*<\/figure>\s*<div class="footer-main">[\s\S]*<div class="footer-legal">/);
});
