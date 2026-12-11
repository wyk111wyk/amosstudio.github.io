import { escapeHtml, image, textWithBreaks } from '../components/html.mjs';
import { faqList } from '../components/faq-list.mjs';
import { pageHeroBanner } from '../components/page-hero-banner.mjs';
import { sectionHeader } from '../components/section-header.mjs';
import { mediaCarouselCard, mediaTileCard } from '../components/media-carousel-card.mjs';
import { quoteBlock } from '../components/quote-block.mjs';
import { textInfoCard } from '../components/text-info-card.mjs';

function appImages(prefix, name, images, eager = false) {
  if (!images.length) return '';
  return `<div class="app-media${images.length > 2 ? ' app-media-gallery' : images.length === 2 ? ' app-media-pair' : ''}">
    ${images.map(({ file, width, height, alt }, index) => image(prefix, file,
      alt ?? `${name}截图${images.length === 1 ? '' : ' ' + (index + 1)}`,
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
    ${sectionHeader(title)}
    ${faqList(questions)}
    <div class="actions">${appLinks(links)}</div>
  </section>`;
}

function appIntroduction(paragraphs, emphasis) {
  return paragraphs.map(text => {
    if (!emphasis || !text.includes(emphasis)) return `<p>${textWithBreaks(text)}</p>`;
    const start = text.indexOf(emphasis);
    return `<p>${textWithBreaks(text.slice(0, start))}<strong>${escapeHtml(emphasis)}</strong>${textWithBreaks(text.slice(start + emphasis.length))}</p>`;
  }).join('');
}

function standardDetail(app, prefix, hero, introduction) {
  const sections = app.sections.map(section => {
    switch (section.component) {
      case 'section-header':
        return sectionHeader(section.title, { standard: true });
      case 'media-carousel':
        return mediaCarouselCard({
          ...section,
          prefix,
          summary: textWithBreaks(section.text.find(item => item.type === 'paragraph')?.text ?? ''),
          body: sectionCopy(section.text),
          actions: appLinks(section.links),
        });
      case 'text-grid':
        return `<section id="${section.id}">
          ${sectionHeader(section.title, { standard: true })}
          <div class="standard-detail-grid">
            ${section.cards.map((card, index) => mediaTileCard({
              id: `${section.id}-${index + 1}`,
              title: card.title,
              body: sectionCopy(card.text),
              media: card.images.map(({ file, alt, width, height }) => image(prefix, file, alt, { width, height })).join(''),
            })).join('')}
          </div>
        </section>`;
      case 'faq':
        return `<section id="${section.id}">
          ${sectionHeader(section.title, { standard: true })}
          ${faqList(section.questions, { standard: true })}
        </section>`;
      default:
        throw new Error(`Unknown detail component: ${section.component}`);
    }
  });
  return `<div class="shell page-stack app-presentation standard-detail">
    ${hero}
    ${introduction ? textInfoCard({
      id: 'app-introduction',
      variant: 'full-row-note',
      body: introduction,
    }) : ''}
    <div class="standard-detail-sections" id="app-features">${sections.join('')}</div>
  </div>`;
}

export function appPage(app, prefix, related) {
  const { hero } = app;
  const product = hero.variant === 'product';
  const introduction = appIntroduction(hero.paragraphs, hero.emphasis);
  const actions = hero.links.length
    ? appLinks(hero.links, true)
    : `<a class="button${product ? '' : ' button-primary'}" href="#app-features" data-primary>了解应用</a>`;
  const media = appImages(prefix, app.name, hero.images, true);
  const heroContent = product ? pageHeroBanner({
    variant: hero.variant,
    media,
    title: app.name,
    subtitle: hero.tagline,
    logo: hero.icon ? image(prefix, hero.icon.file, hero.icon.alt, { ...hero.icon, eager: true }) : '',
    actions,
  }) : `<section class="card app-hero" data-full-row>
      <div class="app-hero-copy">
        <h1>${escapeHtml(app.name)}</h1>
        <p class="lead">${escapeHtml(hero.tagline)}</p>
        <p>${escapeHtml(hero.summary)}</p>
        <div class="actions" data-toolbar>${actions}</div>
      </div>
      ${media}
    </section>`;
  if (app.presentation === 'standard') return standardDetail(app, prefix, heroContent, introduction);
  let splitIndex = 0;
  return `<div class="shell page-stack${product ? ' app-presentation' : ''}">
    ${heroContent}
    ${introduction ? product
      ? `<div class="app-introduction">${introduction}</div>`
      : `<section class="app-introduction"><h2>关于${escapeHtml(app.name)}</h2>${introduction}</section>` : ''}
    <div class="page-stack app-features" id="app-features">
      ${app.sections.map(section => {
        if (section.questions) return appFaq(section);
        if (!section.text.length && !section.images.length && !section.links.length) {
          return section.title ? sectionHeader(section.title) : '';
        }
        const level = section.layout === 'split' ? 'h3' : 'h2';
        const heading = section.title ? `<${level}>${textWithBreaks(section.title)}</${level}>` : '';
        const subtitle = section.subtitle ? `<p class="app-feature-subtitle">${escapeHtml(section.subtitle)}</p>` : '';
        const copy = `<div class="app-feature-copy">${heading}${subtitle}${sectionCopy(section.text)}
          ${section.links.length ? `<div class="actions">${appLinks(section.links)}</div>` : ''}</div>`;
        const media = appImages(prefix, app.name, section.images);
        if (!media) return `<section class="app-editorial">${copy}</section>`;
        if (section.images.length > 2) {
          return `<section class="card app-feature gallery-showcase" data-full-row>${copy}${media}</section>`;
        }
        const reverse = section.mediaPlacement ? section.mediaPlacement === 'start' : splitIndex++ % 2;
        return `<section class="card app-feature split-feature${reverse ? ' split-reverse' : ''}" data-full-row>
          ${copy}${media}
        </section>`;
      }).join('')}
    </div>
    ${app.quote ? `<div class="app-closing">
      ${app.backToTop ? `<div class="actions">${appLinks([{ label: '返回顶部', href: '#' }])}</div>` : ''}
      <figure class="card app-quote" id="quote" data-full-row>
        <blockquote>${textWithBreaks(app.quote.text)}</blockquote>
        <figcaption>${escapeHtml(app.quote.author)}</figcaption>
      </figure>
    </div>
    ` : ''}<section class="card related-apps" data-full-row>
      <h2>继续探索其他应用</h2>
      <div class="actions" data-toolbar>${appLinks(related.map(other => ({ href: prefix + other.path, label: other.name })))}</div>
    </section>
  </div>`;
}
