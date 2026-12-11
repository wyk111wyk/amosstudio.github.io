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

const hud = document.querySelector('.site-hud');
const hudMessage = hud.querySelector('span');
let hudTimer;
let latestCopy;

function hideSiteHud() {
  clearTimeout(hudTimer);
  hud.hidden = true;
  hudMessage.textContent = '';
}

export function showSiteHud(message, { duration = 2400, kind = 'success' } = {}) {
  clearTimeout(hudTimer);
  hud.dataset.kind = kind;
  hud.hidden = false;
  hudMessage.textContent = message;
  hudTimer = setTimeout(hideSiteHud, duration);
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !event.isComposing) {
    latestCopy = undefined;
    hideSiteHud();
  }
});

export async function copyToClipboard(text, label, trigger, manualText = text) {
  const request = Symbol();
  latestCopy = request;
  let copied = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    if (latestCopy !== request) return;
    copied = false;
    try {
      copied = copyWithSelection(text, trigger);
    } catch {}
  }
  if (latestCopy !== request) return;
  if (copied) showSiteHud('已复制：' + label);
  else showSiteHud('可手动复制：' + manualText, { duration: 4500, kind: 'notice' });
  return copied;
}

for (const trigger of document.querySelectorAll('[data-copy]:not(.button-copy)')) {
  trigger.addEventListener('click', () => copyToClipboard(trigger.dataset.copy, trigger.dataset.copyLabel, trigger));
}
