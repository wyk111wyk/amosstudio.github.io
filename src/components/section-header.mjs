import { textWithBreaks } from './html.mjs';

export function sectionHeader(title, { subtitle, action, standard = false } = {}) {
  const heading = `<h2>${textWithBreaks(title)}</h2>`;
  return `<header class="section-header${standard ? ' section-header-standard' : ''}">
    ${action ? `<div class="section-title-row">${heading}<div class="actions" data-toolbar>${action}</div></div>` : heading}
    ${subtitle ? `<p class="section-subtitle muted">${textWithBreaks(subtitle)}</p>` : ''}
  </header>`;
}
