import { escapeHtml, image } from '../components/html.mjs';

export function articlePage({ rendered, prefix, cover, title }) {
  return `<div class="shell page-stack article-shell">
    <div class="actions">
      <a class="button" href="${prefix}amosgym/amosgym.html" data-primary>返回 AK23 运动馆</a>
    </div>
    <article class="card prose" data-full-row aria-label="${escapeHtml(title)}">
      ${cover ? image(prefix, cover, '', { width: 563, height: 300, eager: true }) : ''}
      ${rendered}
    </article>
  </div>`;
}
