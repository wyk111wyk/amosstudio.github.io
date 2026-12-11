import './site.mjs';

for (const toggle of document.querySelectorAll('.media-copy-toggle')) {
  const copy = toggle.closest('.media-copy');
  const content = document.getElementById(toggle.getAttribute('aria-controls'));
  function setExpanded(expanded) {
    copy.toggleAttribute('data-expanded', expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? '收起' : '展开全文';
  }
  function fitCopy() {
    const style = getComputedStyle(content);
    const limit = parseFloat(style.lineHeight) * Number(style.getPropertyValue('--copy-lines'));
    const expanded = copy.hasAttribute('data-expanded');
    const overflow = content.scrollHeight > (expanded ? limit : content.clientHeight) + 1;
    toggle.hidden = !overflow;
    if (expanded && !overflow) setExpanded(false);
  }
  setExpanded(false);
  toggle.addEventListener('click', () => {
    setExpanded(!copy.hasAttribute('data-expanded'));
    fitCopy();
  });
  new ResizeObserver(fitCopy).observe(content);
}

const faq = document.querySelector('[data-component="DetailAccordion"]');
const triggers = [...faq.querySelectorAll('.accordion-trigger')];
for (const trigger of triggers) {
  trigger.addEventListener('click', () => {
    const expanded = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(!expanded));
    document.getElementById(trigger.getAttribute('aria-controls')).hidden = expanded;
  });
}
faq.addEventListener('keydown', event => {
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

const dialog = document.querySelector('[data-component="ImageLightbox"]');
const preview = dialog.querySelector('.image-lightbox__image');
const caption = dialog.querySelector('.image-lightbox__caption');
let opener;
for (const trigger of document.querySelectorAll('.image-lightbox-trigger')) {
  trigger.addEventListener('click', () => {
    const image = trigger.querySelector('img');
    opener = trigger;
    preview.src = image.currentSrc || image.src;
    preview.alt = image.alt;
    caption.textContent = image.alt;
    document.body.style.setProperty('--image-lightbox-scrollbar', `${innerWidth - document.documentElement.clientWidth}px`);
    dialog.showModal();
  });
}
dialog.querySelector('.image-lightbox__close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target.matches('.image-lightbox, .image-lightbox__stage')) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.style.removeProperty('--image-lightbox-scrollbar');
  opener?.focus({ preventScroll: true });
});

const hud = document.querySelector('[data-component="SiteHudToast"]');
const pill = hud.querySelector('.hud-pill');
// The shared site script updates the host. Mirror its state onto the library pill.
new MutationObserver(() => {
  const kind = { success: 'success', notice: 'warn', warn: 'warn' }[hud.dataset.kind] ?? 'info';
  pill.dataset.kind = kind;
  pill.querySelector('use').setAttribute('href', '#time-hud-' + kind);
  hud.toggleAttribute('data-open', !hud.hidden);
}).observe(hud, { attributes: true, attributeFilter: ['hidden', 'data-kind'] });
