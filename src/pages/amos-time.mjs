import { cardCopy, faqAccordion, imageLightbox, mediaCard, productHero, sectionHeading } from '../components/studio-v133.mjs';

export function amosTimePage(app, prefix) {
  const [heading, ...sections] = app.sections;
  const coreCards = [];
  const laterSections = [];
  for (const section of sections) {
    const { id, title } = section;
    switch (section.component) {
      case 'media-carousel':
        coreCards.push(mediaCard({
          id, title, prefix, variant: 'split', media: section.images[0],
          copy: cardCopy(id, section.text, section.subtitle),
        }));
        break;
      case 'text-grid':
        laterSections.push(`<section id="${id}" class="card-section" aria-labelledby="${id}-title">
          ${sectionHeading(title, id + '-title')}
          <div class="card-grid two-column" data-grid="time-features">
            ${section.cards.map((card, index) => {
              const cardId = `${id}-${index + 1}`;
              return mediaCard({
                id: cardId, title: card.title, prefix, variant: 'vertical', media: card.images[0], icon: true,
                copy: cardCopy(cardId, card.text),
              });
            }).join('')}
          </div>
        </section>`);
        break;
      case 'faq':
        laterSections.push(`<section id="${id}" class="card-section" aria-labelledby="${id}-title">
          ${sectionHeading(title, id + '-title')}
          ${faqAccordion(section.questions)}
        </section>`);
        break;
      default:
        throw new Error(`Unknown Amos Time section: ${section.component}`);
    }
  }
  return `<div class="shell page-stack">
    ${productHero(app, prefix)}
    <section id="app-features" class="card-section" aria-labelledby="core-features-title">
      ${sectionHeading(heading.title, 'core-features-title')}
      <div class="card-grid">
        ${coreCards.join('')}
      </div>
    </section>
    ${laterSections.join('')}
  </div>
  ${imageLightbox(prefix, app.hero.images[0])}`;
}
