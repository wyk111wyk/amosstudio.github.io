import { blogUrl, escapeHtml, image } from './html.mjs';
import { quoteBlock } from './quote-block.mjs';

const social = 'https://www.xiaohongshu.com/user/profile/604e0e3c0000000001001333?xhsshare=CopyLink&appuid=604e0e3c0000000001001333&apptime=1730450557&share_id=b0eb0aaa1b5a4fffac956d2dc49f786c';
const newTab = 'target="_blank" rel="noopener"';

export function footer(prefix, { home = false, quote } = {}) {
  return `<footer class="site-footer" data-site-footer${home ? ' id="about"' : ''}>
    <div class="footer-shell">${quote ? '\n      ' + quoteBlock({ ...quote, className: 'footer-quote' }) : ''}
      <div class="footer-main">
        ${image(prefix, 'Logo-White.webp', 'Logo White', { width: 160, height: 33 })}
        <nav aria-label="关于">
          <h2>关于</h2>
          <a href="${prefix}index.html">${home ? '团队' : 'Amos Studio'}</a>
          <a href="${home ? '#' : prefix + 'index.html#'}app-lists">产品</a>
          ${home ? '' : `<a href="${blogUrl}">博客</a>`}
        </nav>
        <nav aria-label="条款">
          <h2>条款</h2>
          <a href="${prefix}amosgym-memberdeal.html"${home ? ' ' + newTab : ''}>AK23会员协议</a>
          <a href="${prefix}amosgym-privacydeal.html">${home ? '隐私条款' : 'AK23隐私条款'}</a>
          <a href="${prefix}amosgym-actiondeal.html">AK23会员行为守则</a>
        </nav>
        <nav aria-label="联系我们">
          <h2>联系我们</h2>
          <div class="footer-social">
            <a href="${escapeHtml(social)}"${home ? ' ' + newTab : ''} aria-label="小红书">
              ${image(prefix, 'Xiaohongshu.webp', 'Xiaohongshu', { width: 20, height: 20 })}
            </a>
            <a href="https://github.com/wyk111wyk"${home ? ' ' + newTab : ''} aria-label="GitHub"><span class="footer-icon footer-icon-github" aria-hidden="true"></span></a>
            <a href="mailto:wyk111wyk@me.com" aria-label="${home ? '电子邮件' : '联系工作室'}"><span class="footer-icon footer-icon-envelope" aria-hidden="true"></span></a>
          </div>
        </nav>
      </div>
      ${quote ? '' : '\n      '}<div class="footer-legal">
        <p>Copyright © 2021-${home ? '2025' : '2026'} Amos系列应用介绍</p>
        <a href="https://beian.miit.gov.cn"${home ? ' ' + newTab : ''}>浙ICP备2023033227号-6</a>
        <a href="https://beian.mps.gov.cn/#/query/webSearch?code=33068102000965"${home ? ' target="_blank" rel="noreferrer"' : ''}>浙公网安备33068102000965</a>
      </div>
    </div>
  </footer>`;
}
