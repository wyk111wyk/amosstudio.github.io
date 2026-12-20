import { escapeHtml, siteUrl } from '../components/html.mjs';
import { navbar } from '../components/navbar.mjs';
import { footer } from '../components/footer.mjs';

export function canonicalFor(path) {
  return siteUrl + (path === 'index.html' ? '/' : '/' + path.replace(/\/index\.html$/, '/'));
}

export function baseLayout({ path, title, description, body, apps, store, structuredData, className = '', script, brand,
  navigation, stylesheet, scripts = script ? [script] : [], footerQuote, hud, backLink, assetVersions = {} }) {
  const prefix = path.includes('/') ? '../' : './';
  const canonical = canonicalFor(path);
  const pageTitle = path === 'index.html' ? title : title + ' · Amos Studio';
  const stylesheets = Array.isArray(stylesheet) ? stylesheet : stylesheet ? [stylesheet] : [];
  const assetUrl = file => prefix + file + (assetVersions[file] ? `?v=${assetVersions[file]}` : '');
  return `<!doctype html>
<html lang="zh-CN" data-site${brand === undefined ? '' : ` data-brand="${escapeHtml(brand)}"`}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="darkreader-lock">
<script>
  (() => {
    let saved;
    try { saved = localStorage.getItem('amos-theme'); } catch {}
    document.documentElement.dataset.theme = saved === 'light' || saved === 'dark'
      ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  })();
</script>
<title>${escapeHtml(pageTitle)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta property="og:title" content="${escapeHtml(pageTitle)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}">
<link rel="canonical" href="${canonical}">
<link rel="icon" type="image/png" href="${prefix}favicon.png">
<link rel="stylesheet" href="${assetUrl('css/fonts.css')}">
<link rel="stylesheet" href="${assetUrl('css/site.css')}">${stylesheets.map(file => `\n<link rel="stylesheet" href="${assetUrl(`css/${file}`)}">`).join('')}
<script type="module" src="${assetUrl('js/site.mjs')}"></script>
${scripts.map(file => `<script type="module" src="${assetUrl(`js/${file}`)}"></script>`).join('\n')}
${structuredData ? `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>` : ''}
</head>
<body class="${className}">
<a class="skip-link" href="#main">跳到正文</a>
${navbar(prefix, path, apps, store, navigation, backLink)}
<main id="main">${body}</main>
${footer(prefix, { home: path === 'index.html', quote: footerQuote })}
${hud ?? `<div class="site-hud" role="status" aria-live="polite" aria-atomic="true" hidden>
  <svg aria-hidden="true" class="hud-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 12 5 5L20 6"/></svg>
  <svg aria-hidden="true" class="hud-notice" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v1"/></svg>
  <span></span>
</div>`}
</body>
</html>
`;
}
