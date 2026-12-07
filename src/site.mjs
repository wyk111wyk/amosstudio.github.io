const root = document.documentElement;
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const themeToggle = document.querySelector('.theme-toggle');
const menu = document.querySelector('.nav-menu');
let chosenTheme;

try {
  chosenTheme = localStorage.getItem('amos-theme');
} catch {}

function syncTheme() {
  root.dataset.theme = chosenTheme === 'light' || chosenTheme === 'dark'
    ? chosenTheme : systemTheme.matches ? 'dark' : 'light';
  const dark = root.dataset.theme === 'dark';
  const label = dark ? '当前深色，切换浅色主题' : '当前浅色，切换深色主题';
  themeToggle.setAttribute('aria-label', label);
  themeToggle.title = label;
}

themeToggle.addEventListener('click', () => {
  chosenTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('amos-theme', chosenTheme);
  } catch {}
  syncTheme();
});
systemTheme.addEventListener('change', syncTheme);
syncTheme();

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing || !menu.open) return;
  event.preventDefault();
  menu.open = false;
  menu.querySelector('summary').focus();
});

document.addEventListener('click', event => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});

function copyWithSelection(text, trigger) {
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position: fixed; inset-block-start: 0; inset-inline-start: 0; opacity: 0;';
  document.body.append(field);
  try {
    field.select();
    field.setSelectionRange(0, field.value.length);
    return document.execCommand('copy');
  } finally {
    field.remove();
    trigger.focus({ preventScroll: true });
  }
}

for (const trigger of document.querySelectorAll('[data-copy]')) {
  const copyStatus = trigger.closest('.entry-card').querySelector('.copy-status');
  trigger.addEventListener('click', async () => {
    const text = trigger.dataset.copy;
    copyStatus.textContent = '';
    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = '复制成功';
    } catch {
      let copied = false;
      try {
        copied = copyWithSelection(text, trigger);
      } catch {}
      copyStatus.textContent = copied ? '复制成功' : '可手动复制 ' + text;
    }
  });
}
