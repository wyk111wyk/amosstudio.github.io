import { escapeHtml, image } from './html.mjs';

function splitCard({ tag, attributes, copy, media, mediaFirst }) {
  return `<${tag} ${attributes}>
      ${mediaFirst ? media : copy}
      ${mediaFirst ? copy : media}
    </${tag}>`;
}

export function mediaTileCard({ id, title, body, media }) {
  return `<article class="content-card media-tile" data-component="MediaCarouselCard" data-variant="vertical" aria-labelledby="${id}-title">
      ${media}
      <div class="tile-copy">
        <div class="heading-row"><h3 id="${id}-title" class="content-card-title">${escapeHtml(title)}</h3></div>
        <div class="media-copy content-card-body">${body}</div>
      </div>
    </article>`;
}

export function mediaCarouselCard({
  variant = 'split', id, title, subtitle, summary, body, images, prefix, actions, mediaPlacement, guide,
}) {
  // The published guide has its own caption and topic-grid slots.
  if (variant === 'guide') {
    return splitCard({ tag: 'div', attributes: 'class="card guide-card" data-full-row', ...guide, mediaFirst: true });
  }
  const media = `<div class="media-carousel" data-media-placement="${mediaPlacement === 'start' ? 'start' : 'end'}">
        <div class="media-carousel-stage">
          ${images.map(({ file, alt, width, height }, index) => `<div class="media-carousel-slide"${index ? ' hidden' : ''}>${image(prefix, file, alt, { width, height })}</div>`).join('')}
          ${images.length > 1 ? `<button class="media-carousel-arrow" type="button" data-slide-step="-1" aria-label="上一张">‹</button>
          <button class="media-carousel-arrow" type="button" data-slide-step="1" aria-label="下一张">›</button>
          <span class="media-carousel-count numeric" role="status">1 / ${images.length}</span>` : ''}
        </div>
        ${images.length > 1 ? `<div class="media-carousel-thumbs">${images.map(({ file, alt }, index) => `<button type="button" data-slide-index="${index}" aria-pressed="${index === 0}" aria-label="${escapeHtml(alt || `第 ${index + 1} 张`)}">${image(prefix, file, '')}</button>`).join('')}</div>` : ''}
      </div>`;
  const copy = `<div class="media-card-copy">
        <h3 id="${id}-title" class="content-card-title">${escapeHtml(title)}</h3>
        ${subtitle ? `<p class="media-card-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        <div class="media-card-disclosure">
          ${summary ? `<p class="media-card-summary" hidden>${summary}</p>` : ''}
          <div class="content-card-body" id="${id}-copy">${body}</div>
          ${summary ? `<button type="button" class="media-card-toggle" aria-controls="${id}-copy" aria-expanded="false" hidden>展开全文</button>` : ''}
        </div>
        ${actions ? `<div class="actions media-card-actions" data-toolbar>${actions}</div>` : ''}
      </div>`;
  return splitCard({
    tag: 'article',
    attributes: `class="card content-card media-carousel-card" id="${id}" data-component="MediaCarouselCard" data-variant="split" aria-labelledby="${id}-title" data-full-row`,
    copy,
    media,
  });
}

