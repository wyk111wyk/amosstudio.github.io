import { escapeHtml, image, textWithBreaks } from '../components/html.mjs';

function appImages(prefix, name, images, eager = false) {
  if (!images.length) return '';
  return `<div class="app-media${images.length > 2 ? ' app-media-gallery' : images.length === 2 ? ' app-media-pair' : ''}">
    ${images.map(({ file, width, height }, index) => image(prefix, file,
      `${name}截图${images.length === 1 ? '' : ' ' + (index + 1)}`,
      { width, height, eager })).join('')}
  </div>`;
}

function appLinks(links, primary = false) {
  return links.map(({ href, label }) => `<a class="button${primary ? ' button-primary' : ''}" href="${escapeHtml(href)}"${primary ? ' data-primary' : ''}>${escapeHtml(label)}</a>`).join('');
}

function sectionCopy(items) {
  const paragraphs = items.filter(item => item.type !== 'item')
    .map(item => `<p>${textWithBreaks(item.text)}</p>`).join('');
  const points = items.filter(item => item.type === 'item')
    .map(item => `<li>${textWithBreaks(item.text)}</li>`).join('');
  return paragraphs + (points ? `<ul>${points}</ul>` : '');
}

function appFaq({ title, questions, links }) {
  return `<section class="app-editorial">
    <div class="section-header"><h2>${escapeHtml(title)}</h2></div>
    <div class="faq">${questions.map(({ question, answer }) => `<details class="card">
      <summary>${escapeHtml(question)}</summary><p>${textWithBreaks(answer)}</p>
    </details>`).join('')}</div>
    <div class="actions">${appLinks(links)}</div>
  </section>`;
}

export function appPage(app, prefix, related) {
  const { hero } = app;
  const introduction = hero.paragraphs.map(text => `<p>${textWithBreaks(text)}</p>`).join('');
  const actions = hero.links.length
    ? appLinks(hero.links, true)
    : '<a class="button button-primary" href="#app-features" data-primary>了解应用</a>';
  let splitIndex = 0;
  return `<div class="shell page-stack">
    <section class="card app-hero" data-full-row>
      <div class="app-hero-copy">
        <h1>${escapeHtml(app.name)}</h1>
        <p class="lead">${escapeHtml(hero.tagline)}</p>
        <p>${escapeHtml(hero.summary)}</p>
        <div class="actions" data-toolbar>${actions}</div>
      </div>
      ${appImages(prefix, app.name, hero.images, true)}
    </section>
    ${introduction ? `<section class="app-introduction"><h2>关于${escapeHtml(app.name)}</h2>${introduction}</section>` : ''}
    <div class="page-stack app-features" id="app-features">
      ${app.sections.map(section => {
        if (section.questions) return appFaq(section);
        const heading = section.title ? `<h2>${textWithBreaks(section.title)}</h2>` : '';
        if (!section.text.length && !section.images.length && !section.links.length) {
          return `<div class="section-header">${heading}</div>`;
        }
        const copy = `<div class="app-feature-copy">${heading}${sectionCopy(section.text)}
          ${section.links.length ? `<div class="actions">${appLinks(section.links)}</div>` : ''}</div>`;
        const media = appImages(prefix, app.name, section.images);
        if (!media) return `<section class="app-editorial">${copy}</section>`;
        if (section.images.length > 2) {
          return `<section class="card app-feature gallery-showcase" data-full-row>${copy}${media}</section>`;
        }
        return `<section class="card app-feature split-feature${splitIndex++ % 2 ? ' split-reverse' : ''}" data-full-row>
          ${copy}${media}
        </section>`;
      }).join('')}
    </div>
    <section class="card related-apps" data-full-row>
      <h2>继续探索其他应用</h2>
      <div class="actions" data-toolbar>${appLinks(related.map(other => ({ href: prefix + other.path, label: other.name })))}</div>
    </section>
  </div>`;
}
