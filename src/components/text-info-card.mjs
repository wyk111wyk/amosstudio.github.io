import { escapeHtml } from './html.mjs';

export function textInfoCard({ variant, title, body, illustration, actions, id }) {
  const fullRow = variant === 'full-row-note';
  const tag = fullRow ? 'section' : 'article';
  const heading = fullRow ? 'h2' : 'h3';
  const titleMarkup = title ? `<${heading} class="content-card-title">${escapeHtml(title)}</${heading}>` : '';
  const headingRow = illustration || titleMarkup
    ? `<div class="text-info-heading">${illustration ?? ''}${titleMarkup}</div>` : '';
  return `<${tag} class="card content-card text-info-card"${id ? ` id="${id}"` : ''} data-component="TextInfoCard" data-variant="${variant}"${fullRow ? ' data-full-row' : ''}>
      ${headingRow}
      ${body ? `<div class="content-card-body">${body}</div>` : ''}
      ${actions ? `<div class="actions" data-toolbar>${actions}</div>` : ''}
    </${tag}>`;
}
