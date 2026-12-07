import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { siteUrl } from '../src/components/html.mjs';
import { hardHtmlPaths, hardPaths, staticHardPaths } from '../scripts/paths.mjs';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const staticDir = fileURLToPath(new URL('../static', import.meta.url));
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
  for (const path of ['css/fonts.css', 'css/site.css']) {
    const stylesheet = await readFile(join(dist, path), 'utf8');
    for (const [, ref] of stylesheet.matchAll(/url\(\s*['"]?([^)'"]+)['"]?\s*\)/gi)) {
      if (await checkReference(path, ref.trim())) checked++;
    }
  }
  assert(checked > 300, `Expected broad reference coverage, checked ${checked}`);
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
    assert.match(body, /Copyright © 2021-2026 Amos系列应用介绍/, path);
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
  const answers = [...body.matchAll(/<details class="card">\s*<summary>([^<]+)<\/summary>\s*<p>([^<]+)<\/p>/g)];
  assert.equal(answers.length, 9);
  assert.doesNotMatch(body, /{{\w+}}/);
  for (const marker of ['¥29', '¥249', '¥449', '¥549', '¥749', '¥999', 'L1', 'L6', 'id6443551105', '路边免费划线停车位']) {
    assert(body.includes(marker), marker);
  }
});

test('homepage app names, order, icons, descriptions and hard links match the original list', () => {
  const original = [
    ['Amos特电车', 'AmosTesla.webp', ['用现代的方式查看车辆信息'], ['./amoscar/amoscar.html', 'https://apps.apple.com/us/app/amoscar-for-tesla/id1548183212']],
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
    [...card.matchAll(/<p class="muted">([^<]+)<\/p>/g)].map(([, text]) => text),
    htmlAttributes(card, 'href'),
  ]);
  assert.deepEqual(cards, original);
  assert.deepEqual([...home.matchAll(/<h3 id="app-group-\d+">([^<]+)<\/h3>/g)].map(([, title]) => title),
    ['已上线应用', '测试中应用', '实验性应用']);
  assert(home.includes('./index.html#amos-elevation'));
  assert(home.includes('./img/TestFlight.webp'));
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
  assert.match(management, /微信小程序与 iOS App 均支持完整自助管理/);
  assert.match(management, /免费解锁《小白训练指南》/);
});

test('AK23 transfer and expiry terms qualify eligibility in the agreement and gym FAQ', () => {
  const member = html['amosgym-memberdeal.html'];
  const gym = html['amosgym/amosgym.html'];
  const transfers = [
    ...[...member.matchAll(/<li>[^<]*通过系统整卡转让[^<]*<\/li>/g)].map(([clause]) => clause),
    gym.match(/<summary>次卡什么时候冻结？可以转让吗？<\/summary>\s*<p>([^<]+)<\/p>/)?.[1],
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
  for (const body of [member, gym]) {
    assert.match(body, /仅限已设置学生折扣价的在售商品享受学生折扣/);
  }
});

test('AK23 agreement, behavior rules and FAQ agree on age boundaries for verification', () => {
  const gym = html['amosgym/amosgym.html'];
  const faqAnswer = gym.match(/<summary>第一次到店怎样实名认证、录入人脸和绑定门店？<\/summary>\s*<p>([^<]+)<\/p>/)?.[1];
  const behavior = html['amosgym-actiondeal.html'];
  for (const body of [html['amosgym-memberdeal.html'], behavior, faqAnswer]) {
    assert.match(body, /16 至 60 周岁（含）持中国大陆居民身份证的会员，可通过线上身份证二要素（姓名、身份证号码）核验/);
    assert.match(body, /超过 60 周岁或持非大陆身份证件/);
    assert.match(body, /未满 16 周岁暂不提供服务/);
    assert.doesNotMatch(body, /16\s*[-–—]\s*60|60\s*周岁以上/);
  }
  assert.match(behavior, /超过 60 周岁会员按《AK23会员协议》办理核验及适用路径/);
});
