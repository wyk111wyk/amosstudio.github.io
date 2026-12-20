import { cardCopy, imageLightbox, mediaCard, productHero, sectionHeading, textCard } from '../components/studio-v133.mjs';

export function amosPoemPage(app, prefix) {
  const { hero, about, sections, featureGroups } = app;
  const cards = sections.map(({ title, text, images }, index) => {
    const id = `poem-feature-${index + 1}`;
    return mediaCard({
      id, title, prefix, variant: 'split',
      copy: cardCopy(id, text),
      media: { alt: title, ...images[0] },
    });
  });

  return `<div class="shell page-stack">
    ${productHero({ ...app, hero: { ...hero, paragraphs: [hero.summary] } }, prefix)}
    <section id="app-introduction" class="card-section" aria-labelledby="app-introduction-title">
      ${sectionHeading(about.title, 'app-introduction-title')}
      <div class="card-grid three-column" data-grid="poem-introduction">
        ${about.cards.map(({ title, text }, index) => {
          const id = `poem-introduction-${index + 1}`;
          return textCard({ id, title, variant: 'grid-short', copy: cardCopy(id, [{ type: 'paragraph', text }]) });
        }).join('')}
      </div>
    </section>
    ${featureGroups.map(({ id, headingId, title, startIndex, endIndex }) => `<section id="${id}" class="card-section" aria-labelledby="${headingId}">
      ${sectionHeading(title, headingId)}
      <div class="card-grid">
        ${cards.slice(startIndex, endIndex).join('')}
      </div>
    </section>`).join('\n    ')}
  </div>
  ${imageLightbox(prefix, hero.images[0])}`;
}
