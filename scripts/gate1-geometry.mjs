// Serialized by Playwright. Keep browser-only helpers inside this function.
export function inspectGymResponsive() {
  const root = document.documentElement;
  const guide = document.querySelector('#guide .guide-card');
  const topics = guide.querySelector('.guide-topics');
  const cards = [...topics.children];
  const heroBrand = document.querySelector('.gym-stack > .hero .ak23-brand');
  const heroHeading = document.querySelector('.gym-stack > .hero h1');
  const headerBrand = document.querySelector('.navbar .brand');
  const headingOffset = heroHeading.getBoundingClientRect().top - heroHeading.parentElement.getBoundingClientRect().top;
  const visible = element => element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible';
  const available = guide.getBoundingClientRect();
  const guideBounds = topics.getBoundingClientRect();
  const allTextFits = cards.length === 6 && cards.every(card => {
    const bounds = card.getBoundingClientRect();
    return card.scrollWidth <= card.clientWidth + 1 && [...card.querySelectorAll('h3, p')].every(text => {
      const range = document.createRange();
      range.selectNodeContents(text);
      const lines = [...range.getClientRects()];
      return text.textContent.trim().length > 0 && visible(text) && lines.length > 0
        && lines.every(line => line.left >= bounds.left - 1 && line.right <= bounds.right + 1
          && line.top >= bounds.top - 1 && line.bottom <= bounds.bottom + 1);
    });
  });
  const guideAllowsOverflow = [guide, topics, ...cards, ...topics.querySelectorAll('h3, p')].every(element => {
    const style = getComputedStyle(element);
    return style.overflowX === 'visible' && style.overflowY === 'visible' && style.webkitLineClamp === 'none';
  });
  return {
    width: root.clientWidth,
    scrollWidth: root.scrollWidth,
    textSize: parseFloat(getComputedStyle(topics.querySelector('p')).fontSize),
    columns: getComputedStyle(topics).gridTemplateColumns,
    allTextFits: allTextFits && guideAllowsOverflow && guideBounds.left >= available.left - 1
      && guideBounds.right <= available.right + 1,
    headingOffset,
    heroBrandDisplayed: getComputedStyle(heroBrand).display !== 'none',
    heroBrandHeight: heroBrand.getBoundingClientRect().height,
    visibleHeroLogos: [...heroBrand.querySelectorAll('img')].filter(visible).map(image => image.className),
    visibleHeaderLogos: [...headerBrand.querySelectorAll('img')].filter(visible).map(image => image.className),
  };
}

export function inspectGymPositions() {
  const bounds = element => element?.getBoundingClientRect().toJSON() ?? null;
  const copy = bounds(document.querySelector('.hero-copy'));
  const photo = bounds(document.querySelector('.gym-stack > .hero figure'));
  const titleRow = document.querySelector('#science .section-header--with-status');
  const row = bounds(titleRow);
  const title = bounds(titleRow?.querySelector('h2'));
  const button = bounds(titleRow?.querySelector('a.action'));
  const science = bounds(document.querySelector('#science'));
  const entries = [...document.querySelectorAll('#access .entry-card')].map(card => {
    const heading = card.querySelector('.entry-heading');
    const style = getComputedStyle(card);
    const cardBounds = bounds(card);
    return {
      logos: card.querySelectorAll('img, picture, .entry-heading svg, .action.store svg').length,
      leftInset: cardBounds.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft),
      topInset: cardBounds.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop),
      heading: bounds(heading),
      label: bounds(heading?.querySelector('.section-header__eyebrow')),
    };
  });
  const width = document.documentElement.clientWidth;
  const narrow = matchMedia('(width < 768px)').matches;
  const close = (a, b) => Math.abs(a - b) <= 1;
  return {
    width, scrollWidth: document.documentElement.scrollWidth, narrow, copy, photo, row, title, button, science, entries,
    heroOrder: Boolean(copy?.height && photo?.height && (narrow
      ? photo.bottom <= copy.top && close(photo.left, copy.left) && close(photo.right, copy.right)
      : copy.right <= photo.left && Math.min(photo.bottom, copy.bottom) > Math.max(photo.top, copy.top))),
    assessmentPosition: Boolean(row?.height && science && title?.height && button?.height && button.width >= 44
      && button.height >= 44 && title.right <= button.left && close(button.right, row.right)
      && close(button.right, science.right) && close(title.top + title.height / 2, button.top + button.height / 2)),
    entryLogoFree: entries.length === 2 && entries.every(({ logos, leftInset, topInset, heading, label }) =>
      logos === 0 && heading && label?.height && close(heading.left, leftInset) && close(heading.top, topInset)
      && close(label.left, leftInset) && close(label.top, topInset)),
  };
}

export function inspectHeroAlignment() {
  const hero = document.querySelector('.gym-stack > .hero');
  const copy = document.querySelector('.hero-copy');
  const media = document.querySelector('.gym-stack > .hero figure');
  const image = media.querySelector('img');
  const brand = document.querySelector('.gym-stack > .hero .ak23-brand');
  const title = document.querySelector('.gym-stack > .hero h1');
  const actions = document.querySelector('.gym-stack > .hero .action-group');
  const buttons = [...(actions?.querySelectorAll('.action') ?? [])];
  const box = element => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
  };
  const close = (a, b) => Math.abs(a - b) <= 1;
  const narrow = matchMedia('(width < 768px)').matches;
  const brandVisible = Boolean(brand && getComputedStyle(brand).display !== 'none' && brand.getClientRects().length > 0);
  const anchor = brandVisible ? brand : title;
  const anchorName = brandVisible ? 'logo' : 'title';
  const lastButton = buttons.at(-1);
  const heroBox = box(hero);
  const copyBox = box(copy);
  const mediaBox = box(media);
  const imageBox = box(image);
  const heroStyle = getComputedStyle(hero);
  const tracks = heroStyle.gridTemplateColumns.split(' ').map(value => parseFloat(value)).filter(Number.isFinite);
  const mediaTrack = tracks.length > 1 ? tracks[1] : null;
  const contentRight = heroBox.right - parseFloat(heroStyle.borderRightWidth) - parseFloat(heroStyle.paddingRight);
  const contentLeft = heroBox.left + parseFloat(heroStyle.borderLeftWidth) + parseFloat(heroStyle.paddingLeft);

  // Text must wrap inside its own container: no line may cross the content box, no clipping.
  const textIssues = [];
  for (const element of document.querySelectorAll(
    '.gym-stack > .hero h1, .gym-stack > .hero .hero-lead, .gym-stack > .hero .hero-subtitle, .gym-stack > .hero .hero-meta, .gym-stack > .hero .action')) {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    const left = rect.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
    const right = rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
    const range = document.createRange();
    range.selectNodeContents(element);
    const lines = [...range.getClientRects()].filter(line => line.width > 1 && line.height > 1);
    if (!lines.length) continue;
    const escaped = lines.filter(line => line.left < left - 1 || line.right > right + 1);
    const clipped = (style.overflowY !== 'visible' || style.overflowX !== 'visible')
      && (element.scrollHeight > element.clientHeight + 1 || element.scrollWidth > element.clientWidth + 1);
    if (escaped.length || clipped) {
      textIssues.push(`${element.className || element.tagName}: escaped=${escaped.length} clipped=${clipped}`);
    }
  }

  const order = narrow
    ? mediaBox.bottom <= copyBox.top && close(mediaBox.left, copyBox.left) && close(mediaBox.right, copyBox.right)
    : copyBox.right <= mediaBox.left + 1
      && Math.min(mediaBox.bottom, copyBox.bottom) > Math.max(mediaBox.top, copyBox.top);

  return {
    narrow,
    anchorName,
    topDelta: anchor ? anchor.getBoundingClientRect().top - mediaBox.top : null,
    bottomDelta: lastButton ? lastButton.getBoundingClientRect().bottom - mediaBox.bottom : null,
    mediaWidth: mediaBox.width,
    mediaTrack,
    mediaRightDelta: mediaBox.right - contentRight,
    mediaLeftDelta: mediaBox.left - contentLeft,
    mediaOverflowsColumn: mediaTrack !== null && mediaBox.width > mediaTrack + 1,
    mediaOutsideCard: mediaBox.right > contentRight + 1 || mediaBox.left < contentLeft - 1,
    order,
    textIssues,
    buttons: buttons.length,
    topAnchorAligned: anchor ? Math.abs(anchor.getBoundingClientRect().top - mediaBox.top) <= 1 : false,
    bottomAnchorAligned: lastButton ? Math.abs(lastButton.getBoundingClientRect().bottom - mediaBox.bottom) <= 1 : false,
    copyTallerThanMedia: copyBox.height > mediaBox.height + 1,
    copyBottomAligned: lastButton ? close(lastButton.getBoundingClientRect().bottom, copyBox.bottom) : false,
    photoUncropped: image.complete && image.naturalWidth > 0
      && close(imageBox.height, imageBox.width * image.naturalHeight / image.naturalWidth)
      && close(imageBox.height, mediaBox.height),
    mediaInsideCard: !(mediaTrack !== null && mediaBox.width > mediaTrack + 1)
      && mediaBox.right <= contentRight + 1 && mediaBox.left >= contentLeft - 1,
  };
}

export function inspectPage(spec) {
  const checks = [];
  const record = (check, count, failures = []) => checks.push({
    check, status: count === 0 ? 'not_run' : failures.length ? 'failed' : 'passed', count, failures,
  });
  const check = (name, condition, message) => record(name, 1, condition ? [] : [message]);
  const visible = element => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden';
  };
  const targets = selector => [...document.querySelectorAll(selector)].filter(visible);
  const inspect = (name, selector, visit) => {
    const elements = targets(selector);
    if (!elements.length) {
      record(name, 0, [`MissingRequiredTarget: ${selector}`]);
      return;
    }
    record(name, elements.length, elements.flatMap(visit));
  };
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  check('viewport', innerWidth === spec.width, `Expected ${spec.width}, got ${innerWidth}`);
  check('systemTheme', dark === (spec.theme === 'dark'), `Incorrect system theme: ${dark}`);
  check('documentWidth', root.scrollWidth <= root.clientWidth,
    `DocHorizontalOverflow: scrollWidth=${root.scrollWidth}, clientWidth=${root.clientWidth}`);

  for (const selector of spec.required) inspect('required ' + selector, selector, () => []);
  if (spec.passthrough) {
    inspect('contrast standalone text', 'main h1, main p, main .badge', element => {
      const style = getComputedStyle(element);
      const background = element.matches('.badge') ? style.backgroundColor : getComputedStyle(document.body).backgroundColor;
      const ratio = contrastRatio(style.color, background);
      const min = element.matches('h1') ? 3 : 4.5;
      return ratio >= min ? [] : [`ContrastRatio: ${element.tagName}=${ratio.toFixed(3)} < ${min}`];
    });
    return checks;
  }

  check('renderedTheme', root.dataset.theme === spec.theme && getComputedStyle(root).colorScheme === spec.theme,
    `Incorrect rendered theme: ${root.dataset.theme}`);

  const narrow = spec.width < 640;
  const gutter = narrow ? 12 : 24;
  const padding = narrow ? 8 : 16;
  const rem = parseFloat(getComputedStyle(root).fontSize);
  const headerSelector = 'header .shell';
  const mainSelector = spec.home ? 'main .home-shell' : spec.article ? 'main .article-shell' : 'main .shell';
  const close = (actual, expected) => Math.abs(actual - expected) <= 1;
  const shellEdges = element => {
    const { left, right } = element.getBoundingClientRect();
    return [left, root.clientWidth - right];
  };
  const checkGutter = (name, selector, maxWidth) => {
    const expected = Math.max(gutter, (root.clientWidth - maxWidth) / 2);
    inspect(name, selector, element => {
      const edges = shellEdges(element);
      return edges.every(edge => close(edge, expected)) ? [] :
        [`${selector}: expected ${expected}px on each side, got ${edges.join(' / ')}px`];
    });
  };
  checkGutter('responsiveHeaderGutter', headerSelector, 76 * rem);
  checkGutter('responsiveMainGutter', mainSelector, (spec.article ? 56 : 76) * rem);
  if (!spec.article || root.clientWidth <= 56 * rem + 2 * gutter) {
    const headers = targets(headerSelector);
    const mains = targets(mainSelector);
    const failures = headers.flatMap(header => mains.flatMap(main => {
      const headerEdges = shellEdges(header);
      const mainEdges = shellEdges(main);
      return headerEdges.every((edge, index) => close(edge, mainEdges[index])) ? [] :
        [`Header edges ${headerEdges.join(' / ')}px differ from main edges ${mainEdges.join(' / ')}px`];
    }));
    record('responsiveShellAlignment', headers.length * mains.length, failures);
  }

  const cardSelector = narrow
    ? 'main :is(.content-card, .hero, .prose, .dimension-card, .app-card, .app-hero, .app-feature, .app-quote, .related-apps, .product-media .image-lightbox-trigger)'
    : 'main :is(.content-card, .dimension-card, .app-card):not(.prose)';
  if (narrow || (!spec.article && !spec.legacyApp) || targets(cardSelector).length) {
    inspect('responsiveCardPadding', cardSelector, element => {
      const { paddingLeft, paddingRight } = getComputedStyle(element);
      return [paddingLeft, paddingRight].every(side => close(parseFloat(side), padding)) ? [] :
        [`${element.className}: expected ${padding}px on each side, got ${paddingLeft} / ${paddingRight}`];
    });
  }

  if (spec.sectionHeaders !== undefined) {
    const stackGap = spec.width < 640 ? 28 : 32;
    inspect('sectionStackGap', ':is(.amos-time, .amos-v133) main .page-stack', stack => {
      const gap = parseFloat(getComputedStyle(stack).rowGap);
      return gap === stackGap ? [] : [`Expected module gap ${stackGap}px, got ${gap}px`];
    });

    const headers = targets(':is(.amos-time, .amos-v133) main .section-header');
    const hasContent = element => {
      if (!visible(element) || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
      const mediaOrControl = 'img, svg, video, audio, canvas, iframe, input, select, textarea';
      return element.innerText?.trim() || element.matches(mediaOrControl)
        || [...element.querySelectorAll(mediaOrControl)].some(node =>
          visible(node) && node.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    };
    const failures = [];
    if (headers.length < spec.sectionHeaders) {
      failures.push(`Expected at least ${spec.sectionHeaders} visible section headers, got ${headers.length}`);
    }
    for (const header of headers) {
      const title = header.querySelector('h2, h3')?.textContent ?? header.textContent.trim();
      let content = header.nextElementSibling;
      while (content && !hasContent(content)) content = content.nextElementSibling;
      if (!content) {
        failures.push(`${title}: missing visible content after section header`);
        continue;
      }
      const stack = header.closest('.page-stack');
      const maximum = stack ? parseFloat(getComputedStyle(stack).rowGap) : NaN;
      const gap = content.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
      const withinRange = gap >= 6 && gap <= maximum;
      if (!withinRange || (spec.home && gap !== 15)) {
        failures.push(`${title}: ${gap}px from header to content, expected ${spec.home ? '15px' : `6–${maximum}px`}`);
      }
    }
    check('sectionHeaderGap', failures.length === 0, failures.join(' · '));
  }

  function groupRows(elements) {
    const rows = [];
    for (const element of elements) {
      const rect = element.getBoundingClientRect();
      const row = rows.find(group => Math.abs(group.top - rect.top) <= 1 ||
        Math.min(group.bottom, rect.bottom) - Math.max(group.top, rect.top) >
          Math.min(group.bottom - group.top, rect.height) / 2);
      if (row) row.heights.push(rect.height);
      else rows.push({ top: rect.top, bottom: rect.bottom, heights: [rect.height] });
    }
    return rows;
  }

  function checkGroups(groups, name, minItems, select) {
    for (const selector of groups) {
      inspect(name + ' ' + selector, selector, (group, index) => {
        const items = select(group).filter(visible);
        if (items.length < minItems) return [`MissingRequiredTarget: ${selector}[${index}] items=${items.length}`];
        const rows = groupRows(items);
        const failures = [];
        for (const { heights } of rows) {
          const diff = Math.max(...heights) - Math.min(...heights);
          if (diff > 1) failures.push(`${name}: ${selector}[${index}] row heights ${heights.join(', ')}`);
        }
        if (name === 'UnequalGridRowHeight' && spec.width >= 768 && !rows.some(row => row.heights.length > 1)) {
          failures.push(`Expected a multi-item row in ${selector}[${index}]`);
        }
        return failures;
      });
    }
  }

  checkGroups(spec.grids, 'UnequalGridRowHeight', 2, group => [...group.children]);
  const controls = spec.controls ?? '.button';
  checkGroups(spec.toolbars, 'ControlHeightMismatch', 1,
    group => [...group.querySelectorAll(controls)]);

  inspect('fullRow', '[data-full-row]', element => {
    const parent = element.parentElement;
    const style = getComputedStyle(parent);
    const width = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const actual = element.getBoundingClientRect().width;
    return Math.abs(width - actual) <= 2 ? [] : [`FullRowViolation: expected ${width}, got ${actual}`];
  });

  inspect('singleLineControls', controls, element => {
    const style = getComputedStyle(element);
    const range = document.createRange();
    range.selectNodeContents(element);
    const textRects = [...range.getClientRects()]
      .filter(rect => rect.width > 1 && rect.height > 1);
    const lineHeights = textRects.map(rect => rect.top);
    const wrapped = lineHeights.length > 1 && Math.max(...lineHeights) - Math.min(...lineHeights) > 3;
    return !wrapped && style.whiteSpace === 'nowrap' && element.scrollWidth <= element.clientWidth + 1
      && element.scrollHeight <= element.clientHeight + 1 ? [] :
      [`WrappedOrClippedControl: ${element.textContent.trim()}`];
  });

  if (spec.width < 640) {
    const selector = `${controls}, ${spec.disclosureControls ?? '.faq summary'}`;
    inspect('touchTargets', selector, element => {
      const { width, height } = element.getBoundingClientRect();
      return width >= 32 && height >= 32 ? [] :
        [`SmallTouchTarget: ${element.textContent.trim()} is ${width}×${height}`];
    });
  }

  if (spec.home) {
    inspect('homepage action hit areas', '#bloc-2 .action', element => {
      const { width, height } = element.getBoundingClientRect();
      const font = getComputedStyle(element).fontSize;
      const expectedFont = getComputedStyle(element).getPropertyValue('--fs-button-label').trim();
      return width >= 44 && height >= 44 && font === expectedFont ? [] :
        [`${element.textContent}: ${width}×${height}, font ${font}, expected at least 44×44 and ${expectedFont}`];
    });
  }

  inspect('ctaHit', '[data-primary]', element => {
    element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const x = (Math.max(0, left) + Math.min(innerWidth, right)) / 2;
    const y = (Math.max(0, top) + Math.min(innerHeight, bottom)) / 2;
    const hit = document.elementFromPoint(x, y);
    return hit && element.contains(hit) ? [] : [`ObstructedCTA: ${element.textContent.trim()}`];
  });

  function luminance(color) {
    const channels = color.match(/[\d.]+/g).slice(0, 3).map(channel => {
      const value = Number(channel) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  }
  function contrastRatio(front, back) {
    const values = [front, back].map(luminance).sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  }
  const style = getComputedStyle(root);
  const color = key => style.getPropertyValue('--' + key).trim();
  function rgb(value) {
    const hex = value.slice(1);
    return 'rgb(' + hex.match(/../g).map(pair => parseInt(pair, 16)).join(', ') + ')';
  }
  for (const [front, back, min] of [
    ['surface', 'canvas', 1.075], ['border', 'surface', 1.13],
    ['text', 'surface', 4.5], ['text', 'canvas', 4.5],
    ['muted', 'surface', 4.4], ['muted', 'canvas', 4.4],
    ['accent', 'surface', 4.5], ['accent', 'canvas', 4.5], ['accent', 'wash', 4.5],
    ['on-button', 'button', 4.5], ['on-button-hover', 'button-hover', 4.5], ['text', 'surface', 7],
    ['hud-text', 'hud-bg', 7],
  ]) {
    const ratio = contrastRatio(rgb(color(front)), rgb(color(back)));
    check(`contrast ${front}/${back} ≥ ${min}`, ratio >= min,
      `ContrastRatio: ${front}/${back}=${ratio.toFixed(3)} < ${min}`);
  }

  inspect('readableText', 'h1, h2, h3, h4, p, a, button, summary, dt, dd, th, td, li, figcaption, span',
    element => !element.textContent.trim() || parseFloat(getComputedStyle(element).fontSize) >= 11
      ? [] : [`SmallText: ${element.textContent.trim()}`]);

  return checks;
}
