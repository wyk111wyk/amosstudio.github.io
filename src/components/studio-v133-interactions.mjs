import './site.mjs';

for (const accordion of document.querySelectorAll('[data-component="DetailAccordion"]')) {
  const triggers = [...accordion.querySelectorAll('.accordion-trigger')];
  for (const trigger of triggers) {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      document.getElementById(trigger.getAttribute('aria-controls')).hidden = expanded;
    });
  }
  accordion.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const index = triggers.indexOf(event.target);
    if (index < 0) return;
    const destinations = {
      ArrowUp: (index - 1 + triggers.length) % triggers.length,
      ArrowDown: (index + 1) % triggers.length,
      Home: 0,
      End: triggers.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    triggers[destinations[event.key]].focus();
  });
}

const dialog = document.querySelector('[data-component="ImageLightbox"]');
if (dialog) {
  const preview = dialog.querySelector('.image-lightbox__image');
  const caption = dialog.querySelector('.image-lightbox__caption');
  const count = dialog.querySelector('.image-lightbox__count');
  const close = dialog.querySelector('.image-lightbox__close');
  const stage = dialog.querySelector('.image-lightbox__stage');
  const arrows = [...dialog.querySelectorAll('[data-step]')];
  const triggers = [...document.querySelectorAll('.image-lightbox-trigger')];
  let items, index, opener, touchStart;

  function showImage(nextIndex) {
    index = (nextIndex + items.length) % items.length;
    const image = items[index].querySelector('img');
    preview.src = image.currentSrc || image.src;
    preview.alt = image.alt;
    caption.textContent = image.alt;
    if (count) count.textContent = items.length > 1 ? (index + 1) + ' / ' + items.length : '';
  }

  for (const trigger of triggers) {
    trigger.addEventListener('click', () => {
      opener = trigger;
      const group = trigger.dataset.lightboxGallery;
      items = group && arrows.length
        ? triggers.filter(item => item.dataset.lightboxGallery === group)
        : [trigger];
      const single = items.length === 1;
      dialog.toggleAttribute('data-single', single);
      arrows.forEach(arrow => { arrow.hidden = single; });
      showImage(items.indexOf(trigger));
      document.body.style.setProperty('--image-lightbox-scrollbar', (innerWidth - document.documentElement.clientWidth) + 'px');
      dialog.showModal();
    });
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target === stage) dialog.close();
  });
  dialog.addEventListener('close', () => {
    touchStart = undefined;
    document.body.style.removeProperty('--image-lightbox-scrollbar');
    opener?.focus({ preventScroll: true });
  });
  for (const arrow of arrows) {
    arrow.addEventListener('click', () => showImage(index + Number(arrow.dataset.step)));
  }
  if (arrows.length) {
    dialog.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (items.length > 1) showImage(index + (event.key === 'ArrowLeft' ? -1 : 1));
      }
      if (event.key !== 'Tab') return;
      const last = items.length > 1 ? arrows.at(-1) : close;
      if (document.activeElement === (event.shiftKey ? close : last)) {
        event.preventDefault();
        (event.shiftKey ? last : close).focus();
      }
    });
    stage.addEventListener('touchstart', event => {
      touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
    }, { passive: true });
    stage.addEventListener('touchcancel', () => { touchStart = undefined; });
    stage.addEventListener('touchend', event => {
      const start = touchStart;
      touchStart = undefined;
      if (!start || event.touches.length || items.length < 2) return;
      const end = event.changedTouches[0];
      const x = start.clientX - end.clientX;
      const y = start.clientY - end.clientY;
      if (Math.abs(x) > 36 && Math.abs(x) > Math.abs(y) * 1.3) showImage(index + Math.sign(x));
    }, { passive: true });
  }
}
