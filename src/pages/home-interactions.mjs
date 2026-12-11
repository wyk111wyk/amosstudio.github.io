const nav = document.querySelector('#navigation');
const toggle = nav.querySelector('#nav-toggle');
const menu = nav.querySelector('.nav-menu');
const summary = menu.querySelector('summary');
const wide = matchMedia('(min-width: 768px)');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
let hoverTimer;
let hoverOpened = false;

function setNavigation(open) {
  toggle.setAttribute('aria-expanded', String(open));
  if (!open) menu.open = false;
}

toggle.addEventListener('click', () => setNavigation(toggle.getAttribute('aria-expanded') === 'false'));
wide.addEventListener('change', () => setNavigation(false));

menu.addEventListener('pointerenter', () => {
  if (!wide.matches || !mouse.matches || menu.open) return;
  hoverTimer = setTimeout(() => {
    hoverOpened = true;
    menu.open = true;
  }, 180);
});
summary.addEventListener('click', event => {
  clearTimeout(hoverTimer);
  if (hoverOpened && menu.open) {
    event.preventDefault();
    hoverOpened = false;
  }
});
menu.addEventListener('pointerleave', () => {
  clearTimeout(hoverTimer);
  if (hoverOpened && !menu.querySelector('ul').contains(document.activeElement)) {
    menu.open = false;
    hoverOpened = false;
  }
});
menu.addEventListener('toggle', () => {
  if (!menu.open) hoverOpened = false;
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing || menu.open || toggle.getAttribute('aria-expanded') !== 'true') return;
  event.preventDefault();
  setNavigation(false);
  toggle.focus();
}, { capture: true });

const scrollTop = document.querySelector('.home-scroll-top');
function updateScrollButton() {
  scrollTop.hidden = window.scrollY < 360;
}
window.addEventListener('scroll', updateScrollButton, { passive: true });
scrollTop.addEventListener('click', () => {
  nav.querySelector('.brand').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});
updateScrollButton();
