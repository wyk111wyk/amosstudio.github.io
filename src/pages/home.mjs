import { blogUrl, escapeHtml, image } from '../components/html.mjs';
import { quoteBlock } from '../components/quote-block.mjs';
import { actionButtonGroup, sectionHeading } from '../components/studio-v133.mjs';

const amosCar = 'https://amosstudio.com.cn/amoscar/amoscar.html';
const amosTime = './amostime/amostime.html';
const gym = './amosgym/amosgym.html';
const review = './amosreview.html';
const storeBadgeAlt = '337 3379411_appstore-badge-app-store-logo-white';

export const homeNavigation = { items: [
  { href: amosCar, name: 'Amos特电车' },
  { href: gym, name: 'AK23运动馆' },
  { href: amosTime, name: 'Amos时间志' },
  { href: review, name: 'Amos评论集' },
  { href: './index.html', name: 'Amos查海拔' },
] };

const platforms = [
  ['macOS', 'macbook pro 16.webp', 'macbook%20pro%2016', 263, 158],
  ['iPadOS', 'iPad Air.webp', 'iPad%20Air', 137, 189],
  ['iOS', 'iphone 12 max.webp', 'iphone%2012%20max', 150, 150],
  ['watchOS', 'apple watch 6.webp', 'apple%20watch%206', 76, 130],
  ['HomePod', 'HomePod.webp', 'HomePod', 151, 145],
];

const features = [
  [
    ['横竖屏切换', '尤其在iPad和大屏iPhone上，用户喜欢横屏使用这些设备。而且横竖屏显示的内容布局应该有所不同，需要重新根据场景进行设计。', '1815848-200.webp', '1815848 200'],
    ['新款小组件', '从手表到电脑，在桌面上都可以放置样式统一设计精美的小组件，用来展示最新和最重要的应用状态，并成为用户打开应用的最佳入口。', 'widgetkit-og.webp', 'widgetkit og'],
  ],
  [
    ['快捷指令支持', '我们对自动化的探索从未止步，幸好苹果就全平台内置了快捷指令。但需要应用本身做大量的适配，才能够进行更深层的功能调用。利用Siri完成复杂的工作。', 'icons8-shortcuts 2.webp', 'icons8 shortcuts%202'],
    ['白天/黑夜主题', '随着屏幕技术的进步，在暗光环境下应用可以通过采用暗色背景和高对比度的主题，来减轻眼睛的负担。大到整个背景，小到一个组件，用心才会和谐。', 'theme.webp', 'theme'],
  ],
];

const groups = [
  {
    title: '已上线应用', intro: '用户可以在App Store搜索下载',
    apps: [
      { title: 'Amos特电车', icon: 'AmosTesla.webp', alt: 'icon_AmosCar', href: amosCar,
        copy: '用现代的方式查看车辆信息', store: 'https://apps.apple.com/us/app/amoscar-for-tesla/id1548183212' },
      { title: 'AK23运动馆', icon: 'AmosGym.webp', alt: 'icon_AmosGym', href: gym,
        copy: '自助专业级运动馆', store: 'https://apps.apple.com/us/app/ak23%E8%BF%90%E5%8A%A8%E9%A6%86/id6443551105' },
      { title: 'Amos时间志', icon: 'icon_AmosTime.webp', alt: 'icon_AmosTime', href: amosTime,
        copy: '时间管理者的全能工具箱', status: '二代正在制作中' },
      { title: 'Amos诗词', icon: 'AmosPoem.webp', alt: 'icon_AmosElevation', href: './amospoem.html',
        copy: '现代化的诗词阅读体验', store: 'https://apps.apple.com/us/app/amos%E8%AF%97%E6%AD%8C/id6743143437', newTab: true },
    ],
  },
  {
    title: '测试中应用', intro: '以下应用已接近开发完成，除内测应用外，用户可下载TestFlight进行体验',
    apps: [
      { title: 'Amos朗读者', icon: 'AmosVoice.webp', alt: 'icon_AmosVoice', href: './simple-amosvoice.html',
        copy: '神经网络驱动的文字转语音', badge: 'TestFlight.webp', status: '即将上线' },
      { title: 'Amos助理', icon: 'AmosChat.webp', alt: 'icon_AmosChat', copy: '让人工智能从概念到实用', status: '即将上线' },
    ],
  },
  {
    title: '实验性应用', intro: '工作室偶发的创意或者用来验证想法、技术的实验性质应用，暂无上架打算。\n感兴趣的用户可以发邮件沟通询问，也可以在Github提出技术探讨。',
    apps: [
      { title: 'Amos查海拔', icon: 'AmosElevation.webp', alt: 'icon_AmosElevation', copy: '查询地图上任意点的海拔', id: 'amos-elevation' },
      { title: 'Amos评论集', icon: 'icon_AmosReviews.webp', alt: 'icon_AmosReviews', href: review, copy: '小组件查看AppStore的用户评论' },
      { title: 'Amos记分板', icon: 'AmosScoreboard.webp', alt: 'icon_AmosTime', href: amosTime, copy: '实时查看NBA赛程和比分' },
      { title: 'Amos背单词', icon: 'AmosMemory_light.webp', alt: 'icon_AmosTime', copy: '真正的掌握每一个单词' },
      { title: 'Amos时间志2', icon: 'AmosTime2.webp', alt: 'icon_AmosElevation', copy: '最好用的时间管理应用正在进化' },
      { title: 'Amos小组件', icon: 'AmosShortcut.webp', alt: 'icon_AmosElevation', copy: '小组件查看运动相关图表' },
    ],
  },
];

const blank = 'target="_blank" rel="noopener"';
const icon = name => `<span class="home-symbol home-symbol-${name}" aria-hidden="true"></span>`;

function featureItem([title, copy, file, alt], copyFirst) {
  const photo = image('./', file, alt, { width: 106, height: 106 });
  const text = `<div><h3>${title}</h3><p>${copy}</p></div>`;
  return `<article>${copyFirst ? text + photo : photo + text}</article>`;
}

function appCard(app) {
  const photo = image('./', app.icon, app.alt, { width: 245, height: 245 });
  const badge = (app.store || app.badge)
    ? image('./', app.badge ?? 'appstore button.webp', storeBadgeAlt, { width: 263, height: 87 })
    : '';
  return `<article class="card app-card"${app.id ? ` id="${app.id}"` : ''}>
    ${app.href ? `<a class="app-icon" href="${app.href}" aria-label="${escapeHtml(app.title)}">${photo}</a>` : `<div class="app-icon">${photo}</div>`}
    <h3>${escapeHtml(app.title)}</h3>
    <p>${escapeHtml(app.copy)}</p>
    ${app.store ? `<a class="download-badge" href="${app.store}"${app.newTab ? ` ${blank}` : ''} aria-label="在 App Store 下载${escapeHtml(app.title)}">${badge}</a>` : badge ? `<div class="download-badge">${badge}</div>` : ''}
    ${app.status ? `<p>${escapeHtml(app.status)}</p>` : ''}
  </article>`;
}

export function homePage() {
  return `<section class="studio-hero home-hero" id="title" aria-labelledby="home-title" data-full-row>
    <picture>
      <source media="(max-width: 767px)" srcset="./img/Banner-medium.webp" width="2240" height="1646">
      ${image('./', 'Banner-big.webp', 'TitleImage', { width: 2240, height: 975, eager: true })}
    </picture>
    <h1 id="home-title"><span>用App解决生活中的</span><strong>『小问题』</strong></h1>
    <p>从时间管理到车辆操控，从工作学习到家人交往，生活中有许多小事，在科技蓬勃发展的如今却并没有因此而变得更便捷。大公司和雄心勃勃的创业者们用复杂的商业模型计算着下一片蓝海，但我们却只希望用科技去解决生活中的『小问题』。<br>让重复的行为更便捷一些，让手中的设备更智能一些，让每一天都更加舒心一些。</p>
  </section>
  <div class="home-shell page-stack">
    ${actionButtonGroup([
      { href: '#applist-title', label: '查看所有应用', primary: true },
      { href: blogUrl, label: 'Blog 日志' },
    ], '工作室入口', { toolbarId: 'bloc-2' })}
    <section id="platform" class="home-platform card-section" aria-labelledby="platform-title">
      ${sectionHeading('专注于Apple全平台', 'platform-title', { subtitle: '可以让我们充分利用多个设备的最新软硬件特性' })}
      <div class="grid home-devices" data-grid="platform">
        ${platforms.map(([title, file, alt, width, height]) => `<article>
          ${image('./', file, alt, { width, height })}<h3>${title}</h3>
        </article>`).join('')}
      </div>
    </section>
    <section id="feature" class="home-features card-section" aria-labelledby="feature-title">
      ${sectionHeading('支持最新的特性', 'feature-title', { subtitle: '应用会根据类型支持尽可能多的系统级基础功能，就像原生的应用' })}
      <div class="grid home-feature-columns" data-grid="home-features">
        ${features.map((column, index) => `<div class="home-feature-column">${column.map(item => featureItem(item, index === 0)).join('')}</div>`).join('')}
      </div>
    </section>
    <section id="design" class="home-design card-section">
      ${image('./', 'iOS-Hero.webp', 'iOS Hero', { width: 648, height: 359 })}
      <div>
        ${image('./', 'design.webp', 'design', { width: 360, height: 87 })}
        <h2>接近原生的设计</h2>
        <ul>
          <li>${icon('leaf')}简约直观的现代设计</li>
          <li>${icon('heart')}减少用户的学习成本</li>
          <li>${icon('ionic')}专注的解决核心问题</li>
        </ul>
      </div>
    </section>
    <section id="app-lists" class="card-section page-stack" aria-labelledby="applist-title">
      <h2 id="applist-title">AmosStudio 应用列表</h2>
      ${groups.map((group, index) => `<section class="app-group card-section" aria-labelledby="app-group-${index}">
        ${sectionHeading(group.title, `app-group-${index}`, { subtitle: group.intro, nested: true })}
        <div class="grid home-apps" data-grid="apps">${group.apps.map(appCard).join('')}</div>
      </section>`).join('')}
    </section>
    <button type="button" class="button home-scroll-top" aria-label="Scroll to top button" hidden>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 32 32"><path d="M30,22.656l-14-13-14,13" fill="none" stroke="currentColor" stroke-width="2"/></svg>
    </button>
    ${quoteBlock({
      className: 'home-quote', messageId: 'quote-message', authorId: 'quote-author',
      text: 'The people who are crazy enough to think they can change the world are the ones who do.',
      author: 'Steve Jobs',
    })}
  </div>`;
}
