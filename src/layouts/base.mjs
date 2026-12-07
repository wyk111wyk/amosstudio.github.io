import { escapeHtml, siteUrl } from '../components/html.mjs';
import { navbar } from '../components/navbar.mjs';
import { footer } from '../components/footer.mjs';

export function canonicalFor(path) {
  return siteUrl + (path === 'index.html' ? '/' : '/' + path.replace(/\/index\.html$/, '/'));
}

export function baseLayout({ path, title, description, body, apps, store, structuredData, className = '' }) {
  const prefix = path.includes('/') ? '../' : './';
  const canonical = canonicalFor(path);
  const pageTitle = path === 'index.html' ? title : title + ' · Amos Studio';
  return `<!doctype html>
<html lang="zh-CN" data-site>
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
<link rel="stylesheet" href="${prefix}css/fonts.css">
<link rel="stylesheet" href="${prefix}css/site.css">
<script type="module" src="${prefix}js/site.mjs"></script>
${structuredData ? `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>` : ''}
</head>
<body class="${className}">
<a class="skip-link" href="#main">跳到正文</a>
${navbar(prefix, path, apps, store)}
<main id="main">${body}</main>
${footer(prefix)}
</body>
</html>
`;
}
