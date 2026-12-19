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

class SwipeGalleryCard {
  constructor(card) {
    this.gallery = card.querySelector('.swipe-gallery');
    this.track = card.querySelector('.swipe-track');
    this.grid = card.querySelector('.gallery-grid');
    this.viewButtons = Array.from(card.querySelectorAll('[data-gallery-view]'));
    this.index = 0;
    this.items = [...this.track.querySelectorAll('.swipe-slide')];
    this.count = this.gallery.querySelector('.swipe-count');
    this.thumbs = card.querySelector('.carousel-thumbs');
    for (const image of card.querySelectorAll('img')) image.draggable = false;
    for (const arrow of this.gallery.querySelectorAll('.swipe-arrow')) {
      arrow.addEventListener('click', () => this.step(Number(arrow.dataset.step)));
    }
    if (this.thumbs) {
      [...this.thumbs.children].forEach((button, index) => {
        button.addEventListener('click', () => this.goTo(index));
      });
    }

    this.track.addEventListener('scroll', () => {
      if (!this.gallery.hidden) this.updateIndex();
    }, {passive:true});
    this.track.addEventListener('scrollend', () => { this.destination = null; });
    this.track.addEventListener('pointerdown', () => { this.destination = null; });
    this.track.addEventListener('wheel', event => this.wheelStep(event), {passive:false});
    this.track.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      this.step(event.key === 'ArrowLeft' ? -1 : 1);
    });

    for (const button of this.viewButtons) {
      button.addEventListener('click', () => this.setView(button.dataset.galleryView));
    }
    this.setView('swipe');
    this.updateIndex();
  }

  setView(view) {
    const showGrid = view === 'grid';
    if (this.gallery.hidden !== showGrid) {
      this.destination = null;
      this.gallery.hidden = showGrid;
      this.grid.hidden = !showGrid;
      if (this.thumbs) this.thumbs.hidden = showGrid;
      if (showGrid) {
        this.grid.append(...this.items);
        this.items.forEach(item => { item.tabIndex = 0; });
      } else {
        this.track.append(...this.items);
        this.track.scrollLeft = this.slideOffset(this.index);
        this.updateIndex();
      }
    }
    for (const button of this.viewButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.galleryView === view));
    }
  }

  slideOffset(index) {
    return index * this.track.getBoundingClientRect().width;
  }

  updateIndex() {
    if (!this.items.length) return;
    const position = this.track.scrollLeft;
    this.index = Math.round(position / this.slideOffset(1)) || 0;
    if (this.destination != null && Math.abs(position - this.slideOffset(this.destination)) <= 1) {
      this.destination = null;
    }
    this.items.forEach((item, index) => { item.tabIndex = index === this.index ? 0 : -1; });
    const label = (this.index + 1) + ' / ' + this.items.length;
    if (this.count && this.count.value !== label) this.count.value = label;
    if (this.thumbs) {
      [...this.thumbs.children].forEach((button, index) => {
        button.setAttribute('aria-pressed', String(index === this.index));
      });
    }
  }

  wheelStep(event) {
    if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY) || this.items.length < 2) return;
    event.preventDefault();

    // Trackpad inertia emits a series of wheel events after the initiating gesture.
    if (event.timeStamp - (this.lastWheelTime ?? -Infinity) > 160) {
      this.wheelDelta = 0;
      this.wheelStepped = false;
    }
    this.lastWheelTime = event.timeStamp;
    if (this.wheelStepped) return;

    this.wheelDelta += event.deltaX;
    if (event.deltaMode === 0 && Math.abs(this.wheelDelta) < 12) return;
    this.wheelStepped = true;
    this.step(Math.sign(this.wheelDelta));
  }

  step(direction) {
    const index = Math.max(0, Math.min(this.items.length - 1, (this.destination ?? this.index) + direction));
    this.goTo(index);
  }

  goTo(index) {
    if (index === (this.destination ?? this.index)) return;
    this.destination = index;
    const left = this.slideOffset(index);
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    this.track.scrollTo({left, behavior});
    if (this.track.contains(document.activeElement)) {
      this.items[index].focus({preventScroll:true});
    }
  }
}

for (const card of document.querySelectorAll('[data-component="SwipeGalleryCard"]')) {
  new SwipeGalleryCard(card);
}

const dialog = document.querySelector('[data-component="ImageLightbox"]');
if (dialog) {
  const preview = dialog.querySelector('.image-lightbox__image');
  const caption = dialog.querySelector('.image-lightbox__caption');
  const count = dialog.querySelector('.image-lightbox__count');
  const close = dialog.querySelector('.image-lightbox__close');
  const stage = dialog.querySelector('.image-lightbox__stage');
  const arrows = [...dialog.querySelectorAll('[data-step]')];
  const triggers = [...document.querySelectorAll('.image-lightbox-trigger, .swipe-slide[data-lightbox-gallery]')];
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
