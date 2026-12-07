import { escapeHtml, image, textWithBreaks } from '../components/html.mjs';

function appImages(prefix, name, images, eager = false) {
  if (!images.length) return '';
  return `<div class="app-media${images.length > 1 ? ' app-media-multiple' : ''}">
    ${images.map(({ file, width, height }, index) => image(prefix, file,
      `${name}截图${images.length === 1 ? '' : ' ' + (index + 1)}`,
      { width, height, eager })).join('')}
  </div>`;
}

function appLinks(links, primary = false) {
  return links.map(({ href, label }) => `<a class="button${primary ? ' button-primary' : ''}" href="${escapeHtml(href)}"${primary ? ' data-primary' : ''}>${escapeHtml(label)}</a>`).join('');
}

function sectionCopy(items) {
  let html = '';
  let inList = false;
  for (const { type, text } of items) {
    if (type === 'item') {
      if (!inList) html += '<ul>';
      html += `<li>${textWithBreaks(text)}</li>`;
      inList = true;
      continue;
    }
    if (inList) html += '</ul>';
    inList = false;
    const tag = type === 'subtitle' ? 'h3' : 'p';
    html += `<${tag}>${textWithBreaks(text)}</${tag}>`;
  }
  return inList ? html + '</ul>' : html;
}

export function appPage(app, prefix) {
  const appName = escapeHtml(app.name);
  const { hero } = app;
  const [heroImage] = hero.images;
  const wideHero = hero.images.length === 1 && heroImage.width > heroImage.height;
  const introduction = hero.paragraphs.map(text => `<p>${textWithBreaks(text)}</p>`).join('');
  const actions = hero.links.length
    ? appLinks(hero.links, true)
    : '<a class="button button-primary" href="#app-features" data-primary>了解应用</a>';
  return `<div class="shell page-stack">
    <section class="card app-hero${wideHero ? ' app-hero-wide' : ''}" data-full-row>
      <div class="app-hero-copy">
        <h1>${appName}</h1>
        <p class="lead">${escapeHtml(hero.tagline)}</p>
        ${wideHero ? '' : introduction}
        <div class="actions" data-toolbar>${actions}</div>
      </div>
      ${appImages(prefix, app.name, hero.images, true)}
      ${wideHero && introduction ? `<div class="app-introduction">${introduction}</div>` : ''}
    </section>
    <div class="page-stack app-features" id="app-features">
      ${app.sections.map(section => {
        const heading = section.title && !section.links.some(link => link.label === section.title)
          ? `<h2>${textWithBreaks(section.title)}</h2>` : '';
        if (!section.text.length && !section.images.length && !section.links.length) {
          return `<div class="section-header">${heading}</div>`;
        }
        return `<section class="card app-feature${section.images.length && section.text.length ? ' with-media' : ''}">
          <div>${heading}${sectionCopy(section.text)}${section.links.length ? `<div class="actions">${appLinks(section.links)}</div>` : ''}</div>
          ${appImages(prefix, app.name, section.images)}
        </section>`;
      }).join('')}
    </div>
  </div>`;
}
