export function detailAccordion({ summary, content, className = '', fullRow = false }) {
  return `<details class="card${className ? ' ' + className : ''}"${fullRow ? ' data-full-row' : ''}>
    <summary>${summary}</summary>${content}
  </details>`;
}
