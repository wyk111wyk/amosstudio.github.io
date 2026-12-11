import { copyToClipboard } from './site.mjs';

const dialog = document.querySelector('.image-lightbox');
const closeLightbox = dialog.querySelector('.lightbox-close');
const lightboxImage = dialog.querySelector('img');
const lightboxCount = dialog.querySelector('.lightbox-status span');
const lightboxCaption = dialog.querySelector('.lightbox-status p');
const lightboxArrows = [...dialog.querySelectorAll('[data-step]')];
let lightboxItems, lightboxIndex, opener;

function showImage(index) {
  lightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
  const item = lightboxItems[lightboxIndex];
  lightboxImage.src = item.href;
  lightboxImage.alt = item.querySelector('img').alt;
  lightboxCaption.textContent = item.dataset.caption;
  lightboxCount.textContent = lightboxItems.length > 1 ? `${lightboxIndex + 1} / ${lightboxItems.length}` : '';
}

function openImage(trigger) {
  opener = trigger;
  lightboxItems = [...document.querySelectorAll('[data-lightbox]')]
    .filter(item => item.dataset.lightbox === trigger.dataset.lightbox);
  const single = lightboxItems.length === 1;
  lightboxArrows.forEach(arrow => { arrow.hidden = single; });
  dialog.toggleAttribute('data-single', single);
  document.body.style.setProperty('--lightbox-scrollbar', `${innerWidth - document.documentElement.clientWidth}px`);
  showImage(lightboxItems.indexOf(trigger));
  dialog.showModal();
}

document.querySelectorAll('[data-lightbox]').forEach(trigger => {
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openImage(trigger);
  });
});

closeLightbox.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target.matches('.image-lightbox, .lightbox-stage')) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.style.removeProperty('--lightbox-scrollbar');
  opener.focus({ preventScroll: true });
});
lightboxArrows.forEach(arrow => arrow.addEventListener('click', () => showImage(lightboxIndex + Number(arrow.dataset.step))));
dialog.addEventListener('keydown', event => {
  if (event.isComposing) return;
  if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    if (lightboxItems.length > 1) showImage(lightboxIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
  if (event.key !== 'Tab') return;
  const last = lightboxItems.length > 1 ? lightboxArrows.at(-1) : closeLightbox;
  const boundary = event.shiftKey ? closeLightbox : last;
  if (document.activeElement === boundary) {
    event.preventDefault();
    (event.shiftKey ? last : closeLightbox).focus();
  }
});

function onHorizontalSwipe(element, changeSlide) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  element.addEventListener('touchend', event => {
    if (!start || event.touches.length) return;
    const { clientX, clientY } = event.changedTouches[0];
    const x = start.clientX - clientX;
    const y = start.clientY - clientY;
    if (Math.abs(x) > 36 && Math.abs(x) > Math.abs(y) * 1.3) changeSlide(Math.sign(x));
    start = undefined;
  }, { passive: true });
}
onHorizontalSwipe(dialog.querySelector('.lightbox-stage'), direction => {
  if (lightboxItems.length > 1) showImage(lightboxIndex + direction);
});

for (const copy of document.querySelectorAll('.button-copy')) {
  let timer;
  copy.addEventListener('click', async () => {
    if (!await copyToClipboard(copy.dataset.copy, copy.dataset.copyLabel, copy)) return;
    clearTimeout(timer);
    copy.classList.add('is-copied');
    timer = setTimeout(() => copy.classList.remove('is-copied'), 2400);
  });
}

const faq = document.querySelector('.faq');
const summaries = [...faq.querySelectorAll('summary')];
faq.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  const index = summaries.indexOf(event.target);
  if (index < 0 || !['Home', 'End', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
  const targets = {
    Home: 0, End: summaries.length - 1,
    ArrowUp: (index + summaries.length - 1) % summaries.length,
    ArrowDown: (index + 1) % summaries.length,
  };
  event.preventDefault();
  summaries[targets[event.key]].focus();
});
