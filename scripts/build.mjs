import assert from 'node:assert/strict';
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import { baseLayout, canonicalFor } from '../src/layouts/base.mjs';
import { escapeHtml, siteUrl } from '../src/components/html.mjs';
import { appPage } from '../src/pages/app.mjs';
import { articlePage } from '../src/pages/article.mjs';
import { gymPage, gymSchema, storeAddress, storeHours } from '../src/pages/gym.mjs';
import { homePage } from '../src/pages/home.mjs';
import { gymArticles, gymPath, hardPaths, policyArticles, staticHardPaths } from './paths.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const staticDir = join(root, 'static');
const contentDir = join(root, 'src', 'content');
const readJson = async name => JSON.parse(await readFile(join(contentDir, name + '.json'), 'utf8'));
const [apps, store, pricing, levels, faq] = await Promise.all(
  ['apps', 'store', 'pricing', 'levels', 'faq'].map(readJson),
);
const gymApp = apps.groups.flatMap(group => group.apps).find(app => app.path === gymPath);
assert(gymApp?.download, 'AK23 App Store link is required');

await rm(dist, { recursive: true, force: true });
await cp(staticDir, dist, { recursive: true, filter: source => !source.endsWith('/.DS_Store') });
await cp(join(root, 'src/styles/site.css'), join(dist, 'css/site.css'));
await mkdir(join(dist, 'js'), { recursive: true });
await cp(join(root, 'src/site.mjs'), join(dist, 'js/site.mjs'));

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
  title: 'Amos系列应用介绍 · Amos Studio',
  description: 'Amos Studio 的应用与作品，包括 Amos特电车、AK23运动馆、Amos时间志、Amos诗词和 Amos助理。',
  body: homePage(apps.groups),
});
await emitPage({
  path: gymPath,
  title: store.name + '（' + store.alternateName + '）',
  description: `${store.name}位于${storeAddress(store)}，${storeHours(store)}自助营业。查看参考价目、美团与抖音团购核销和首次入场方式。`,
  body: gymPage({ store, pricing, levels, faq, download: gymApp.download }),
  structuredData: gymSchema(store),
  className: 'gym-page',
});

for (const app of apps.details) {
  const prefix = app.path.includes('/') ? '../' : './';
  await emitPage({
    path: app.path,
    title: app.name,
    description: app.description,
    body: appPage(app, prefix),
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
    title,
    description,
    body: articlePage({
      rendered: marked.parse(markdown),
      prefix: policy ? './' : '../',
      cover,
      title,
      policy,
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
