import {
  cardCopy, imageLightbox, mediaCard, productHero, sectionHeading, swipeGalleryCard, textCard,
} from '../components/studio-v133.mjs';

function appShowcase(app, prefix, features) {
  const { brand, hero, about } = app;
  const gridId = `${brand}-introduction`;
  const cards = about.cards.map(({ title, text }, index) => {
    const id = `${gridId}-${index + 1}`;
    return textCard({ id, title, variant: 'grid-short', copy: cardCopy(id, [{ type: 'paragraph', text }]) });
  });

  return `<div class="shell page-stack">
    ${productHero({ ...app, hero: { ...hero, paragraphs: [hero.summary] } }, prefix)}
    <section id="app-introduction" class="card-section" aria-labelledby="app-introduction-title">
      ${sectionHeading(about.title, 'app-introduction-title')}
      <div class="card-grid three-column" data-grid="${gridId}">${cards.join('')}</div>
    </section>
    ${features}
  </div>
  ${imageLightbox(prefix, hero.images[0], { gallery: true })}`;
}

export function amosChatPage(app, prefix) {
  const [features, structuredInput, screenshots, gallery] = app.sections;
  const id = 'chat-structured-input';
  return appShowcase(app, prefix, `
    <section id="app-features" class="card-section" aria-labelledby="core-features-title">
      ${sectionHeading(features.title, 'core-features-title')}
      ${mediaCard({
        id, title: structuredInput.title, prefix, variant: 'split',
        copy: cardCopy(id, structuredInput.text),
        media: { alt: structuredInput.title, ...structuredInput.images[0] },
      })}
    </section>
    <section id="app-screenshots" class="card-section" aria-labelledby="app-screenshots-title">
      ${sectionHeading(screenshots.title, 'app-screenshots-title', { subtitle: gallery.text[0].text })}
      ${swipeGalleryCard({ id: 'chat-gallery', title: gallery.title, slides: gallery.images, prefix })}
    </section>`);
}

export function amosVoicePage(app, prefix) {
  const [features, gallery] = app.sections;
  return appShowcase(app, prefix, `
    <section id="app-features" class="card-section" aria-labelledby="app-features-title">
      ${sectionHeading(features.title, 'app-features-title', { subtitle: features.text[0].text })}
      ${swipeGalleryCard({ id: 'voice-gallery', title: '朗读与文档截图', slides: gallery.images, prefix })}
    </section>`);
}
