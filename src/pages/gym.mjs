import { asset, escapeHtml, image, siteUrl } from '../components/html.mjs';
import { policies } from '../components/footer.mjs';

const prefix = '../';
const features = [
  ['无人自助', '从早到晚，自主安排训练时间。', 'Banner01.webp'],
  ['会籍自助管理', '两端都能购卡、核销和管理权益。', 'Banner02.webp'],
  ['女性友好', '小重量配重与轻杆，照顾不同训练起点。', 'Banner03.webp'],
  ['透明价格，专业器械', '按次或按时段选卡，集中预算做好训练体验。', 'Banner04.webp'],
  ['共同维护训练礼仪', '爱惜器械，尊重每位会员的训练空间。', 'Banner05.webp'],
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

export function gymPage({ store, pricing, levels, faq, download }) {
  const name = escapeHtml(store.name);
  const miniProgram = escapeHtml(store.alternateName);
  const address = escapeHtml(storeAddress(store));
  const hours = escapeHtml(storeHours(store));
  const heroImage = store.gallery[0];
  const faqValues = { ...store, address: storeAddress(store) };

  return `<div class="shell page-stack gym-stack">
    <section class="gym-hero card" data-full-row>
      <div class="gym-hero-copy">
        <p class="eyebrow">浙江诸暨 · 无人值守自助训练</p>
        <h1>${name}</h1>
        <p class="lead">按次或按时段选卡，刷脸进门。无推销，专心练。</p>
        <div class="actions" data-toolbar>
          <a class="button button-primary" href="#access" data-primary>购卡或核销</a>
          <a class="button" href="#pricing">查看价目</a>
        </div>
      </div>
      <figure>
        ${image(prefix, heroImage.file, name + heroImage.caption, { eager: true })}
        <figcaption>AK23 · 门店实拍</figcaption>
      </figure>
    </section>
    <section class="card store-card" aria-labelledby="store-title" data-full-row>
      <h2 id="store-title">${name}<span class="muted">（${miniProgram}）</span></h2>
      <dl class="store-facts">
        <div><dt>门店地址</dt><dd>${address}</dd></div>
        <div><dt>营业时间</dt><dd class="numeric">${hours}</dd></div>
        <div><dt>联系客服</dt><dd>${escapeHtml(store.contact)}</dd></div>
      </dl>
    </section>

    <section id="access">
      <div class="section-header"><h2>购卡与核销入口</h2></div>
      <div class="grid" data-grid="access">
        <article class="card entry-card">
          <p class="eyebrow">微信小程序</p>
          <h3>${miniProgram}</h3>
          <p>在微信搜索「${miniProgram}」，也可到店扫码打开。安卓用户和美团、抖音团购用户可用微信完成购卡、核销及实名绑店。</p>
          <div class="actions" data-toolbar>
            <button class="button button-primary" type="button" data-copy="${miniProgram}" data-copy-label="小程序名称「${miniProgram}」" data-primary>复制小程序名称</button>
          </div>
          <p class="copy-status" role="status"></p>
        </article>
        <article class="card entry-card">
          <p class="eyebrow">iOS App</p>
          <h3>App Store 下载</h3>
          <p>用 iPhone 下载「${miniProgram}」，自助管理会籍、核销团购、查看训练记录。</p>
          <div class="actions" data-toolbar>
            <a class="button button-primary" href="${escapeHtml(download)}" data-primary>前往 App Store</a>
            <button class="button" type="button" data-copy="${escapeHtml(download)}" data-copy-label="App Store 下载链接" data-primary>复制下载链接</button>
          </div>
          <p class="copy-status" role="status"></p>
        </article>
      </div>
    </section>

    <section>
      <div class="section-header"><h2>美团 / 抖音团购，三步到店</h2></div>
      <ol class="grid grid-three steps" data-grid="steps">
        <li class="card"><span aria-hidden="true">01</span><h3>买券或选卡</h3><p>在美团或抖音购买团购券，或直接在应用内选卡。</p></li>
        <li class="card"><span aria-hidden="true">02</span><h3>核销、实名、绑店</h3><p>打开小程序或 iOS App 核销，首次入场前完成本人实名认证、自拍录入人脸及绑定门店。</p></li>
        <li class="card"><span aria-hidden="true">03</span><h3>刷脸进门</h3><p>在营业时间内到店，凭本人有效权益刷脸通行。</p></li>
      </ol>
    </section>

    <section id="pricing">
      <div class="section-header"><h2>公开参考价目表</h2></div>
      <div class="card pricing-card" data-full-row>
        <table aria-label="公开参考价目表">
          <thead><tr><th scope="col">类型</th><th scope="col">卡种</th><th scope="col">参考价格</th></tr></thead>
          <tbody>${pricing.products.map(product => `<tr><td>${escapeHtml(product.kind)}</td><th scope="row">${escapeHtml(product.name)}</th><td class="numeric price">¥${product.yuan}</td></tr>`).join('')}</tbody>
        </table>
        <p class="muted pricing-note">${escapeHtml(pricing.note)}</p>
      </div>
    </section>

    <section>
      <div class="section-header"><h2>L1–L6 科学训练分级</h2></div>
      <div class="grid grid-three levels" data-grid="levels">${levels.map(({ level, name, description }) => `<article class="card">
        <h3><span class="numeric">${escapeHtml(level)}</span> ${escapeHtml(name)}</h3><p>${escapeHtml(description)}</p>
      </article>`).join('')}</div>
    </section>

    <section>
      <div class="section-header"><h2>场地实拍</h2></div>
      <div class="grid grid-three gallery" data-grid="gallery">${store.gallery.map(({ file, caption }) => `<figure class="card">
        ${image(prefix, file, store.name + caption)}
        <figcaption>${escapeHtml(caption)}</figcaption>
      </figure>`).join('')}</div>
    </section>

    <section id="about-ak23">
      <div class="section-header"><h2>认识 AK23</h2></div>
      <article class="card letter-card" data-full-row>
        <div><h3>一封公开信</h3><p>开放和专注，汇聚对运动真正的热爱。</p></div>
        <a class="button" href="./amosgym-letter.html">阅读公开信</a>
      </article>
      <div class="grid grid-three features" data-grid="features">${features.map(([title, description, photo], index) => `<article class="card feature-card">
        ${image(prefix, photo, '', { width: 563, height: 300 })}
        <div><h3><a href="./amosgym-banner0${index + 1}.html">${title}</a></h3><p>${description}</p></div>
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
