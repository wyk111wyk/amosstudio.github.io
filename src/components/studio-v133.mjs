import { asset, escapeHtml, image, textWithBreaks } from './html.mjs';

const svg = body => `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">${body}</svg>`;
const stroke = (path, width = 2) => `<path d="${path}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const chevron = stroke('m6 9 6 6 6-6');

export function actionGroup(markup, label, { toolbarId } = {}) {
  return `<div class="group action-group" data-component="ActionButtonGroup" role="group" aria-label="${escapeHtml(label)}"${toolbarId ? ` id="${escapeHtml(toolbarId)}" data-toolbar` : ''}>
    ${markup}
  </div>`;
}

export function actionLink({ href, label, primary, store, external }, { storeIcon = false } = {}) {
  const icon = store && storeIcon ? '<svg aria-hidden="true" focusable="false"><use href="#i-store"/></svg>' : '';
  return `<a class="action live ${store ? 'store' : primary ? 'primary' : 'secondary'}" href="${escapeHtml(href)}"${primary ? ' data-primary' : ''}${external ? ' target="_blank" rel="noopener"' : ''}>${icon}<span class="label">${escapeHtml(label)}</span></a>`;
}

export function actionButtonGroup(links, label, options) {
  return actionGroup(links.map(link => actionLink(link, { storeIcon: true })).join(''), label, options);
}

export function imageTrigger(prefix, media, label, eager = false, gallery) {
  return `<button class="image-lightbox-trigger" type="button" aria-haspopup="dialog" aria-label="${escapeHtml(label)}"${gallery ? ` data-lightbox-gallery="${escapeHtml(gallery)}"` : ''}>
    ${image(prefix, media.file, media.alt, { ...media, eager })}
    <span class="image-lightbox-trigger__badge" aria-hidden="true">${svg(stroke('M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5'))}</span>
  </button>`;
}

function heroLead({ paragraphs, emphasis }) {
  return paragraphs.flatMap(paragraph => paragraph.split('\n')).map(paragraph => {
    const index = emphasis ? paragraph.indexOf(emphasis) : -1;
    const copy = index < 0 ? escapeHtml(paragraph) : [
      escapeHtml(paragraph.slice(0, index)),
      `<strong>${escapeHtml(emphasis)}</strong>`,
      escapeHtml(paragraph.slice(index + emphasis.length)),
    ].join('');
    return `<p class="hero-lead">${copy}</p>`;
  }).join('\n      ');
}

export function productHero(app, prefix) {
  const { hero, name } = app;
  const links = hero.links.length ? hero.links : [{ href: '#app-features', label: '了解应用' }];
  return `<article class="hero" id="header" data-component="PageHeroBanner" data-variant="product" aria-labelledby="product-title" data-full-row>
    <div class="hero-copy">
      <div class="app-mark">${image(prefix, hero.icon.file, hero.icon.alt, { ...hero.icon, eager: true })}</div>
      <h1 class="hero-title" id="product-title">${escapeHtml(name)}</h1>
      <p class="hero-subtitle">${escapeHtml(hero.tagline)}</p>
      ${heroLead(hero)}
      ${actionButtonGroup(links.map(link => ({ primary: true, ...link })), name)}
    </div>
    <figure class="hero-media product-media">
      ${imageTrigger(prefix, hero.images[0], '放大应用展示', true)}
    </figure>
  </article>`;
}

export function sectionHeading(title, id, { subtitle, action, nested = false } = {}) {
  const heading = nested ? 'h3' : 'h2';
  return `<header class="section-header${action ? ' section-header--with-status' : ''}" data-component="SectionHeader"><${heading} id="${id}">${escapeHtml(title)}</${heading}>${action ?? ''}${subtitle ? `<p class="section-header__subtitle">${textWithBreaks(subtitle)}</p>` : ''}</header>`;
}

export function cardCopy(id, items, subtitle) {
  const paragraphs = items.filter(item => item.type !== 'item');
  const uses = items.filter(item => item.type === 'item');
  const copy = [subtitle, ...paragraphs.map(({ text }) => text)].filter(Boolean);
  if (uses.length) {
    return `${copy.map(text => `<p class="card-copy">${textWithBreaks(text)}</p>`).join('')}
      <ul class="card-copy">${uses.map(({ label, text }) => `<li>${label ? `<strong>${escapeHtml(label)}</strong> ` : ''}${textWithBreaks(text)}</li>`).join('')}</ul>`;
  }
  return `<p class="card-copy" id="${id}-copy">${textWithBreaks(copy[0] ?? '')}</p>` +
    copy.slice(1).map(text => `<p class="card-copy">${textWithBreaks(text)}</p>`).join('');
}

export function mediaCard({
  id, title, copy, media, prefix, variant, icon = false, mediaFirst = variant !== 'split', labelledBy,
}) {
  const split = variant === 'split';
  const carousel = `<div class="carousel${split ? ' split-media' : ''}" role="group" aria-label="${escapeHtml(title)}图片轮播">
    <div class="carousel-stage"${icon ? ' data-media-size="icon"' : ''}>${imageTrigger(prefix, media, '放大图片 · ' + title)}</div>
  </div>`;
  const body = `<div class="${split ? 'split-copy' : 'tile-copy'}">
    ${labelledBy ? '' : `<div class="heading-row"><h3 id="${id}-title">${escapeHtml(title)}</h3></div>`}
    <div class="media-copy">${copy}</div>
  </div>`;
  return `<article class="content-card ${split ? 'media-split' : 'media-tile'}" id="${id}" data-component="MediaCarouselCard" data-variant="${variant}" aria-labelledby="${labelledBy ?? id + '-title'}"${split ? ' data-full-row' : ''}>
    ${mediaFirst ? carousel + body : body + carousel}
  </article>`;
}

export function swipeGalleryCard({ id, title, slides, prefix }) {
  const safeId = escapeHtml(id);
  const trackId = `${safeId}-track`;
  const gridId = `${safeId}-grid`;
  const name = escapeHtml(title);
  const arrow = (step, label, path) => `<button class="swipe-arrow" type="button" data-step="${step}" aria-label="${label}" aria-controls="${trackId}">${svg(stroke(path))}</button>`;

  return `<article class="content-card swipe-card" id="${safeId}" data-component="SwipeGalleryCard" data-variant="swipe-gallery" aria-labelledby="${safeId}-title" data-full-row>
    <header class="swipe-card-header">
      <div class="heading-row"><h3 id="${safeId}-title">${name}</h3></div>
      ${slides.length > 1 ? `<div class="swipe-card-controls">
        <div class="contrast-segment view-segment" data-component="ContrastSegment" role="group" aria-label="展廊视图">
          <button class="action live control" type="button" data-gallery-view="swipe" aria-controls="${trackId}" aria-pressed="true">轮播划动</button>
          <button class="action live control" type="button" data-gallery-view="grid" aria-controls="${gridId}" aria-pressed="false">画廊全览</button>
        </div>
      </div>` : ''}
    </header>
    <div class="swipe-gallery">
      <div class="swipe-track" id="${trackId}" role="group" aria-label="${name}">
        ${slides.map((slide, index) => `<button type="button" class="swipe-slide" aria-label="放大图片 · ${escapeHtml(slide.alt)}" aria-haspopup="dialog" data-lightbox-gallery="${safeId}" tabindex="${index === 0 ? 0 : -1}">${image(prefix, slide.file, slide.alt, slide)}</button>`).join('')}
      </div>
      ${slides.length > 1 ? `${arrow(-1, '向左浏览', 'm15 6-6 6 6 6')}${arrow(1, '向右浏览', 'm9 6 6 6-6 6')}
        <output class="swipe-count" aria-live="polite" aria-atomic="true">1 / ${slides.length}</output>` : ''}
    </div>
    ${slides.length > 1 ? `<div class="carousel-thumbs" role="group" aria-label="图片缩略图">
      ${slides.map((slide, index) => `<button type="button" class="carousel-thumb" aria-label="显示图片 · ${escapeHtml(slide.alt)}" aria-pressed="${index === 0}">${image(prefix, slide.file, '', slide)}</button>`).join('')}
    </div>` : ''}
    <div class="gallery-grid" id="${gridId}" data-component="GalleryGrid" role="group" aria-label="${name}全览" hidden></div>
  </article>`;
}

export function textCard({ id, title, copy, variant }) {
  const fullRow = variant === 'full-row-note';
  return `<article class="content-card ${fullRow ? 'note-card' : 'short-card'}" id="${id}" data-component="TextInfoCard" data-variant="${variant}" aria-labelledby="${id}-title"${fullRow ? ' data-full-row' : ''}>
    <div class="heading-row"><h3 id="${id}-title">${escapeHtml(title)}</h3></div>
    ${fullRow ? `<div class="media-copy">${copy}</div>` : copy}
  </article>`;
}

export function faqAccordion(questions, idPrefix = 'time-faq') {
  return `<div class="accordion-list" data-component="DetailAccordion" data-variant="faq" data-slot="questions">
    ${questions.map(({ question, answer }, index) => {
      const id = `${idPrefix}-${index + 1}`;
      return `<div class="accordion" data-slot="faq-${index + 1}">
        <h3 class="accordion-heading">
          <button class="accordion-trigger card-title" type="button" id="${id}-trigger" data-slot="trigger" aria-expanded="false" aria-controls="${id}-panel">
            <span class="accordion-title">${escapeHtml(question)}</span>${svg(chevron)}
          </button>
        </h3>
        <div class="accordion-panel" id="${id}-panel" data-slot="panel" hidden>
          <p class="card-body answer" data-slot="answer">${textWithBreaks(answer)}</p>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

export function storeAccordion({ title, summary, address, hours, contact, action }) {
  return `<div class="accordion-list store-card" data-component="DetailAccordion" data-variant="key-value" data-full-row>
    <div class="accordion" data-slot="store">
      <h3 class="accordion-heading">
        <button class="accordion-trigger card-title" type="button" id="store-trigger" data-slot="trigger" aria-expanded="false" aria-controls="store-panel" aria-describedby="store-summary">
          <span class="accordion-title">${escapeHtml(title)}</span><span class="meta-label accordion-meta" aria-hidden="true">${escapeHtml(summary)}</span>${svg(chevron)}
        </button>
      </h3>
      <span class="visually-hidden" id="store-summary">${escapeHtml(summary)}</span>
      <div class="accordion-panel" id="store-panel" data-slot="panel" role="region" aria-labelledby="store-trigger" hidden>
        <dl class="store-facts" data-slot="facts">
          <div data-slot="address"><dt>门店地址</dt><dd>${escapeHtml(address)}</dd></div>
          <div data-slot="hours"><dt>营业时间</dt><dd class="numeric">${escapeHtml(hours)}</dd></div>
          <div data-slot="contact"><dt>联系客服</dt><dd>${escapeHtml(contact)}</dd></div>
        </dl>
        <div class="panel-actions" data-slot="actions">${action}</div>
      </div>
    </div>
  </div>`;
}

export function imageLightbox(prefix, defaultImage, { gallery = false } = {}) {
  const arrow = (direction, step, label, path) => `<button class="image-lightbox__button image-lightbox__${direction}" type="button" data-step="${step}" aria-label="${label}" hidden>${svg(stroke(path))}</button>`;
  return `<dialog class="image-lightbox" data-component="ImageLightbox" aria-label="图片预览" data-single>
    <button class="image-lightbox__button image-lightbox__close" type="button" aria-label="关闭图片预览">${svg(stroke('m6 6 12 12M18 6 6 18'))}</button>
    <div class="image-lightbox__stage"><img class="image-lightbox__image" src="${asset(prefix, defaultImage.file)}" alt="" draggable="false"></div>
    <div class="image-lightbox__footer">${gallery ? '\n      ' + arrow('previous', -1, '上一张', 'm15 6-6 6 6 6') : ''}
      <div class="image-lightbox__status" role="status" aria-live="polite" aria-atomic="true">${gallery ? '<span class="image-lightbox__count"></span>' : ''}<p class="image-lightbox__caption"></p></div>${gallery ? '\n      ' + arrow('next', 1, '下一张', 'm9 6 6 6-6 6') : ''}
    </div>
  </dialog>`;
}

export function siteHudToast({ store = false } = {}) {
  return `<div class="site-hud" data-component="SiteHudToast" role="status" aria-live="polite" aria-atomic="true" hidden>
    <div class="hud-pill" data-kind="info">
      ${svg('<use href="#time-hud-info"/>')}
      <span class="hud-message"></span>
    </div>
  </div>
  <svg class="icon-library" aria-hidden="true" focusable="false"><defs>
    <symbol id="time-hud-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>${stroke('M12 11v5m0-8h.01')}</symbol>
    <symbol id="time-hud-success" viewBox="0 0 24 24">${stroke('m5 12 4.5 4.5L19 7', 2.4)}</symbol>
    <symbol id="time-hud-warn" viewBox="0 0 24 24">${stroke('M10.4 4.7a1.85 1.85 0 0 1 3.2 0l7.5 13.1a1.85 1.85 0 0 1-1.6 2.7h-15a1.85 1.85 0 0 1-1.6-2.7zM12 9.5v3.6m0 3.5h.01')}</symbol>
${store ? `    <linearGradient id="store-gradient" x2="0" y2="1"><stop stop-color="#18bffb"/><stop offset="1" stop-color="#2072f3"/></linearGradient>
<symbol id="i-store" viewBox="0 0 800 800">
    <path fill="url(#store-gradient)" d="M638.4,0H161.6C72.3,0,0,72.3,0,161.6v476.9C0,727.7,72.3,800,161.6,800h476.9c89.2,0,161.6-72.3,161.6-161.6V161.6C800,72.3,727.7,0,638.4,0z"/>
    <path fill="#fff" d="M396.6,183.8l16.2-28c10-17.5,32.3-23.4,49.8-13.4s23.4,32.3,13.4,49.8L319.9,462.4h112.9c36.6,0,57.1,43,41.2,72.8H143c-20.2,0-36.4-16.2-36.4-36.4c0-20.2,16.2-36.4,36.4-36.4h92.8l118.8-205.9l-37.1-64.4c-10-17.5-4.1-39.6,13.4-49.8c17.5-10,39.6-4.1,49.8,13.4L396.6,183.8z M256.2,572.7l-35,60.7c-10,17.5-32.3,23.4-49.8,13.4S148,614.5,158,597l26-45C213.4,542.9,237.3,549.9,256.2,572.7z M557.6,462.6h94.7c20.2,0,36.4,16.2,36.4,36.4c0,20.2-16.2,36.4-36.4,36.4h-52.6l35.5,61.6c10,17.5,4.1,39.6-13.4,49.8c-17.5,10-39.6,4.1-49.8-13.4c-59.8-103.7-104.7-181.3-134.5-233c-30.5-52.6-8.7-105.4,12.8-123.3C474.2,318.1,509.9,380,557.6,462.6z"/>
  </symbol>
` : ''}  </defs></svg>`;
}
