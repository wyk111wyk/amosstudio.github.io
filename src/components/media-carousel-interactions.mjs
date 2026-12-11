const wideDisclosure = matchMedia('(min-width: 1024px)');

for (const card of document.querySelectorAll('.media-carousel-card')) {
  const teaser = card.querySelector('.media-card-summary');
  const toggle = card.querySelector('.media-card-toggle');

  if (teaser && toggle) {
    const body = document.getElementById(toggle.getAttribute('aria-controls'));
    let expanded = false;
    function updateCopy() {
      const wide = wideDisclosure.matches;
      if (wide) expanded = false;
      body.hidden = false;
      const overflows = body.offsetHeight > 3 * parseFloat(getComputedStyle(body).lineHeight) + 1;
      if (wide) {
        teaser.hidden = true;
        toggle.hidden = true;
        toggle.setAttribute('aria-expanded', 'true');
        toggle.textContent = '收起';
        return;
      }
      body.hidden = overflows && !expanded;
      teaser.hidden = !body.hidden;
      toggle.hidden = !overflows;
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? '收起' : '展开全文';
    }

    updateCopy();
    wideDisclosure.addEventListener('change', updateCopy);
    let inlineSize;
    new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (inlineSize === width) return;
      inlineSize = width;
      updateCopy();
    }).observe(body.parentElement);
    toggle.addEventListener('click', () => {
      expanded = !expanded;
      updateCopy();
    });
  }

  const slides = Array.from(card.querySelectorAll('.media-carousel-slide'));
  if (slides.length < 2) continue;
  const thumbnails = card.querySelectorAll('[data-slide-index]');
  const count = card.querySelector('.media-carousel-count');
  let selected = 0;
  card.addEventListener('click', event => {
    const arrow = event.target.closest('[data-slide-step]');
    const thumbnail = event.target.closest('[data-slide-index]');
    if (!arrow && !thumbnail) return;
    const next = thumbnail ? Number(thumbnail.dataset.slideIndex) : selected + Number(arrow.dataset.slideStep);
    selected = (next + slides.length) % slides.length;
    slides.forEach((slide, index) => { slide.hidden = index !== selected; });
    thumbnails.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)));
    count.textContent = `${selected + 1} / ${slides.length}`;
  });
}
