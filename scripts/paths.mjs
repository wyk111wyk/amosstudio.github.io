export const gymPath = 'amosgym/amosgym.html';
export const assessmentPath = 'amosgym/amosgym-assessment.html';
export const gymArticles = [
  { file: 'letter', description: 'AK23运动馆的一封公开信，关于开放、专注和自助训练。' },
  { file: 'banner01', cover: 'Banner01.webp', description: '了解 AK23 每日 07:00–22:00 的无人自助营业和场馆安全安排。' },
  { file: 'banner02', cover: 'Banner02.webp', description: '在微信小程序或 iOS App 查看 AK23 门店公告、入馆指引和训练记录。' },
  { file: 'banner03', cover: 'Banner03.webp', description: 'AK23 如何通过小重量配重、轻杆和场馆规则改善女性的训练体验。' },
  { file: 'banner04', cover: 'Banner04.webp', description: '了解 AK23 的专业器械、灵活会籍和自助训练空间。' },
  { file: 'banner05', cover: 'Banner05.webp', description: '共同遵守训练礼仪，维护 AK23 的场馆和器械使用秩序。' },
];

export const policyArticles = [
  { file: 'memberdeal', description: 'AK23会员协议，涵盖实名核验与绑店、时段卡与次卡、退款及会员权益。' },
  { file: 'actiondeal', description: 'AK23会员行为守则，涵盖场馆安全、器械使用、文明训练、违规处理和申诉。' },
  { file: 'privacydeal', description: '适用于 Amos 系列产品的隐私条款，说明登录、实名及人脸信息处理、注销和删除机制。' },
];

// Keep this list independent of the page registry so omissions fail the build.
export const hardHtmlPaths = [
  'index.html',
  'amosconsole/index.html',
  'amosgym/amosgym.html',
  'amosgym/amosgym-assessment.html',
  'amosgym/amosgym-letter.html',
  'amosgym/amosgym-banner01.html',
  'amosgym/amosgym-banner02.html',
  'amosgym/amosgym-banner03.html',
  'amosgym/amosgym-banner04.html',
  'amosgym/amosgym-banner05.html',
  'amosgym-memberdeal.html',
  'amosgym-actiondeal.html',
  'amosgym-privacydeal.html',
  'amostime/amostime.html',
  'amospoem.html',
  'amoschat.html',
  'amosreview.html',
  'simple-amosvoice.html',
];

export const hardFontPaths = [
  'abril-fatface-400',
  'josefin-sans-400',
  'josefin-sans-700',
  'lato-100',
  'lato-300',
  'lato-400',
  'lato-700',
  'lato-900',
].flatMap(face => ['latin', 'latin-ext'].map(subset => `fonts/text/${face}-${subset}.woff2`));

export const staticHardPaths = [
  '.well-known/apple-app-site-association',
  'amosconsole/index.html',
  'avatar/avatar_m.png',
  'avatar/avatar_f.png',
  'css/fonts.css',
  'favicon.png',
  ...hardFontPaths,
];

export const hardPaths = [...new Set([
  ...hardHtmlPaths, ...staticHardPaths, 'sitemap.xml', 'robots.txt',
])];
