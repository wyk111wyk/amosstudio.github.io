import { blogUrl, escapeHtml } from './html.mjs';

export function navbar(prefix, path, apps, store, navigation, backLink) {
  const pages = navigation?.items ?? [
    { path: 'amosgym/amosgym.html', name: store.alternateName },
    ...apps,
    { path: 'index.html#amos-elevation', name: 'Amos查海拔' },
  ];
  const label = navigation ? 'Amos系列应用介绍' : 'Amos Studio';
  const brand = `<a class="brand" href="${prefix}index.html" aria-label="Amos Studio 首页">
      <img class="logo-light" src="${prefix}img/Logo-Black.webp" alt="${label}" width="206" height="42">
      <img class="logo-dark" src="${prefix}img/Logo-White.webp" alt="${label}" width="206" height="42">${navigation ? `<span>${label}</span>` : ''}
    </a>`;
  return `<header class="site-header"${navigation ? ' id="navigation"' : ''}>
  <nav class="shell navbar" aria-label="主导航">
    ${backLink ? `<div class="nav-start">
      <a class="button nav-back" href="${escapeHtml(backLink.href)}" aria-label="${escapeHtml(backLink.label)}" data-primary>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>
        <span class="nav-back-full">${escapeHtml(backLink.label)}</span>
        <span class="nav-back-mid">${escapeHtml(backLink.midLabel)}</span>
        <span class="nav-back-short">${escapeHtml(backLink.shortLabel)}</span>
      </a>
      ${brand}
    </div>` : brand}${navigation ? `
    <button id="nav-toggle" class="button button-quiet" type="button" aria-controls="home-nav-actions" aria-expanded="false" aria-label="Toggle navigation">
      <svg aria-hidden="true" viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 9h28M2 16h28M2 23h28"/></svg>
    </button>` : ''}
    <div class="nav-actions"${navigation ? ' id="home-nav-actions"' : ''} data-toolbar>
      <a class="button button-quiet nav-home" href="${prefix}index.html"${path === 'index.html' ? ' aria-current="page"' : ''}>${navigation ? '主页' : '首页'}</a>
      <details class="nav-menu">
        <summary class="button button-quiet">应用</summary>
        <ul>${pages.map(app => `<li><a href="${app.href ?? prefix + app.path}"${path === app.path ? ' aria-current="page"' : ''}>${escapeHtml(app.name)}</a></li>`).join('')}</ul>
      </details>
      <a class="button button-quiet" href="${blogUrl}">${navigation ? 'Blogs' : '博客'}</a>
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
