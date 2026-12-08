# Amos Studio 静态站架构

## 源码与构建

- `src/content/` 管理协议、公开信和特色文章的 Markdown，以及门店资料、FAQ、训练分级、首页应用清单和应用详情的 JSON。
- `src/layouts/base.mjs` 统一页面元数据、首帧主题设置和页面骨架。导航及备案页脚在 `src/components/`。首页、AK23 落地页、文章和应用详情模板位于 `src/pages/`。
- `src/styles/site.css` 统一语义令牌。站点按小于 768px、768–1023px、1024px 及以上适配网页布局。新访客跟随系统主题，手动选择通过 `localStorage` 记忆。
- `src/site.mjs` 处理主题切换、应用菜单、剪贴板和全站 HUD。菜单、门店信息与 FAQ 使用原生折叠元素。
- `src/assessment.mjs` 只在自测页加载并调用 `src/assessment-engine.mjs`。六维评分、目标权重和晋级条件来自 gym-trainer 的 `assess_level.py`，身体数据只参与页面内存中的本地计算。
- `static/` 保存逐字节透传的既有静态资产。授权回跳页以独立 HTML 透传。
- `scripts/build.mjs` 使用 Node 22 ESM 和 Marked 生成完整 HTML，并根据页面注册表生成 sitemap 和 robots.txt。浏览器直接接收 HTML、CSS 和原生模块。
- `dist/` 是构建产物。每次构建重新生成目录。Git 忽略 `dist/` 和 `node_modules/`。

## 硬路径

`scripts/paths.mjs` 保存独立于页面注册表的硬路径清单。构建必须校验文件存在与透传字节。站点根级模板用 `./`，一级子目录模板用 `../` 访问共享资源。

| 发布路径（相对于 `dist/`） | 来源 |
| --- | --- |
| `index.html` | 首页模板与 `src/content/apps.json` |
| `amosgym/amosgym.html` | AK23 模板及门店、FAQ、训练分级数据 |
| `amosgym/amosgym-assessment.html` | L1–L6 自测模板与自测模块 |
| `amosgym/amosgym-letter.html` | `letter.md` |
| `amosgym/amosgym-banner01.html`、`amosgym/amosgym-banner02.html`、`amosgym/amosgym-banner03.html`、`amosgym/amosgym-banner04.html`、`amosgym/amosgym-banner05.html` | `banner01.md` 至 `banner05.md` |
| `amosgym-memberdeal.html`、`amosgym-actiondeal.html`、`amosgym-privacydeal.html` | 三份 Markdown 协议 |
| `amostime/amostime.html`、`amospoem.html`、`amoschat.html`、`amosreview.html`、`simple-amosvoice.html` | 共用应用详情页模板与 `apps.json` |
| `.well-known/apple-app-site-association` | 原样透传，保留前导点和无扩展名 |
| `amosconsole/index.html` | 原样透传，支持 `/amosconsole/` 微信授权回跳 |
| `avatar/avatar_m.png`、`avatar/avatar_f.png`、`favicon.png` | 原样透传 |
| `css/fonts.css`、`fonts/text/*.woff2` | 原样透传，共 16 个字体文件 |
| `img/*` | 原静态图片原样透传 |
| `sitemap.xml`、`robots.txt` | 构建生成 |

## 本地验证与部署

在仓库根目录运行以下命令。Playwright 1.65.2 优先使用本机 Playwright 缓存。也可用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指定兼容的 Chromium 可执行文件。

```sh
npm ci --ignore-scripts
npm run build
npm test
npm run test:gate1
```

发布阶段在合入 main 时，将部署脚本的同步源切换为 `dist/`，将该目录内容同步至站点根目录。发布须包括 `.well-known/`。服务器须将 `/amosconsole/` 解析至目录内的 `index.html`，并按 JSON 提供无扩展名的 AASA 文件。

## Gate 1

界面依据 `amos-web-ui` v1.0.1，机械测量依据 `amos-cyber-test` v1.2.0 的 `references/mechanical-gates.md`。本项目的视口、主题和目标声明在 `scripts/gate1.mjs`。

- 390、768、1024、1440px 各运行浅色和深色。每种组合访问全站 18 个 HTML 页面，共 144 次页面运行。
- 几何断言覆盖满行容器、同构网格、真实工具栏行、按钮单行、横向溢出、窄屏热区和主入口点击命中。授权回跳页以原始字节透传，覆盖该页的实际内容、尺寸、文字对比度和运行时检查。
- 浏览器同时校验色彩令牌、可读字号、图片解码、主题切换、应用菜单 Esc 回焦、门店信息与 FAQ 展开、自测结果、剪贴板内容、悬浮 HUD、复制前后入口卡片高度和两种复制回退路径。九个反例覆盖缺目标、溢出、整行、等高、单行、热区、遮挡和模糊的复制反馈。
- 用 `GATE1_VERBOSE=1 npm run test:gate1` 输出每个路由、视口、主题和断言的完整账本。必测选择器无命中记为 `not_run`，与失败同样阻断门禁。

## AK23 政策参照

账号注销、实名身份和权益处理对齐 AmosServer `v1.13.0`（`5812549e47bbd5a009ef90cad04e520f072a3bc1`）与 Item #118 确认的门店口径。隐私文案涉及个人信息删除和人脸信息处理。[个人信息保护法](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2023/art_f374e8245320413181742e6d1baf4366.html) · [人脸识别技术应用安全管理办法](https://www.cac.gov.cn/2025-03/21/c_1744174262156096.htm)
