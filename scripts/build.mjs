import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { baseLayout, canonicalFor } from '../src/layouts/base.mjs';
import { escapeHtml, siteUrl } from '../src/components/html.mjs';
import { amosChatPage, amosVoicePage } from '../src/pages/amos-app-showcase.mjs';
import { amosTimePage } from '../src/pages/amos-time.mjs';
import { amosReviewPage } from '../src/pages/amos-review.mjs';
import { amosPoemPage } from '../src/pages/amos-poem.mjs';
import { siteHudToast } from '../src/components/studio-v133.mjs';
import { assessmentPage } from '../src/pages/assessment.mjs';
import { articlePage } from '../src/pages/article.mjs';
import { gymPage, gymSchema, storeAddress, storeHours } from '../src/pages/gym.mjs';
import { homePage, homeNavigation } from '../src/pages/home.mjs';
import { assessmentPath, gymArticles, gymPath, hardPaths, policyArticles, staticHardPaths } from './paths.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const staticDir = join(root, 'static');
const contentDir = join(root, 'src', 'content');
const readJson = async name => JSON.parse(await readFile(join(contentDir, name + '.json'), 'utf8'));
const [apps, store, levels, faq] = await Promise.all(
  ['apps', 'store', 'levels', 'faq'].map(readJson),
);
const gymApp = apps.groups.flatMap(group => group.apps).find(app => app.path === gymPath);
assert(gymApp?.download, 'AK23 App Store link is required');

await rm(dist, { recursive: true, force: true });
await cp(staticDir, dist, { recursive: true, filter: source => !source.endsWith('/.DS_Store') });
await cp(join(root, 'src/styles/site.css'), join(dist, 'css/site.css'));
await mkdir(join(dist, 'js'), { recursive: true });
await Promise.all([
  cp(join(root, 'src/components/studio-v133-tokens.css'), join(dist, 'css/studio-v133-tokens.css')),
  cp(join(root, 'src/components/studio-v133.css'), join(dist, 'css/studio-v133.css')),
  cp(join(root, 'src/pages/home.css'), join(dist, 'css/home.css')),
]);

const shortHash = (...files) => {
  const hash = createHash('sha256');
  for (const bytes of files) hash.update(bytes);
  return hash.digest('hex').slice(0, 8);
};
const tokens = await readFile(join(dist, 'css/studio-v133-tokens.css'));
const studioPath = 'css/studio-v133.css';
const tokenImport = './studio-v133-tokens.css';
const studioSource = await readFile(join(dist, studioPath), 'utf8');
const studioCss = studioSource.replace(`"${tokenImport}"`, `"${tokenImport}?v=${shortHash(tokens)}"`);
assert.notEqual(studioSource, studioCss, 'Missing studio token import');
await writeFile(join(dist, studioPath), studioCss);

const assetPaths = ['css/fonts.css', 'css/site.css', studioPath, 'css/home.css'];
const assetVersions = Object.fromEntries(await Promise.all(assetPaths.map(async path => {
  const bytes = await readFile(join(dist, path));
  return [path, path === studioPath ? shortHash(bytes, tokens) : shortHash(bytes)];
})));

// Keep the entry URL and imports of shared modules identical so browsers evaluate them once.
const modules = [
  'site.mjs', 'assessment-engine.mjs',
  'components/studio-v133-interactions.mjs', 'components/media-carousel-interactions.mjs',
  'components/detail-accordion-interactions.mjs', 'assessment.mjs', 'gym.mjs', 'pages/home-interactions.mjs',
];
for (const modulePath of modules) {
  const file = modulePath.split('/').at(-1);
  const path = `js/${file}`;
  const source = await readFile(join(root, 'src', modulePath), 'utf8');
  const code = source.replace(/^(import\s+(?:[^'"]+?\s+from\s+)?)(['"])\.\/([\w-]+\.mjs)\2/gm,
    (_, statement, quote, dependency) => {
      const version = assetVersions[`js/${dependency}`];
      assert(version, `Version ${dependency} before ${file}`);
      return `${statement}${quote}./${dependency}?v=${version}${quote}`;
    });
  await writeFile(join(dist, path), code);
  assetVersions[path] = shortHash(code);
}

const sitemapPaths = new Set(['amosconsole/index.html']);
async function emitPage(options) {
  const output = join(dist, options.path);
  assert(!sitemapPaths.has(options.path), `Duplicate page: ${options.path}`);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, baseLayout({ ...options, apps: apps.details, store, assetVersions }));
  sitemapPaths.add(options.path);
}

await emitPage({
  path: 'index.html',
  title: 'Amos系列应用介绍',
  description: '有关Amos系列应用的理念和介绍',
  body: homePage(),
  className: 'studio-home amos-v133',
  navigation: homeNavigation,
  stylesheet: ['studio-v133.css', 'home.css'],
  scripts: ['studio-v133-interactions.mjs', 'home-interactions.mjs'],
  hud: siteHudToast(),
});
await emitPage({
  path: gymPath,
  brand: 'gym',
  title: store.name + '（' + store.alternateName + '）',
  description: `${store.name}位于${storeAddress(store)}，${storeHours(store)}自助营业。了解门店设施、抖音团购访客入馆指引及 L1–L6 科学训练自测。`,
  body: gymPage({ store, levels, faq, download: gymApp.download }),
  structuredData: gymSchema(store),
  className: 'gym-page amos-v133',
  stylesheet: 'studio-v133.css',
  hud: siteHudToast(),
  script: 'gym.mjs',
});
await emitPage({
  path: assessmentPath,
  backLink: { href: './amosgym.html#science', label: '返回', ariaLabel: '返回科学训练指南' },
  brand: 'gym',
  title: 'L1–L6 科学训练自测',
  description: 'AK23 六维训练评估，按年龄、性别与训练目标计算 L1–L6 分级。身体数据全程在浏览器内处理。',
  body: assessmentPage(),
  className: 'assessment-page amos-v133',
  stylesheet: 'studio-v133.css',
  hud: siteHudToast(),
  script: 'assessment.mjs',
});

const appPages = {
  'amostime/amostime.html': { renderer: amosTimePage, className: 'amos-time' },
  'amosreview.html': { renderer: amosReviewPage, className: 'amos-time amos-review' },
  'amospoem.html': { renderer: amosPoemPage, className: 'amos-v133 amos-poem' },
  'amoschat.html': { renderer: amosChatPage, className: 'amos-v133 amos-chat' },
  'simple-amosvoice.html': { renderer: amosVoicePage, className: 'amos-v133 amos-voice' },
};
for (const app of apps.details) {
  const prefix = app.path.includes('/') ? '../' : './';
  assert(Object.hasOwn(appPages, app.path), `Missing app page renderer: ${app.path}`);
  const { renderer, className } = appPages[app.path];
  await emitPage({
    path: app.path,
    brand: app.brand,
    title: app.name,
    description: app.description,
    body: renderer(app, prefix),
    className,
    stylesheet: 'studio-v133.css',
    script: 'studio-v133-interactions.mjs',
    hud: siteHudToast({ store: app.hero.links.some(link => link.store) }),
    footerQuote: app.presentation === 'standard' ? app.quote : undefined,
  });
}

for (const { file, cover, description } of [...gymArticles, ...policyArticles]) {
  const policy = file.endsWith('deal');
  const path = `${policy ? '' : 'amosgym/'}amosgym-${file}.html`;
  const markdown = await readFile(join(contentDir, file + '.md'), 'utf8');
  const title = markdown.match(/^# (.+)$/m)?.[1];
  assert(title, `Missing H1 in ${file}.md`);
  await emitPage({
    path,
    backLink: {
      href: (policy ? './' : '../') + gymPath,
      label: '返回',
      ariaLabel: '返回 AK23 运动馆',
    },
    brand: 'gym',
    className: 'article-page amos-v133',
    stylesheet: 'studio-v133.css',
    hud: siteHudToast(),
    title,
    description,
    body: articlePage({
      rendered: marked.parse(markdown),
      prefix: policy ? './' : '../',
      cover,
      title,
    }),
  });
}

const urls = [...sitemapPaths].sort((a, b) => canonicalFor(a).localeCompare(canonicalFor(b), 'en'));
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(path => `  <url><loc>${escapeHtml(canonicalFor(path))}</loc></url>`).join('\n')}
</urlset>
`);
await writeFile(join(dist, 'robots.txt'), `User-agent: *
Allow: /
Sitemap: ${siteUrl}/sitemap.xml
`);

for (const path of hardPaths) {
  assert((await stat(join(dist, path))).isFile(), `Missing hard path: ${path}`);
}
for (const path of staticHardPaths) {
  const [output, source] = await Promise.all([readFile(join(dist, path)), readFile(join(staticDir, path))]);
  assert(output.equals(source), `Passthrough content changed: ${path}`);
}
console.log(`Built ${sitemapPaths.size} pages. Verified ${hardPaths.length} required paths and ${staticHardPaths.length} byte-identical passthrough files.`);
