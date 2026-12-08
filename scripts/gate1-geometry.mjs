// Serialized by Playwright. Keep browser-only helpers inside this function.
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
  checkGroups(spec.toolbars, 'ControlHeightMismatch', 1,
    group => [...group.querySelectorAll('.button')]);

  inspect('fullRow', '[data-full-row]', element => {
    const parent = element.parentElement;
    const style = getComputedStyle(parent);
    const width = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const actual = element.getBoundingClientRect().width;
    return Math.abs(width - actual) <= 2 ? [] : [`FullRowViolation: expected ${width}, got ${actual}`];
  });

  inspect('singleLineControls', '.button', element => {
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
    const selector = '.button, .faq summary';
    inspect('touchTargets', selector, element => {
      const { width, height } = element.getBoundingClientRect();
      return width >= 32 && height >= 32 ? [] :
        [`SmallTouchTarget: ${element.textContent.trim()} is ${width}×${height}`];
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
