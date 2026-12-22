# Sunmote Studio · 曦尘工作室

五语（EN / 中文 / العربية / FR / ES）外贸展示站，纯静态。推荐部署：**Cloudflare Pages**（免费、允许商用、带宽不限）。

> GitHub Pages 也能托管静态站，但它的官方条款不允许把 Pages 当作以促成商业交易为主的电商/业务站（见 GitHub Pages limits）。本站在产品卡片上直接挂了 PayPal 付款链接，所以请用 Cloudflare Pages。

## 已包含

- 五语首页：`/en/` `/zh/` `/ar/` `/fr/` `/es/`，阿拉伯语自动 `dir="rtl"`，品牌名 Sunmote Studio 保持英文拼写
- 根路径 `/` 自动跳转到 `/en/`
- 4 款产品卡片（价格、五语名称/简介、PayPal 按钮）
- 关于区块 + 首屏 / 页脚短句（五语种）
- 响应式布局（桌面 / 手机）
- 4 张产品图、workshop 背景图、favicon、基础 SEO meta（title / description / og）
- Decap CMS 后台配置（入口 `/admin/`，GitHub 登录授权需下一步配置）
- `.gitignore`、`robots.txt`、`.nvmrc`

## 本地预览（可选）

需要 Node.js 22+。

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # 生成 dist/
npm run preview    # 预览构建结果
```

## 上传到 GitHub

**只上传这些文件和文件夹：**

```
package.json
astro.config.mjs
.nvmrc
.gitignore
README.md
src/
public/
```

**不要上传：** `node_modules/`、`dist/`、`.astro/`（体积大且会拖慢/搞乱上传）。`node_modules` 和 `dist` 已在 `.gitignore` 中排除，但网页端拖拽上传时不会读取 `.gitignore`，需要手动避开。

## Cloudflare Pages 部署

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 选择仓库 `sunmote-store`
3. 构建参数：
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
4. 环境变量（建议添加）：`NODE_VERSION` = `22`（Astro 7 要求 Node ≥ 22.23.4；`.nvmrc` 也已写入 22）
5. Save and Deploy，约 1 分钟后获得 `https://<项目名>.pages.dev` 地址
6. 之后在 Pages 项目 → Custom domains 绑定自己的域名，HTTPS 自动签发

### 部署失败：`Missing entry-point to Worker script or to assets directory`

Cloudflare 的 **Astro preset** 会自动跑 `astro add cloudflare`，把构建切到 Worker/适配器模式，
随后 `npx wrangler deploy` 因没有 Worker 入口而报这个错。纯静态站不需要那套。

解决（仓库里已含 `wrangler.jsonc`）：
- 仓库根目录的 **`wrangler.jsonc`** 告诉 wrangler 把 `./dist` 作为静态资产部署（`assets.binding = ASSETS`）。
- 在 Cloudflare Pages 项目里把 **Framework preset 改成 `None`**（这样就不会自动加 `@astrojs/cloudflare` 适配器），
  保留 Build command `npm run build`、输出 `dist`、`NODE_VERSION=22`，再点 **Redeploy** 即可。
- 若你保持 `Astro` preset 也能靠这个 `wrangler.jsonc` 把静态 `dist/` 部署成功；但 `None` 最干净。

## 上线前必须替换的占位内容

| 位置 | 现在的内容 | 要改成 |
|---|---|---|
| `src/data/products.json` | `paypal_url` 里的 `REPLACE_ME_PET_URN` 等 4 个 | 你的 4 个 PayPal 付款链接 |
| `public/images/pet-urn.jpg` 等 4 张 | 占位图 | 你的真实产品图（同名覆盖，建议 4:3、≥1200×900） |
| `public/admin/config.yml` | `repo: YOUR_GITHUB_USERNAME/sunmote-store` | 你的 GitHub 用户名/组织名 |
| 产品价格 `price` | `$59.00` 等 | 与 PayPal 链接里设置的金额保持一致 |

> 页面上的 `price` 只是展示文字，真正的收款金额以 PayPal 付款链接/按钮里设置的为准。

## PayPal Hosted Buttons（托管按钮）

部分商品用 PayPal 后台的「Hosted Buttons（托管按钮）」，而不是一条付款网址。接入方式：

- 在 `src/pages/[lang]/index.astro` 的 `<head>` 里引入了 PayPal SDK（`components=hosted-buttons&currency=USD&disable-funding=venmo`），整页只放一次。
- 每张卡片看 `products.json` 里的 `hosted_button_id`：
  - **有值**（如香插 `incense-holder` = `ACSHBG9FJ57S4`）→ 渲染成 PayPal 官方托管按钮，容器 id 为 `paypal-container-<item.id>`（唯一，多商品不会互相覆盖）。
  - **为 `null`**（其余三款）→ 保留原来的 `paypal_url` 链接按钮。
- 以后要再给某款加托管按钮：在 `products.json` 对应项把 `hosted_button_id` 从 `null` 改成它的按钮 ID 即可，无需改模板。

⚠️ 两个坑：
1. **client-id 必须与 PayPal 后台完全一致**（在 `index.astro` 的 `<head>` 脚本 URL 里）。当前文件里是：
   `BAA_WK7N9Z2n8jhE7yI3JJ-Nmr5kyOrOkMR0ETihtt-tcel0NQXqWj9be0iGxTgF1BMhvD9y4KqeVxUrF8`
   上线前请在 PayPal 开发/管理后台核对一遍；不一致会导致托管按钮加载失败。
2. 别把整段 `paypal.HostedButtons(...)` 代码塞进 `products.json` 的 `paypal_url`——`<a>` 标签不能执行 JS；必须走「SDK 脚本 + 容器 div + 渲染调用」这三件套。

> 本地已验证：香插卡片渲染出 PayPal 官方托管按钮，其余三张保留链接；页面无横向滚动，手机端卡片不被按钮撑破；控制台无 HostedButtons 报错。

## 后台 `/admin/`

- 访问 `https://你的域名/admin/`
- 目前直接登录会失败：Decap CMS 的 GitHub 后端需要 **OAuth 代理**（例如 `sveltia-cms-auth` 或一个 Cloudflare Worker）。
- 这是下一步的事：网站先在 Cloudflare 跑起来，再配 OAuth、改 `config.yml` 里的 `repo`。

## 目录结构

```
sunmote-store/
├── astro.config.mjs          # 五语路由
├── package.json
├── .nvmrc
├── src/
│   ├── data/
│   │   ├── site.json         # 品牌五语文案
│   │   └── products.json     # 4 款产品数据（含 PayPal 链接）
│   └── pages/
│       ├── index.astro       # / → /en/ 静态跳转
│       └── [lang]/
│           └── index.astro   # 五语首页模板（RTL 自动）
└── public/
    ├── favicon.svg
    ├── robots.txt
    ├── images/               # 4 张产品图
    └── admin/
        ├── index.html        # 后台入口
        └── config.yml        # 后台表单配置
```

## 说明 / 与原方案的差异

- 原方案里 `src/pages/index.astro` 用 `return Astro.redirect('/en/')`，在静态构建下不可用；已改为纯静态 meta refresh + `/en/` 链接，Cloudflare Pages / GitHub Pages 都能用（本地已验证）。
- 已补 4 张产品图，避免上线就破图；替换同名文件即可。
- Astro 使用当前最新的 7.x（原方案的 4.15 已过旧）；本地已验证 `astro build` 生成 `/`、`/en/`、`/zh/`、`/ar/` 四个页面，并确认阿拉伯语页面 `dir="rtl"`。
- 已补基础 SEO meta、favicon、响应式样式和 `.gitignore`。
