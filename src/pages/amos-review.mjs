import { escapeHtml } from '../components/html.mjs';
import {
  cardCopy, faqAccordion, imageLightbox,
  mediaCard, productHero, sectionHeading, textCard,
} from '../components/studio-v133.mjs';

function reviewSection(id, title, body) {
  return `<section id="${id}" class="card-section" aria-labelledby="${id}-title">
    ${sectionHeading(title, `${id}-title`)}
    ${body}
  </section>`;
}

export function amosReviewPage(app, prefix) {
  const { about } = app;
  const sections = app.sections.map(({ component, id, title, cards, image, questions }) => {
    if (component === 'faq') {
      return reviewSection(id, title, faqAccordion(questions, 'review-faq'));
    }
    if (component === 'media-split') {
      const copy = cards.map((card, index) => {
        const cardId = `${id}-${index + 1}`;
        return `<section class="media-copy" aria-labelledby="${cardId}-title">
          <div class="heading-row"><h3 id="${cardId}-title">${escapeHtml(card.title)}</h3></div>
          ${cardCopy(cardId, card.text)}
        </section>`;
      }).join('');
      return reviewSection(id, title, mediaCard({
        id: 'review-widget', title, copy, prefix, media: image,
        variant: 'split', mediaFirst: true, labelledBy: `${id}-title`,
      }));
    }
    const articles = cards.map((card, index) => {
      const cardId = `${id}-${index + 1}`;
      return mediaCard({ id: cardId, title: card.title, copy: cardCopy(cardId, card.text),
        prefix, variant: 'vertical', media: card.image, icon: true });
    });
    return reviewSection(id, title, `<div class="card-grid two-column" data-grid="${id}">${articles.join('')}</div>`);
  });

  return `<div class="shell page-stack">
    ${productHero(app, prefix)}
    ${reviewSection('about-review', about.title, textCard({
      id: 'review-introduction', title: about.card.title, variant: 'full-row-note',
      copy: cardCopy('review-introduction', about.card.text),
    }))}
    ${sections.join('')}
  </div>
  ${imageLightbox(prefix, app.hero.images[0])}`;
}
