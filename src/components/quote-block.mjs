import { escapeHtml, textWithBreaks } from './html.mjs';

export function quoteBlock({ text, author, className = 'quote-block', messageId, authorId }) {
  return `<figure id="quote" class="${className}">
      <blockquote${messageId ? ` id="${messageId}"` : ''}>${textWithBreaks(text)}</blockquote>
      <figcaption${authorId ? ` id="${authorId}"` : ''}>${escapeHtml(author)}</figcaption>
    </figure>`;
}
