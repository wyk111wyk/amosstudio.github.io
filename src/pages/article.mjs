import { actionButtonGroup } from '../components/studio-v133.mjs';
import { escapeHtml, image } from '../components/html.mjs';

export function articlePage({ rendered, prefix, cover, title }) {
  return `<div class="shell page-stack article-shell">
    ${actionButtonGroup([{ href: prefix + 'amosgym/amosgym.html', label: '返回 AK23 运动馆', primary: true }], '返回运动馆')}
    <article class="content-card prose" data-full-row aria-label="${escapeHtml(title)}">
      ${cover ? image(prefix, cover, '', { width: 563, height: 300, eager: true }) : ''}
      ${rendered}
    </article>
  </div>`;
}
