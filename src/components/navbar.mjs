import { blogUrl, escapeHtml } from './html.mjs';

export function navbar(prefix, path, apps, store) {
  const pages = [
    { path: 'amosgym/amosgym.html', name: store.alternateName },
    ...apps,
    { path: 'index.html#amos-elevation', name: 'Amos查海拔' },
  ];
  return `<header class="site-header">
  <nav class="shell navbar" aria-label="主导航">
    <a class="brand" href="${prefix}index.html" aria-label="Amos Studio 首页">
      <img class="logo-light" src="${prefix}img/Logo-Black.webp" alt="Amos Studio" width="206" height="42">
      <img class="logo-dark" src="${prefix}img/Logo-White.webp" alt="Amos Studio" width="206" height="42">
    </a>
    <div class="nav-actions" data-toolbar>
      <a class="button button-quiet nav-home" href="${prefix}index.html"${path === 'index.html' ? ' aria-current="page"' : ''}>首页</a>
      <details class="nav-menu">
        <summary class="button button-quiet">应用</summary>
        <ul>${pages.map(app => `<li><a href="${prefix}${app.path}"${path === app.path ? ' aria-current="page"' : ''}>${escapeHtml(app.name)}</a></li>`).join('')}</ul>
      </details>
      <a class="button button-quiet" href="${blogUrl}">博客</a>
      <button class="button button-quiet theme-toggle" type="button" aria-label="切换网站主题">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path class="moon" d="M20 14.4A8.5 8.5 0 0 1 9.6 4 8.5 8.5 0 1 0 20 14.4Z"/>
          <path class="sun" d="M12 1.8v2m0 16.4v2M1.8 12h2m16.4 0h2M4.8 4.8l1.4 1.4m11.6 11.6 1.4 1.4m0-14.4-1.4 1.4M6.2 17.8l-1.4 1.4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z"/>
        </svg>
      </button>
    </div>
  </nav>
</header>`;
}
