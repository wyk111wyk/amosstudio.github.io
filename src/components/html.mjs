export const siteUrl = 'https://www.amosstudio.com.cn';
export const blogUrl = 'https://blog.amosstudio.com.cn/';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

export function asset(prefix, file) {
  return prefix + 'img/' + encodeURIComponent(file);
}

export function image(prefix, file, alt, { width, height, eager = false } = {}) {
  const dimensions = width && height ? ` width="${width}" height="${height}"` : '';
  return `<img src="${asset(prefix, file)}" alt="${escapeHtml(alt)}"${dimensions}${eager ? '' : ' loading="lazy"'} decoding="async">`;
}

export function textWithBreaks(text) {
  return escapeHtml(text).replaceAll('\n', '<br>');
}
