import {
  actionButtonGroup, cardCopy, faqAccordion, imageLightbox,
  mediaCard, productHero, sectionHeading, textCard,
} from '../components/studio-v133.mjs';

function reviewSection(id, title, body) {
  return `<section id="${id}" class="card-section" aria-labelledby="${id}-title">
    ${sectionHeading(title, `${id}-title`)}
    ${body}
  </section>`;
}

export function amosReviewPage(app, prefix, related) {
  const { about } = app;
  const sections = app.sections.map(({ component, id, title, cards, questions, links }) => {
    if (component === 'faq') {
      return reviewSection(id, title, `${faqAccordion(questions, 'review-faq')}
        ${actionButtonGroup(links, '更多常见问题')}`);
    }
    const articles = cards.map((card, index) => {
      const cardId = `${id}-${index + 1}`;
      const props = { id: cardId, title: card.title, copy: cardCopy(cardId, card.text) };
      return component === 'text-grid'
        ? textCard({ ...props, variant: 'grid-short' })
        : mediaCard({ ...props, prefix, variant: 'vertical', media: card.image, icon: true });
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
    ${reviewSection('other-apps', '继续探索其他应用', actionButtonGroup(
      related.map(({ name, path }) => ({ label: name, href: prefix + path })), '其他应用',
    ))}
  </div>
  ${imageLightbox(prefix, app.hero.images[0])}`;
}
