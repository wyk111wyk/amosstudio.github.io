import { copyToClipboard } from './site.mjs';
import './studio-v133-interactions.mjs';

for (const copy of document.querySelectorAll('.button-copy')) {
  let timer;
  copy.addEventListener('click', async () => {
    if (!await copyToClipboard(copy.dataset.copy, copy.dataset.copyLabel, copy)) return;
    clearTimeout(timer);
    copy.classList.add('is-copied');
    timer = setTimeout(() => copy.classList.remove('is-copied'), 2400);
  });
}
