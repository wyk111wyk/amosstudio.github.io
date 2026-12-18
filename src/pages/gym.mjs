import { asset, escapeHtml, siteUrl } from '../components/html.mjs';
import {
  actionButtonGroup, actionGroup, actionLink, faqAccordion, imageLightbox, imageTrigger, sectionHeading, storeAccordion, textCard,
} from '../components/studio-v133.mjs';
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
};
function icon(name) {
  return `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20"><path d="${icons[name]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function copyButton(text, label, action) {
  return `<button class="action live copy button-copy" type="button" data-copy="${escapeHtml(text)}" data-copy-label="${escapeHtml(label)}">
    <span class="copy-face"><span class="idle-face">${icon('copy')}<span class="label">${action}</span></span><span class="copied-face" aria-hidden="true">${icon('check')}<span class="label">已复制</span></span></span>
  </button>`;
}

function entryCard({ id, platform, title, description, actions }) {
  return `<article class="content-card short-card entry-card" data-component="TextInfoCard" data-variant="grid-short" aria-labelledby="${id}">
    <div class="entry-heading"><p class="section-header__eyebrow">${platform}</p><div class="heading-row"><h3 id="${id}">${title}</h3></div></div>
    <p class="card-copy">${description}</p>
    ${actionGroup(actions, platform)}
  </article>`;
}

function photoGallery(gallery) {
  return `<div id="gallery" class="content-card media-gallery" data-full-row>
    <div class="heading-row"><h3 id="gallery-title">场地实拍</h3></div>
    <div class="gallery-grid" data-component="GalleryGrid" data-grid="store-gallery" role="group" aria-labelledby="gallery-title">${gallery.map(({ file, caption, zone }) => {
      const title = zone + ' · ' + caption;
      return `<figure class="swipe-slide">
        ${imageTrigger(prefix, { file, alt: title }, '放大图片 · ' + title, false, 'gallery')}
        <figcaption>${escapeHtml(title)}</figcaption>
      </figure>`;
    }).join('')}</div>
  </div>`;
}

function trainingGuide(miniProgram) {
  return `<section id="guide" aria-labelledby="guide-title">
    ${sectionHeading('小白健身指南', 'guide-title', { subtitle: 'AK23 官方训练手册，从零开始，练到能自己安排训练。' })}
    <article class="content-card media-split guide-card" data-component="MediaCarouselCard" data-variant="split" aria-labelledby="guide-title" data-full-row>
      <div class="carousel split-media" role="group" aria-label="小白健身指南封面">
        <figure>
          <div class="carousel-stage">${imageTrigger(prefix, { file: 'trainbook-cover.webp', alt: '《小白健身指南》封面', width: 650, height: 910 }, '放大指南封面')}</div>
          <figcaption>封面印制为初版书名《小白训练指南》</figcaption>
        </figure>
      </div>
      <div class="split-copy guide-content">
        <ul class="card-grid three-column guide-topics" data-grid="guide-topics">${guideTopics.map(([title, description], index) => `<li>${textCard({
          id: 'guide-topic-' + (index + 1), title, copy: `<p class="card-copy">${description}</p>`, variant: 'grid-short',
        })}</li>`).join('')}</ul>
        <p class="card-copy">成为会员后，可在「${miniProgram}」微信小程序或 iOS App 内免费解锁阅读完整版。</p>
      </div>
    </article>
  </section>`;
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
    <article class="hero" id="header" data-component="PageHeroBanner" data-variant="brand" aria-labelledby="brand-title" data-full-row>
      <div class="hero-copy">
        <div class="brand-lockup-row ak23-brand">
          <img class="logo-light" src="${asset(prefix, 'ak23-logo-black.webp')}" alt="" width="337" height="124">
          <img class="logo-dark" src="${asset(prefix, 'ak23-logo-white.webp')}" alt="" width="297" height="110">
        </div>
        <h1 class="hero-title" id="brand-title">${name}</h1>
        <p class="hero-lead">浙江诸暨的无人值守运动空间。</p>
        <p class="hero-subtitle">自主安排训练时间，准备入馆后刷脸通行。</p>
        <p class="hero-meta numeric">浙江诸暨 · ${hours} 无人自助</p>
        ${actionButtonGroup([
          { href: '#access', label: '了解入馆与体验', primary: true },
          { href: assessmentUrl, label: '科学训练自测' },
        ], '训练与入馆')}
      </div>
      <figure class="hero-media photo">
        ${imageTrigger(prefix, { file: heroImage.file, alt: store.name + ' · ' + heroImage.caption }, '放大门店实拍', true, 'hero')}
        <figcaption>AK23 · 门店实拍</figcaption>
      </figure>
    </article>
    <section id="access">
      ${sectionHeading('微信小程序与 iOS App', 'access-title', { subtitle: '查看门店详情、最新公告、场馆规则与入馆指引。' })}
      <div class="card-grid two-column" data-grid="access">
        ${entryCard({
          id: 'mini-program-title', platform: '微信小程序', title: miniProgram,
          description: `在微信搜索「${miniProgram}」，也可到店扫码打开。通过抖音团购了解门店的访客，也可在小程序查看入馆指引。`,
          actions: copyButton(store.alternateName, '小程序名称「' + store.alternateName + '」', '复制小程序名称'),
        })}
        ${entryCard({
          id: 'ios-title', platform: 'iOS App', title: 'App Store 下载',
          description: `用 iPhone 下载「${miniProgram}」，查看场馆规则、入馆指引和个人训练记录。`,
          actions: `${actionLink({ href: download, label: '前往 App Store', primary: true, store: true })}
            ${copyButton(download, 'App Store 下载链接', '复制下载链接')}`,
        })}
      </div>
    </section>
    <section id="store">
      ${sectionHeading('门店信息', 'store-title')}
      ${storeAccordion({
        title: '地址、时间与客服', summary: '浙江省诸暨市 · ' + storeHours(store),
        address: storeAddress(store) + '。附近设有路边免费划线停车位，请按现场标识停放。',
        hours: storeHours(store), contact: store.contact,
        action: actionGroup(copyButton(storeAddress(store), '门店地址', '复制门店地址'), '门店操作'),
      })}
      ${photoGallery(store.gallery)}
    </section>

    <section>
      ${sectionHeading('到店体验 · 三步认识 AK23', 'steps-title')}
      <ol class="card-grid three-column steps" data-grid="steps">
        <li>${textCard({ id: 'step-1', title: '查看空间与规则', copy: '<p class="card-copy">浏览<a href="#gallery">场地实拍</a>和场馆守则，了解营业时间及训练设施。</p>', variant: 'grid-short' })}</li>
        <li>${textCard({ id: 'step-2', title: '打开小程序或 App', copy: '<p class="card-copy">查看最新门店公告、体验详情与首次入馆指引。</p>', variant: 'grid-short' })}</li>
        <li>${textCard({ id: 'step-3', title: '准备入馆，自助训练', copy: '<p class="card-copy">按指引完成本人实名、人脸录入与门店绑定后，在营业时间内刷脸训练。</p>', variant: 'grid-short' })}</li>
      </ol>
    </section>

    <section id="science" class="science-stack">
      ${sectionHeading('健身是一门科学', 'science-title', {
        subtitle: '先评估自己站在哪一格，再匹配训练节奏，比盲目照抄计划更安全有效。',
        action: actionGroup(actionLink({ href: assessmentUrl, label: '开始自测', primary: true }), '科学训练自测'),
      })}
      <article class="content-card note-card science-card" data-component="TextInfoCard" data-variant="full-row-note" aria-labelledby="science-card-title" data-full-row>
        <div class="heading-row"><h3 id="science-card-title">六个阶段，六个维度</h3></div>
        <p class="card-copy">从找回运动习惯、练稳动作，到安排训练量和发展专项能力，六级分法让每一步都有清楚的任务。对大多数人，<strong>L5 高阶是终身健康与体能的理想终点</strong>。L6 留给追求卓越的专项训练者。</p>
        <dl class="card-grid three-column science-dimensions" data-grid="science-dimensions">
          ${dimensions.map((label, i) => `<div><dt><strong class="numeric">D${i + 1}</strong> ${label}</dt><dd>${dimensionNotes[i]}</dd></div>`).join('')}
        </dl>
        <p class="card-copy">非形体轨道的体脂评估不会单独卡级。力量结合去脂体重或异速校正，心肺和力量参照年龄与性别标准，让相同的绝对数字有适合自己的解释。</p>
      </article>
      <ul class="card-grid three-column levels" data-grid="levels">${levels.map(({ level, name, description, task }) => `<li class="content-card metric-card" data-component="TextInfoCard" data-variant="structured-metric">
        <div>
          <div class="heading-row"><h4><span class="metric-key type-metric">${escapeHtml(level)}</span> ${escapeHtml(name)}</h4></div>
          <p class="card-copy">${escapeHtml(description)}</p><p class="card-copy">${escapeHtml(task)}</p>
        </div>
      </li>`).join('')}</ul>
    </section>

    ${trainingGuide(miniProgram)}

    <section id="faq">
      ${sectionHeading('常见问题', 'faq-title')}
      ${faqAccordion(questions, 'gym-faq')}
    </section>

  </div>
  ${imageLightbox(prefix, heroImage, { gallery: true })}`;
}
