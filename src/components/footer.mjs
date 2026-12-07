import { blogUrl } from './html.mjs';

export const policies = [
  { path: 'amosgym-memberdeal.html', title: 'AK23会员协议' },
  { path: 'amosgym-actiondeal.html', title: 'AK23会员行为守则' },
  { path: 'amosgym-privacydeal.html', title: 'AK23隐私条款' },
];

export function footer(prefix) {
  return `<footer class="site-footer">
    <div class="shell">
      <div class="footer-main">
        <a class="footer-brand" href="${prefix}index.html">Amos Studio</a>
        <nav aria-label="协议与工作室链接">
          ${policies.map(({ path, title }) => `<a href="${prefix}${path}">${title}</a>`).join('')}
          <a href="${blogUrl}">博客</a>
          <a href="https://github.com/wyk111wyk">GitHub</a>
          <a href="https://www.xiaohongshu.com/user/profile/604e0e3c0000000001001333?xhsshare=CopyLink&amp;appuid=604e0e3c0000000001001333&amp;apptime=1730450557&amp;share_id=b0eb0aaa1b5a4fffac956d2dc49f786c">小红书</a>
          <a href="mailto:wyk111wyk@me.com">联系工作室</a>
        </nav>
      </div>
      <div class="footer-legal">
        <span>Copyright © 2021-2026 Amos系列应用介绍</span>
        <a href="https://beian.miit.gov.cn">浙ICP备2023033227号-6</a>
        <a href="https://beian.mps.gov.cn/#/query/webSearch?code=33068102000965">浙公网安备33068102000965</a>
      </div>
    </div>
  </footer>`;
}
