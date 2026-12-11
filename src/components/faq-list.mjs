import { escapeHtml, textWithBreaks } from './html.mjs';
import { detailAccordion } from './detail-accordion.mjs';

export function faqList(questions, { standard = false } = {}) {
  return `<div class="faq${standard ? ' faq-standard' : ''}">${questions.map(({ question, answer }) => detailAccordion({
    summary: escapeHtml(question),
    content: `<p>${textWithBreaks(answer)}</p>`,
  })).join('')}</div>`;
}
