import { escapeHtml } from './html.mjs';

export function pageHeroBanner({ copy, media, caption, variant, title, subtitle, logo, actions }) {
  if (variant === 'product') {
    return `<section id="header" class="card page-hero-banner app-hero product-hero" aria-labelledby="product-title" data-full-row>
    <div class="page-hero-copy">
      ${logo ? `<div class="app-icon">${logo}</div>` : ''}
      <h1 id="product-title">${escapeHtml(title)}</h1>
      ${subtitle ? `<p class="hero-subtitle">${escapeHtml(subtitle)}</p>` : ''}
      ${actions ? `<div class="actions" data-toolbar>${actions}</div>` : ''}
    </div>
    <figure class="hero-media">${media}${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}</figure>
  </section>`;
  }
  return `<section id="hero" class="card page-hero-banner gym-hero" data-full-row>
    <div class="page-hero-copy gym-hero-copy">${copy}</div>
    <figure class="hero-media">
      ${media}
      <figcaption>${escapeHtml(caption)}</figcaption>
    </figure>
  </section>`;
}
