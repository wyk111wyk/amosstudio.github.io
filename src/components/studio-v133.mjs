import { asset, escapeHtml, image, textWithBreaks } from './html.mjs';

const svg = body => `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">${body}</svg>`;
const stroke = (path, width = 2) => `<path d="${path}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const chevron = stroke('m6 9 6 6 6-6');

export function actionGroup(markup, label, { toolbarId } = {}) {
  return `<div class="group action-group" data-component="ActionButtonGroup" role="group" aria-label="${escapeHtml(label)}"${toolbarId ? ` id="${escapeHtml(toolbarId)}" data-toolbar` : ''}>
    ${markup}
  </div>`;
}

export function actionLink({ href, label, primary, store }) {
  return `<a class="action live ${store ? 'store' : primary ? 'primary' : 'secondary'}" href="${escapeHtml(href)}"${primary ? ' data-primary' : ''}><span class="label">${escapeHtml(label)}</span></a>`;
}

export function actionButtonGroup(links, label, options) {
  return actionGroup(links.map(actionLink).join(''), label, options);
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
      ${actionButtonGroup(links.map(link => ({ ...link, primary: true })), name)}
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
  if (items.some(item => item.label)) {
    const paragraphs = items.filter(item => item.type === 'paragraph');
    const uses = items.filter(item => item.type === 'item');
    return `${paragraphs.map(({ text }) => `<p class="card-copy">${textWithBreaks(text)}</p>`).join('')}
      <ul class="card-copy">${uses.map(({ label, text }) => `<li><strong>${escapeHtml(label)}</strong> ${textWithBreaks(text)}</li>`).join('')}</ul>`;
  }
  const copy = [subtitle, ...items.map(({ text }) => text)].filter(Boolean).join('\n');
  return `<p class="card-copy" id="${id}-copy">${textWithBreaks(copy)}</p>`;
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

export function siteHudToast() {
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
  </defs></svg>`;
}
