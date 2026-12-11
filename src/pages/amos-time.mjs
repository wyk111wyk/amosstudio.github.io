import { escapeHtml, textWithBreaks } from '../components/html.mjs';
import { faqAccordion, fullRowNote, imageLightbox, mediaCard, productHero, sectionHeading } from '../components/studio-v133.mjs';

function introduction(hero) {
  return hero.paragraphs.map(paragraph => {
    const index = paragraph.indexOf(hero.emphasis);
    const copy = index < 0 ? textWithBreaks(paragraph) : [
      textWithBreaks(paragraph.slice(0, index)),
      `<strong>${escapeHtml(hero.emphasis)}</strong>`,
      textWithBreaks(paragraph.slice(index + hero.emphasis.length)),
    ].join('');
    return `<p class="card-copy">${copy}</p>`;
  }).join('');
}

function cardCopy(id, items, subtitle) {
  const copy = [subtitle, ...items.map(({ text }) => text)].filter(Boolean).join('\n');
  return `<p class="card-copy" id="${id}-copy">${textWithBreaks(copy)}</p>`;
}

export function amosTimePage(app, prefix) {
  const [heading, ...sections] = app.sections;
  const features = sections.map(section => {
    const { id, title } = section;
    switch (section.component) {
      case 'media-carousel':
        return mediaCard({
          id, title, prefix, variant: 'split', media: section.images[0],
          copy: cardCopy(id, section.text, section.subtitle),
        });
      case 'text-grid':
        return `<section id="${id}" class="card-section" aria-labelledby="${id}-title">
          ${sectionHeading(title, id + '-title')}
          <div class="card-grid two-column" data-grid="time-features">
            ${section.cards.map((card, index) => {
              const cardId = `${id}-${index + 1}`;
              return mediaCard({
                id: cardId, title: card.title, prefix, variant: 'vertical', media: card.images[0],
                copy: cardCopy(cardId, card.text),
              });
            }).join('')}
          </div>
        </section>`;
      case 'faq':
        return `<section id="${id}" class="card-section" aria-labelledby="${id}-title">
          ${sectionHeading(title, id + '-title')}
          ${faqAccordion(section.questions)}
        </section>`;
      default:
        throw new Error(`Unknown Amos Time section: ${section.component}`);
    }
  });
  return `<div class="shell page-stack">
    ${productHero(app, prefix)}
    ${fullRowNote('app-introduction', introduction(app.hero))}
    <section id="app-features" class="page-stack" aria-labelledby="core-features-title">
      ${sectionHeading(heading.title, 'core-features-title')}
      ${features.join('')}
    </section>
  </div>
  ${imageLightbox(prefix, app.hero.images[0])}`;
}
