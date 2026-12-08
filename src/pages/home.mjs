import { blogUrl, escapeHtml, image } from '../components/html.mjs';

const platformFeatures = [
  ['横竖屏切换', '根据 iPad 和大屏 iPhone 的使用场景，调整横竖屏的内容布局。', '1815848-200.webp'],
  ['桌面小组件', '从手表到电脑，在桌面查看最新状态并打开相关应用。', 'widgetkit-og.webp'],
  ['快捷指令', '用 Siri 和快捷指令调用应用功能，让重复操作更便捷。', 'icons8-shortcuts 2.webp'],
  ['白天与黑夜主题', '配合不同光线环境，使用清晰易读的浅色和深色界面。', 'theme.webp'],
];

function appCard(app) {
  const icon = image('./', app.icon, app.name + '图标', { width: 72, height: 72 });
  const title = escapeHtml(app.name);
  return `<article class="card app-card"${app.id ? ` id="${escapeHtml(app.id)}"` : ''}>
    ${app.path ? `<a class="app-icon" href="./${escapeHtml(app.path)}" aria-label="${title}详情">${icon}</a>` : `<div class="app-icon">${icon}</div>`}
    <h3>${title}</h3>
    ${app.text.map(text => `<p class="muted">${escapeHtml(text)}</p>`).join('')}
    ${app.download ? `<a class="download-badge" href="${escapeHtml(app.download)}" aria-label="在 App Store 下载${title}">${image('./', 'appstore button.webp', 'App Store 下载', { width: 109, height: 36 })}</a>` : ''}
    ${app.badge ? `<div class="download-badge">${image('./', app.badge, 'TestFlight', { width: 109, height: 36 })}</div>` : ''}
  </article>`;
}

export function homePage(groups) {
  return `<div class="shell page-stack">
    <section class="studio-hero card" data-full-row>
      <div class="studio-hero-content">
        <p class="eyebrow">Amos Studio</p>
        <h1>用 App 解决<br>生活中的<span>小问题</span></h1>
        <p class="lead">为 Apple 设备制作时间管理、阅读和日常工具，也在诸暨经营一家自助健身房。</p>
        <div class="actions" data-toolbar>
          <a class="button button-primary" href="#applist-title" data-primary>查看所有应用</a>
          <a class="button" href="${blogUrl}">Blog 日志</a>
        </div>
      </div>
      <div class="studio-hero-media">
        ${image('./', 'Banner-big.webp', '', { eager: true })}
      </div>
    </section>
    <section aria-label="探索 Amos Studio" class="grid" data-grid="studio-focus">
      <article class="card studio-note">
        <h2>AK23 自助健身房</h2>
        <p>认识诸暨的自助训练空间，了解入馆方式与科学训练。</p>
        <div class="actions">
          <a class="button" href="./amosgym/amosgym.html">认识 AK23</a>
          <a class="button" href="./amosgym/amosgym-assessment.html">开始 L1–L6 自测</a>
        </div>
      </article>
      <article class="card studio-note">
        <h2>Apple 原生软件作品</h2>
        <p>从时间记录到诗词阅读，探索为日常使用设计的工具。</p>
        <div class="actions"><a class="button" href="#applist-title">浏览应用</a></div>
      </article>
    </section>
    <section class="page-stack" aria-labelledby="applist-title">
      <h2 id="applist-title" class="section-title">应用一览</h2>
      ${groups.map((group, index) => `<section class="app-group" aria-labelledby="app-group-${index}">
        <div class="section-header">
          <h3 id="app-group-${index}">${escapeHtml(group.name)}</h3>
          <p class="muted">${escapeHtml(group.description)}</p>
        </div>
        <div class="grid${group.apps.length !== 2 ? ' grid-three' : ''}" data-grid="apps">${group.apps.map(appCard).join('')}</div>
      </section>`).join('')}
    </section>
    <section class="card studio-note" data-full-row>
      <h2>工作室博客</h2>
      <p>阅读应用开发记录、产品故事和工作室近况。</p>
      <div class="actions"><a class="button" href="${blogUrl}">阅读博客</a></div>
    </section>
    <section>
      <div class="section-header">
        <h2>专注于 Apple 全平台</h2>
        <p class="muted">我们的应用结合 macOS、iPadOS、iOS、watchOS 和 HomePod 的设备特性，采用接近原生的设计。</p>
      </div>
      <div class="grid grid-four" data-grid="platform">${platformFeatures.map(([title, copy, icon]) => `<article class="card studio-note">
        ${image('./', icon, '', { width: 46, height: 46 })}<h3>${title}</h3><p>${copy}</p>
      </article>`).join('')}</div>
    </section>
  </div>`;
}
