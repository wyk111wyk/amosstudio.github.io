import { escapeHtml, image } from '../components/html.mjs';

export function articlePage({ rendered, prefix, cover, title }) {
  return `<div class="shell page-stack article-shell">
    <article class="content-card prose" data-full-row aria-label="${escapeHtml(title)}">
      ${cover ? image(prefix, cover, '', { width: 563, height: 300, eager: true }) : ''}
      ${rendered}
    </article>
  </div>`;
}
