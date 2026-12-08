import { asset, escapeHtml, image, siteUrl } from '../components/html.mjs';
import { policies } from '../components/footer.mjs';
import { dimensions } from '../assessment-engine.mjs';

const prefix = '../';
const assessmentUrl = './amosgym-assessment.html';
const features = [
  ['无人自助', '从早到晚，自主安排训练时间。', 'Banner01.webp', 'banner01'],
  ['手机里的 AK23', '查看门店、入馆指引与自己的训练记录。', 'Banner02.webp', 'banner02'],
  ['女性友好', '小重量配重与轻杆，照顾不同训练起点。', 'Banner03.webp', 'banner03'],
  ['专业器械，灵活会籍', '把空间和设备留给认真训练的人。', 'Banner04.webp', 'banner04'],
  ['共同维护训练礼仪', '爱惜器械，尊重每位会员的训练空间。', 'Banner05.webp', 'banner05'],
  ['一封公开信', '开放和专注，汇聚对运动真正的热爱。', 'gym_2.webp', 'letter'],
];

const dimensionNotes = [
  '以 WHtR 腰高比观察体成分。', '按有效体重比较真实相对力量。',
  '用年龄和性别常模看耐力表现。', '观察平衡、发力与日常功能。',
  '评估动作轨迹、控制和幅度。', '观察锻炼频次、持续时间与睡眠。',
];

export const storeAddress = ({ address }) => address.region + address.city + address.street;
export const storeHours = store => `每日 ${store.opens}–${store.closes}`;

export function gymSchema(store) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ExerciseGym',
    name: store.name,
    alternateName: store.alternateName,
    url: siteUrl + '/amosgym/amosgym.html',
    image: store.gallery.map(({ file }) => siteUrl + '/' + asset('', file)),
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'CN',
      addressRegion: store.address.region,
      addressLocality: store.address.city,
      streetAddress: store.address.street,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: store.opens,
      closes: store.closes,
    },
  };
}

export function gymPage({ store, levels, faq, download }) {
  const name = escapeHtml(store.name);
  const miniProgram = escapeHtml(store.alternateName);
  const address = escapeHtml(storeAddress(store));
  const hours = escapeHtml(storeHours(store));
  const heroImage = store.gallery[0];
  const faqValues = { ...store, address: storeAddress(store) };
  const appIcon = image(prefix, 'AmosGym.webp', '', { width: 56, height: 56 });

  return `<div class="shell page-stack gym-stack">
    <section class="gym-hero card" data-full-row>
      <div class="gym-hero-copy">
        <div class="ak23-brand">
          <img class="logo-light" src="${asset(prefix, 'ak23-logo-black.webp')}" alt="" width="337" height="124">
          <img class="logo-dark" src="${asset(prefix, 'ak23-logo-white.webp')}" alt="" width="297" height="110">
        </div>
        <h1>${name}</h1>
        <p class="lead">浙江诸暨的无人值守运动空间。自主安排训练时间，准备入馆后刷脸通行。</p>
        <div class="actions" data-toolbar>
          <a class="button button-primary" href="#access" data-primary>了解入馆与体验</a>
          <a class="button" href="${assessmentUrl}">科学训练自测</a>
        </div>
      </div>
      <figure>
        ${image(prefix, heroImage.file, name + heroImage.caption, { eager: true })}
        <figcaption>AK23 · 门店实拍</figcaption>
      </figure>
    </section>
    <details class="card store-card" data-full-row>
      <summary><strong>门店信息</strong><span class="numeric muted">浙江省诸暨市 · ${hours}</span></summary>
      <dl class="store-facts">
        <div><dt>门店地址</dt><dd>${address}。附近设有路边免费划线停车位，请按现场标识停放。</dd></div>
        <div><dt>营业时间</dt><dd class="numeric">${hours}</dd></div>
        <div><dt>联系客服</dt><dd>${escapeHtml(store.contact)}</dd></div>
      </dl>
    </details>

    <section id="access">
      <div class="section-header"><h2>微信小程序与 iOS App</h2><p class="muted">查看门店详情、最新公告、场馆规则与入馆指引。</p></div>
      <div class="grid" data-grid="access">
        <article class="card entry-card">
          <div class="entry-heading">${appIcon}<div><p class="eyebrow">微信小程序</p><h3>${miniProgram}</h3></div></div>
          <p>在微信搜索「${miniProgram}」，也可到店扫码打开。通过抖音团购了解门店的访客，也可在小程序查看入馆指引。</p>
          <div class="actions" data-toolbar>
            <button class="button button-primary" type="button" data-copy="${miniProgram}" data-copy-label="小程序名称「${miniProgram}」" data-primary>复制小程序名称</button>
          </div>
        </article>
        <article class="card entry-card">
          <div class="entry-heading">${appIcon}<div><p class="eyebrow">iOS App</p><h3>App Store 下载</h3></div></div>
          <p>用 iPhone 下载「${miniProgram}」，查看场馆规则、入馆指引和个人训练记录。</p>
          <div class="actions" data-toolbar>
            <a class="button button-primary" href="${escapeHtml(download)}" data-primary>前往 App Store</a>
            <button class="button" type="button" data-copy="${escapeHtml(download)}" data-copy-label="App Store 下载链接" data-primary>复制下载链接</button>
          </div>
        </article>
      </div>
      <div class="card membership-note" data-full-row>
        <h3>灵活会籍说明</h3>
        <p>AK23 提供按次卡、按时段卡等灵活选择。实时价格、活动与学生优惠请打开「${miniProgram}」微信小程序或 iOS App 查看。仅限已设置学生折扣价的在售商品享受学生折扣。</p>
      </div>
    </section>
    <section>
      <div class="section-header"><h2>到店体验 · 三步认识 AK23</h2></div>
      <ol class="grid grid-three steps" data-grid="steps">
        <li class="card"><h3>查看空间与规则</h3><p>浏览场地实拍和场馆守则，了解营业时间及训练设施。</p></li>
        <li class="card"><h3>打开小程序或 App</h3><p>查看最新门店公告、体验详情与首次入馆指引。</p></li>
        <li class="card"><h3>准备入馆，自助训练</h3><p>按指引完成本人实名、人脸录入与门店绑定后，在营业时间内刷脸训练。</p></li>
      </ol>
    </section>

    <section id="science" class="science-stack">
      <div class="section-header">
        <h2>健身是一门科学</h2>
        <p class="lead">先评估自己站在哪一格，再匹配训练节奏，比盲目照抄计划更安全有效。</p>
      </div>
      <article class="card science-card" data-full-row>
        <h3>六个阶段，六个维度</h3>
        <p>从找回运动习惯、练稳动作，到安排训练量和发展专项能力，六级分法让每一步都有清楚的任务。对大多数人，<strong>L5 高阶是终身健康与体能的理想终点</strong>。L6 留给追求卓越的专项训练者。</p>
        <dl class="grid grid-three science-dimensions" data-grid="science-dimensions">
          ${dimensions.map((label, i) => `<div><dt><strong class="numeric">D${i + 1}</strong> ${label}</dt><dd>${dimensionNotes[i]}</dd></div>`).join('')}
        </dl>
        <p class="muted">非形体轨道的体脂评估不会单独卡级。力量结合去脂体重或异速校正，心肺和力量参照年龄与性别标准，让相同的绝对数字有适合自己的解释。</p>
      </article>
      <article class="card split-feature science-book" data-full-row>
        <div>
          <h3>《小白健身指南》（封面印制为初版书名《小白训练指南》）</h3>
          <p>AK23 官方训练手册，从零开始，练到能自己安排训练。</p>
          <ol>
            <li>开始之前，了解学习路径和常见疑问</li>
            <li>训练前准备与评估，找到起点</li>
            <li>有效训练原理，理解力量和恢复</li>
            <li>训练方案制定，把目标排进每周</li>
            <li>安排高质量训练日</li>
            <li>六个基础动作精讲</li>
          </ol>
          <p>成为会员后，可在「${miniProgram}」微信小程序或 iOS App 内免费解锁阅读完整版。</p>
        </div>
        ${image(prefix, 'trainbook-cover.webp', '《小白健身指南》封面', { width: 650, height: 910 })}
      </article>
      <div class="grid grid-three levels" data-grid="levels">${levels.map(({ level, name, description, task }) => `<article class="card">
        <h3><span class="numeric">${escapeHtml(level)}</span> ${escapeHtml(name)}</h3><p>${escapeHtml(description)}</p>
        <p class="muted">${escapeHtml(task)}</p>
      </article>`).join('')}</div>
      <div class="actions" data-toolbar><a class="button button-primary" href="${assessmentUrl}" data-primary>开始 L1–L6 科学训练自测 →</a></div>
    </section>

    <section>
      <div class="section-header">
        <h2>场地实拍</h2>
        <p class="muted numeric">${hours} 自助营业。场馆有更衣空间与储物柜，无淋浴设施。轻杆和小重量配重适合逐步加重，门店附近有路边免费划线停车位。</p>
      </div>
      <div class="grid grid-three gallery" data-grid="gallery">${store.gallery.map(({ file, caption, zone }) => `<figure class="card">
        ${image(prefix, file, store.name + caption)}
        <figcaption><strong>${escapeHtml(zone)}</strong> · ${escapeHtml(caption)}</figcaption>
      </figure>`).join('')}</div>
    </section>

    <section id="about-ak23">
      <div class="section-header"><h2>认识 AK23</h2></div>
      <div class="grid grid-three features" data-grid="features">${features.map(([title, description, photo, article]) => `<article class="card feature-card">
        ${image(prefix, photo, '', { width: 563, height: 300 })}
        <div><h3><a href="./amosgym-${article}.html">${title}</a></h3><p>${description}</p></div>
      </article>`).join('')}</div>
    </section>

    <section>
      <div class="section-header"><h2>常见问题</h2></div>
      <div class="faq">${faq.map(({ question, answer }) => `<details class="card">
        <summary>${escapeHtml(question)}</summary>
        <p>${escapeHtml(answer.replace(/{{(\w+)}}/g, (_, key) => {
          if (typeof faqValues[key] !== 'string') throw new Error(`Unknown FAQ value: ${key}`);
          return faqValues[key];
        }))}</p>
      </details>`).join('')}</div>
    </section>

    <section id="policies">
      <div class="section-header"><h2>协议与守则</h2></div>
      <div class="actions" data-toolbar>${policies.map(({ path, title }) => `<a class="button" href="${prefix}${path}">${title}</a>`).join('')}</div>
    </section>
  </div>`;
}
