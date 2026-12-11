import { asset, escapeHtml, image, siteUrl } from '../components/html.mjs';
import { detailAccordion } from '../components/detail-accordion.mjs';
import { faqList } from '../components/faq-list.mjs';
import { mediaCarouselCard } from '../components/media-carousel-card.mjs';
import { pageHeroBanner } from '../components/page-hero-banner.mjs';
import { sectionHeader } from '../components/section-header.mjs';
import { dimensions } from '../assessment-engine.mjs';

const prefix = '../';
const assessmentUrl = './amosgym-assessment.html';
const guideTopics = [
  ['开始之前', '了解学习路径和常见疑问。'],
  ['训练前准备与评估', '通过准备与评估找到训练起点。'],
  ['有效训练原理', '理解力量训练和恢复。'],
  ['训练方案制定', '把训练目标排进每周计划。'],
  ['高质量训练日', '学习如何安排一次训练。'],
  ['六个基础动作精讲', '学习手册中的六个基础动作。'],
];

const dimensionNotes = [
  '以 WHtR 腰高比观察体成分。', '按有效体重比较真实相对力量。',
  '用年龄和性别常模看耐力表现。', '观察平衡、发力与日常功能。',
  '评估动作轨迹、控制和幅度。', '观察锻炼频次、持续时间与睡眠。',
];

const icons = {
  copy: 'M8 8h12v12H8zM16 8V4H4v12h4',
  check: 'm4 12 5 5L20 6',
  chevron: 'm9 6 6 6-6 6',
  previous: 'm15 6-6 6 6 6',
  close: 'm6 6 12 12M18 6 6 18',
  zoom: 'M15.5 15.5 21 21M8 10h6m-3-3v6 M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
};
function icon(name) {
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20"><path d="${icons[name]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function copyButton(text, label, action) {
  return `<button class="button button-copy" type="button" data-copy="${escapeHtml(text)}" data-copy-label="${escapeHtml(label)}">
    <span class="copy-face"><span>${icon('copy')}${action}</span><span aria-hidden="true">${icon('check')}已复制</span></span>
  </button>`;
}

function entryCard({ platform, title, description, actions }) {
  return `<article class="card content-card entry-card">
    <div class="entry-heading"><p class="eyebrow">${platform}</p><h3 class="content-card-title">${title}</h3></div>
    <p class="content-card-body">${description}</p>
    <div class="actions" data-toolbar>${actions}</div>
  </article>`;
}

function photoTrigger(file, caption, group, options) {
  return `<a class="image-lightbox-trigger" href="${asset(prefix, file)}" data-lightbox="${group}" data-caption="${escapeHtml(caption)}" aria-label="放大图片 · ${escapeHtml(caption)}">
    ${image(prefix, file, caption, options)}<span class="image-zoom">${icon('zoom')}</span>
  </a>`;
}

function photoGallery(gallery) {
  return `<div id="gallery" class="card media-gallery" data-full-row>
    <h3>场地实拍</h3>
    <div class="gallery-grid" data-grid="store-gallery">${gallery.map(({ file, caption, zone }) => {
      const title = zone + ' · ' + caption;
      return `<figure>
        ${photoTrigger(file, title, 'gallery')}
        <figcaption>${escapeHtml(title)}</figcaption>
      </figure>`;
    }).join('')}</div>
  </div>`;
}

function trainingGuide(miniProgram) {
  return `<section id="guide">
    ${sectionHeader('小白健身指南', { subtitle: 'AK23 官方训练手册，从零开始，练到能自己安排训练。' })}
    ${mediaCarouselCard({
      variant: 'guide',
      guide: {
        media: `<figure>
        ${image(prefix, 'trainbook-cover.webp', '《小白健身指南》封面', { width: 650, height: 910 })}
        <figcaption>封面印制为初版书名《小白训练指南》</figcaption>
      </figure>`,
        copy: `<div class="guide-content">
        <ul class="grid guide-topics" data-grid="guide-topics">${guideTopics.map(([title, description]) => `<li class="card">
          <h3>${title}</h3><p>${description}</p>
        </li>`).join('')}</ul>
        <p>成为会员后，可在「${miniProgram}」微信小程序或 iOS App 内免费解锁阅读完整版。</p>
      </div>`,
      },
    })}
  </section>`;
}

function lightbox(initialFile) {
  return `<dialog class="image-lightbox" aria-label="图片预览">
    <button class="lightbox-close" type="button" aria-label="关闭图片预览" autofocus>${icon('close')}</button>
    <div class="lightbox-stage"><img src="${asset(prefix, initialFile)}" alt="" draggable="false"></div>
    <div class="lightbox-footer">
      <button type="button" data-step="-1" aria-label="上一张">${icon('previous')}</button>
      <div class="lightbox-status" role="status"><span class="numeric"></span><p></p></div>
      <button type="button" data-step="1" aria-label="下一张">${icon('chevron')}</button>
    </div>
  </dialog>`;
}

export const storeAddress = ({ address }) => address.region + address.city + address.street;
export const storeHours = store => `每日 ${store.opens}–${store.closes}`;

export function gymSchema(store) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ExerciseGym',
    name: store.name,
    alternateName: store.alternateName,
    url: siteUrl + '/amosgym/amosgym.html',
    image: store.gallery.map(({ file }) => siteUrl + '/' + asset('', file)),
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'CN',
      addressRegion: store.address.region,
      addressLocality: store.address.city,
      streetAddress: store.address.street,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: store.opens,
      closes: store.closes,
    },
  };
}

export function gymPage({ store, levels, faq, download }) {
  const name = escapeHtml(store.name);
  const miniProgram = escapeHtml(store.alternateName);
  const address = escapeHtml(storeAddress(store));
  const hours = escapeHtml(storeHours(store));
  const heroImage = store.gallery[0];
  const faqValues = { ...store, address: storeAddress(store) };
  const questions = faq.map(({ question, answer }) => ({
    question,
    answer: answer.replace(/{{(\w+)}}/g, (_, key) => {
      if (typeof faqValues[key] !== 'string') throw new Error(`Unknown FAQ value: ${key}`);
      return faqValues[key];
    }),
  }));

  return `<div class="shell page-stack gym-stack">
    ${pageHeroBanner({
      copy: `
        <div class="ak23-brand">
          <img class="logo-light" src="${asset(prefix, 'ak23-logo-black.webp')}" alt="" width="337" height="124">
          <img class="logo-dark" src="${asset(prefix, 'ak23-logo-white.webp')}" alt="" width="297" height="110">
        </div>
        <h1>${name}</h1>
        <p class="lead">浙江诸暨的无人值守运动空间。</p>
        <p class="hero-subtitle">自主安排训练时间，准备入馆后刷脸通行。</p>
        <p class="hero-meta numeric">浙江诸暨 · ${hours} 无人自助</p>
        <div class="actions" data-toolbar>
          <a class="button button-primary" href="#access" data-primary>了解入馆与体验</a>
          <a class="button" href="${assessmentUrl}">科学训练自测</a>
        </div>
      `,
      media: photoTrigger(heroImage.file, store.name + ' · ' + heroImage.caption, 'hero', { eager: true }),
      caption: 'AK23 · 门店实拍',
    })}
    <section id="access">
      ${sectionHeader('微信小程序与 iOS App', { subtitle: '查看门店详情、最新公告、场馆规则与入馆指引。' })}
      <div class="grid" data-grid="access">
        ${entryCard({
          platform: '微信小程序', title: miniProgram,
          description: `在微信搜索「${miniProgram}」，也可到店扫码打开。通过抖音团购了解门店的访客，也可在小程序查看入馆指引。`,
          actions: copyButton(store.alternateName, '小程序名称「' + store.alternateName + '」', '复制小程序名称'),
        })}
        ${entryCard({
          platform: 'iOS App', title: 'App Store 下载',
          description: `用 iPhone 下载「${miniProgram}」，查看场馆规则、入馆指引和个人训练记录。`,
          actions: `<a class="button button-store" href="${escapeHtml(download)}" data-primary>前往 App Store</a>
            ${copyButton(download, 'App Store 下载链接', '复制下载链接')}`,
        })}
      </div>
    </section>
    <section id="store">
      ${sectionHeader('门店信息')}
      ${detailAccordion({
        className: 'store-card', fullRow: true,
        summary: `<strong>地址、时间与客服</strong><span class="numeric muted">浙江省诸暨市 · ${hours}</span>`,
        content: `
          <dl class="store-facts">
            <div><dt>门店地址</dt><dd>${address}。附近设有路边免费划线停车位，请按现场标识停放。</dd></div>
            <div><dt>营业时间</dt><dd class="numeric">${hours}</dd></div>
            <div><dt>联系客服</dt><dd>${escapeHtml(store.contact)}</dd></div>
          </dl>
          <div class="store-actions" data-toolbar>${copyButton(storeAddress(store), '门店地址', '复制门店地址')}</div>`,
      })}
      ${photoGallery(store.gallery)}
    </section>

    <section>
      ${sectionHeader('到店体验 · 三步认识 AK23')}
      <ol class="grid grid-three steps" data-grid="steps">
        <li class="card"><h3>查看空间与规则</h3><p>浏览<a href="#gallery">场地实拍</a>和场馆守则，了解营业时间及训练设施。</p></li>
        <li class="card"><h3>打开小程序或 App</h3><p>查看最新门店公告、体验详情与首次入馆指引。</p></li>
        <li class="card"><h3>准备入馆，自助训练</h3><p>按指引完成本人实名、人脸录入与门店绑定后，在营业时间内刷脸训练。</p></li>
      </ol>
    </section>

    <section id="science" class="science-stack">
      ${sectionHeader('健身是一门科学', {
        subtitle: '先评估自己站在哪一格，再匹配训练节奏，比盲目照抄计划更安全有效。',
        action: `<a class="button button-primary" href="${assessmentUrl}" data-primary>开始自测</a>`,
      })}
      <article class="card science-card" data-full-row>
        <h3>六个阶段，六个维度</h3>
        <p>从找回运动习惯、练稳动作，到安排训练量和发展专项能力，六级分法让每一步都有清楚的任务。对大多数人，<strong>L5 高阶是终身健康与体能的理想终点</strong>。L6 留给追求卓越的专项训练者。</p>
        <dl class="grid grid-three science-dimensions" data-grid="science-dimensions">
          ${dimensions.map((label, i) => `<div><dt><strong class="numeric">D${i + 1}</strong> ${label}</dt><dd>${dimensionNotes[i]}</dd></div>`).join('')}
        </dl>
        <p class="muted">非形体轨道的体脂评估不会单独卡级。力量结合去脂体重或异速校正，心肺和力量参照年龄与性别标准，让相同的绝对数字有适合自己的解释。</p>
      </article>
      <div class="grid grid-three levels" data-grid="levels">${levels.map(({ level, name, description, task }) => `<article class="card">
        <h3><span class="numeric">${escapeHtml(level)}</span> ${escapeHtml(name)}</h3><p>${escapeHtml(description)}</p>
        <p class="muted">${escapeHtml(task)}</p>
      </article>`).join('')}</div>
    </section>

    ${trainingGuide(miniProgram)}

    <section id="faq">
      ${sectionHeader('常见问题')}
      ${faqList(questions)}
    </section>

  </div>
  ${lightbox(heroImage.file)}`;
}
