import assert from 'node:assert/strict';
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { baseLayout, canonicalFor } from '../src/layouts/base.mjs';
import { escapeHtml, siteUrl } from '../src/components/html.mjs';
import { appPage } from '../src/pages/app.mjs';
import { amosTimePage } from '../src/pages/amos-time.mjs';
import { amosReviewPage } from '../src/pages/amos-review.mjs';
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
await Promise.all(['site.mjs', 'assessment.mjs', 'assessment-engine.mjs', 'gym.mjs']
  .map(file => cp(join(root, 'src', file), join(dist, 'js', file))));
await Promise.all([
  cp(join(root, 'src/components/studio-v133-tokens.css'), join(dist, 'css/studio-v133-tokens.css')),
  cp(join(root, 'src/components/studio-v133.css'), join(dist, 'css/studio-v133.css')),
  cp(join(root, 'src/components/studio-v133-interactions.mjs'), join(dist, 'js/studio-v133-interactions.mjs')),
  cp(join(root, 'src/styles/tokens.css'), join(dist, 'css/tokens.css')),
  cp(join(root, 'src/pages/home.css'), join(dist, 'css/home.css')),
  cp(join(root, 'src/pages/app.css'), join(dist, 'css/app.css')),
  cp(join(root, 'src/pages/amos-review.css'), join(dist, 'css/amos-review.css')),
  cp(join(root, 'src/components/content-cards.css'), join(dist, 'css/content-cards.css')),
  cp(join(root, 'src/components/media-carousel-interactions.mjs'), join(dist, 'js/media-carousel-interactions.mjs')),
  cp(join(root, 'src/components/detail-accordion-interactions.mjs'), join(dist, 'js/detail-accordion-interactions.mjs')),
  cp(join(root, 'src/pages/detail-interactions.mjs'), join(dist, 'js/detail-interactions.mjs')),
  cp(join(root, 'src/pages/home-interactions.mjs'), join(dist, 'js/home-interactions.mjs')),
]);

const sitemapPaths = new Set(['amosconsole/index.html']);
async function emitPage(options) {
  const output = join(dist, options.path);
  assert(!sitemapPaths.has(options.path), `Duplicate page: ${options.path}`);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, baseLayout({ ...options, apps: apps.details, store }));
  sitemapPaths.add(options.path);
}

await emitPage({
  path: 'index.html',
  title: 'Amos系列应用介绍',
  description: '有关Amos系列应用的理念和介绍',
  body: homePage(),
  className: 'studio-home',
  navigation: homeNavigation,
  stylesheet: 'home.css',
  script: 'home-interactions.mjs',
});
await emitPage({
  path: gymPath,
  brand: 'gym',
  title: store.name + '（' + store.alternateName + '）',
  description: `${store.name}位于${storeAddress(store)}，${storeHours(store)}自助营业。了解门店设施、抖音团购访客入馆指引及 L1–L6 科学训练自测。`,
  body: gymPage({ store, levels, faq, download: gymApp.download }),
  structuredData: gymSchema(store),
  className: 'gym-page',
  componentTokens: true,
  stylesheet: 'content-cards.css',
  script: 'gym.mjs',
});
await emitPage({
  path: assessmentPath,
  brand: 'gym',
  title: 'L1–L6 科学训练自测',
  description: 'AK23 六维训练评估，按年龄、性别与训练目标计算 L1–L6 分级。身体数据全程在浏览器内处理。',
  body: assessmentPage(),
  componentTokens: true,
  script: 'assessment.mjs',
});

for (const app of apps.details) {
  const prefix = app.path.includes('/') ? '../' : './';
  const isTime = app.path === 'amostime/amostime.html';
  const isReview = app.path === 'amosreview.html';
  const related = apps.details.filter(other => other.path !== app.path);
  await emitPage({
    path: app.path,
    brand: app.brand,
    title: app.name,
    description: app.description,
    body: isTime ? amosTimePage(app, prefix) : isReview ? amosReviewPage(app, prefix, related) : appPage(app, prefix, related),
    // The approved v1.3.3 stylesheet still uses the original Time page scope.
    className: isTime ? 'amos-time' : isReview ? 'amos-time amos-review' : undefined,
    stylesheet: isTime ? 'studio-v133.css' : isReview ? 'amos-review.css' : app.hero.variant === 'product' ? 'app.css' : undefined,
    script: isTime || isReview ? 'studio-v133-interactions.mjs' : app.presentation === 'standard' ? 'detail-interactions.mjs' : undefined,
    hud: isTime || isReview ? siteHudToast() : undefined,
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
    brand: 'gym',
    componentTokens: file !== 'privacydeal',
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
