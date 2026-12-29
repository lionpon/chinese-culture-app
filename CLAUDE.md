# Chinese Culture Studio

> https://www.culture-of-china.com | `D:\chinese culture\project2\`

## 产品

定价 `$5.99` 起（预设 $5.99/$9.99/$14.99/$19.99，无订阅）。目标市场：国际用户（英语为主）。多语言：**en/ru/ja 全量维护**；**ko = URL 兼容层**（2026-10-27 定案：路由/语言切换器/SEO 保留，新内容不再翻译 ko，`src/i18n.ts` 加载时用 en 值自动回退缺失键——ko 永不渲染原始键路径；ja 不做回退，翻译缺口必须显性暴露）。
> ⚠️ **立项定位：不针对大陆买家（永久排除）**。所有支付/推广/合规方案一律不考虑大陆消费者，不要提支付宝/微信/大陆收单等建议。

### 3 个付费服务
| 服务 | 路由 | 说明 |
|---|---|---|
| Create a Chinese Name | `/naming` | 八字五行、易经起中文名 |
| Auspicious Date Selection | `/calendar` | 黄历择吉日（婚嫁开业出行等13种） |
| I Ching Divination | `/divination` | 易经占卜（时间/随机/手动起卦） |

### 免费内容
`/palm-reading` `/dream-interpretation` `/daily` `/guide/*` `/tools/*` `/world-cup` `/nfl` `/goat-2027` `/tools/dream-ai`

## 技术栈

Next.js 14 · TypeScript · Prisma · Supabase PostgreSQL · Tailwind CSS · next-intl · PayPal Standard Checkout · OpenRouter AI · Resend

## 基础设施

| 项 | 值 |
|---|---|
| 仓库 | `git@github.com:lionpon/chinese-culture-app.git` (master) |
| 托管 | Render (oregon, **Hobby 免费档** — 12/24 核实：8/28 的 Starter 升级从未生效；9/10 月账单仅 ~5.2 元带宽按量、11 月起无账单；`render.yaml` 声明 `plan: free`；5 GB/月带宽内含、超限按量 ~$0.15/GB) |
| 数据库 | Supabase PostgreSQL (vnktcrolpcyktduldpfm) — migrated from Neon 2026-07-20 |
| 支付 | PayPal Standard Checkout (`22728717@qq.com`) |
| 监控 | GitHub Actions `monitor.yml`（每 10 分钟 ping `/api/health`，失败才发告警邮件；原 `keepalive.yml` 4 组 cron 随免费档退役）|

## 目录结构

```
src/
├── app/
│   ├── [locale]/          # 页面路由 (layout.tsx, page.tsx)
│   │   ├── naming/        # 起名
│   │   ├── calendar/      # 择日
│   │   ├── divination/    # 占卜
│   │   ├── palm-reading/  # 手相
│   │   ├── dream-interpretation/
│   │   ├── daily/         # 每日易经
│   │   ├── guide/         # 指南(14个子页面)
│   │   ├── tools/         # 工具
│   │   ├── world-cup/     # 世界杯（2026 已结束，存档）
│   │   ├── nfl/           # 🏈 I Ching x NFL 2026（焦点战预测 + Super Bowl LXI 倒计时；赛果每日 cron 自动同步 ESPN → Supabase NflResult）
│   │   ├── goat-2027/     # 🐐 羊年2027运势 (15页: 枢纽+12生肖+习俗日历)
│   │   ├── admin/         # 管理后台
│   │   ├── success/       # 支付成功
│   │   ├── about/privacy/terms/
│   │   └── daily/[date]/  # 每日详情
│   └── api/
│       ├── checkout/      # 支付结账
│       ├── unlock/        # 解锁结果
│       ├── webhook/paypal/# PayPal IPN
│       ├── pdt/           # PayPal PDT验证
│       ├── result/        # 获取结果
│       ├── report/        # 日报
│       ├── cron/          # 定时任务
│       ├── stats/         # 统计
│       ├── track/         # 埋点
│       ├── contact/       # 联系表单
│       ├── subscribe/     # 邮件订阅
│       ├── rss/           # RSS
│       ├── og/            # OG图片
│       ├── health/        # 健康检查
│       ├── palm-upload/   # 手相图片上传
│       ├── daily/         # 每日数据
│       ├── daily-social/  # 社交分享
│       ├── telegram-post/ # TG自动发布
│       └── twitter-post/  # Twitter自动发布
├── components/ (27个组件)
├── lib/ (26个工具模块)
├── data/ messages/
└── types/
```

### 关键组件
`PaywallOverlay` `NamingResultView` `CalendarResultView` `DivinationResultView` `PalmReadingResultView` `DreamInterpretationResultView` `WorldCupCTA` `GuideCTA` `SnakeYearCard` `ZodiacDetailCard` `FreeTierBadge` `AnalyticsTracker` `CookieConsent` `EmailCaptureForm` `LanguageSwitcher` `ShareButton`

### 关键 lib
`paypal.ts` `bazi.ts` `calendar.ts` `divination.ts` `naming.ts` `palm-reading.ts` `dream-interpretation.ts` `db.ts` `report.ts` `track.ts` `useCheckout.ts` `result-store.tsx` `free-tier.ts` `bot-filter.ts` `email.ts` `telegram.ts`

## 数据库 (Prisma)

4 表：`Purchase` `Visit` `DailyReport` `Subscriber`

## 环境变量

`DATABASE_URL` `ADMIN_TOKEN` `NEXT_PUBLIC_APP_URL` `PAYPAL_EMAIL` `PAYPAL_SANDBOX` `PAYPAL_PDT_TOKEN` `OPENROUTER_API_KEY`

## 支付流程

三层闭环：PDT (return) + 主动生成 (auto-create) + IPN (webhook)
PayPal Standard Checkout，支持信用卡支付。

> **收款方式决策（2026-08-28，不再讨论）**：
> - ❌ **不加加密货币收款（含 USDT）**：大陆主体操作者的合规/法律风险（冻卡、行政刑事红线）远大于 RU 客群的边际收益；$1 微支付场景加密币 UX 不成立。USDT 尤其排除——国内电诈资金首选载体，OTC 换汇冻卡率最高，稳定币不豁免 2021 禁令
> - ❌ 不加大陆收单（不针对大陆买家，见产品定位）
> - RU 覆盖的唯一正路 = RU 本地收单 + RU 主体，对当前不现实；策略 = 接受 RU 暂付不了，先做 UA/EU/JP/US 第一单

> **付款体验评估与决策（2026-09-17，用户已定案）**：
>
> 背景：付款体验差、多次丢生意（3 个解锁用户全流失 + 12 行弃单 $46.93）。用户持有一张**蚂蚁银行(香港)个人借记卡**（非银联、非 Visa，即 Mastercard），评估能否用它新增付费路径。
>
> **评估结论（勿重复探索）**：
> - 银行卡是支出工具，**不能收商户款**；收款必须经持牌收单机构（PSP）结算到**与商户主体同名的账户**。个人卡/个人户 = 不能作为收款终点（虚拟银行 TOS 禁止个人户商业收款 + PSP 账户名校验）
> - 新增收单通道（Stripe 等）**必须有法律主体**；香港独资（BR 登记 ~HK$250/年）要求 HKID，大陆居民办不了 → 现实路径只剩香港有限公司（~HK$5-7k 首年 + ~HK$5k 年维护）
> - **Stripe 类目风险（上主体前必须核实）**：Stripe 受限行业清单涉占卜/算命类目，可能开户被拒或运营中封号冻结资金；需先书面确认 "digital entertainment reading, labeled for entertainment purposes" 可过审，不行则换 2Checkout/PayPro Global 逐家核实
> - 俄卡问题**任何 PSP 都救不了**（Visa/MC 2022 停俄，制裁层面）
>
> **用户决策（2026-09-17）**：
> 1. ❌ **暂不注册香港公司**——0 转化阶段主体是赌注不是放大器；触发条件 = **第一笔真实付费到账后再评估**（届时先核 Stripe 类目）
> 2. 蚂蚁卡保留，角色 = 将来香港公司开户时的 KYC 底子；当前不动
> 3. 红线不变：不加密币、不大陆收单（见 8/28 定案）
> 4. 零主体方案先做：Smart Buttons 双通道（主）+ 俄语用户付款软提示 + 定价审计；9/17 修复先跑 2-4 周数据
>
> **🚀 今晚开工计划（按序）**：
> | # | 任务 | 要点 |
> |---|---|---|
> | **A** | **PayPal Smart Buttons 双通道（主任务）** | ① 用户前置操作：developer.paypal.com → Apps & Credentials → Create App → 拿 **Live Client ID**（REST App 不改收款账户，零风险）② 前端 JS SDK 弹窗结账（funding=card 游客卡 + PayPal 余额）③ 后端 Order Create/Capture + webhook（`CHECKOUT.ORDER.APPROVED` / `PAYMENT.CAPTURE.COMPLETED`）④ 复用 Purchase 状态机与 9/17 定案（pending→completed、result 复用不重生成、payer_email 合并）⑤ **Standard 老路径保留为回退**，新按钮先灰度，46 项 E2E 框架扩展 |
> | B | 9/17 修复跑数据 | 自动；2-4 周后复核 pay_click→paid 漏斗与 recoverySent |
> | C | 俄语用户付款软提示 | 检测 ru 语言到付款环节给"当前卡片可能被拒"的诚实说明，替代死胡同报错 |
> | D | 定价/信任审计 | 全站 $1 vs $5.99 呈现一致性、结账前金额确认、信任徽章 |



## 营销与增长 (2026-08-28 规划)

> 方向校准：所有营销只面向**国际用户**（en/ru/ja/ko），平台用 YouTube/TikTok 国际版/Reddit/Pinterest/X——**不做国内平台**（不针对大陆买家）。

### 执行路线（已与用户确认）

| 阶段 | 内容 | 时间 |
|---|---|---|
| **第 1 步（主攻）** | **程序化 SEO**：建 content-factory skill 固化语气/SEO 结构/4 语言标准 → 批量产出 ①日期长尾页（13 事件×12 月×4 语言，择日查询千万级需求）②生肖×主题矩阵（love/career/luck）③节日页。**先出英语单语言第一批验证** | 本周起 |
| **第 2 步（并行）** | **社媒矩阵复活**：Twitter/TG 每日一卦自动化（`twitter-post`/`telegram-post` API 已现成）+ Pinterest 图钉流（卦象图/生肖运势图）+ Reddit 高意图社区（r/iching 等）参与导流 | 本周起（✅ 9/4 基建已完工，见 9/4 记录；待用户建号填凭证即自动开跑） |
| **第 3 步** | **数字人录播短视频**：开源方案（MuseTalk/SadTalker + Edge-TTS + OBS，$0-20/月）批量 30s Shorts → YouTube Shorts/TikTok/Reels，用录播数据验证内容吸引力 | 两周后（~9/11）|
| **第 4 步（条件触发）** | **数字人直播**：形式 = "I Ching Live：评论区提问现场起卦"（tarot 直播赛道的差异化切入）。触发条件 = 录播验证有效 + 粉丝门槛（TikTok LIVE 需 1000 粉）。商业方案 $100-500/月暂不上 | 看转化效益 |

### 合规红线
- 内容一律标注 "for entertainment purposes only"
- AI 生成内容按平台要求打 AI 标签
- 不做 24h 循环直播（YouTube spam 政策），定时 2-4h/场
- 社媒引流统一带 UTM 参数，验证 referrer 归因修复（8/21）效果

### 决策记录
- 数字人直播**不先于录播**：无粉丝基数时直播零观众，先用录播测内容吸引力
- 国内平台数字人直播 = 方向性错误（客群不匹配），永久排除
- 支付/加密币/大陆收单已另行定案（见「支付流程」章节）

### 🌐 社媒平台白名单（2026-11-24 用户定案：肉身在中国境内约束）

> 排除标准：平台不对境内或境内 IP 开放注册/访问的（GFW 封锁），一律排除，不讨论翻墙前提。
> **排除清单**：Twitter/X、Telegram、Pinterest、Reddit、YouTube、TikTok 国际版、Instagram、Facebook、WhatsApp、Discord、Twitch、Medium、Quora、Substack、Patreon（原 8/28 规划的 X/TG/Pinterest/Reddit 四平台全部作废）。
> **幸存白名单**：① **VK (vk.com)**——俄语区主力，站点最强流量（ru girl 页）客群对口 ② **Yandex Dzen**——俄语内容分发 ③ OK.ru（备用）④ LinkedIn（低意图备用）。
> 待验证项：VK +86 手机注册可行性、Dzen 创作者条款。
> 国内平台（微信/知乎/抖音/小红书/B站）继续永久排除（项目定位红线）。
> 原 `/api/twitter-post` `/api/telegram-post` `/api/pinterest-post` `/api/reddit-post` 路由保留但不启用（或后续换 VK/Dzen 路由）。

## 论证与实验规范（2026-10-27 起，用户定案）

> 教训：10/27 会话曾把推断写成「根因」并按推断改产品，被用户纠正。此后所有产品改动遵守：

1. **事实与假设分开写**：观察到的数据 = 事实；对数据的解释 = 假设。假设必须**列出竞争假设**（至少 2 个），且写明每条假设已有的证据强度（直接证据 / 间接推断 / 无证据）
2. **改动前先预注册实验**：主指标 + 基线值 + 观察窗口 + 判定阈值（支持/证伪/继续观察三档）+ 混淆因素清单，写入当次 WORK_LOG。数据出来前写好，防止事后合理化
3. **一次只动一个变量**：多项改动同日上线时（如 10/27 工具+价格清理），必须在预注册中声明无法归因分离，结论降级为「共同效应」
4. **复盘先指标后结论**：先跑复核脚本输出指标，再对照预注册阈值下结论；样本 <100 时给置信区间，不下强结论
5. **关键词数据缺口**：Google 查询词被剥除（referrer 无 q=），唯一途径 = Search Console——**2026-10-27 已接入 ✅（GSC 所有权自动验证通过）**；Yandex 部分保留查询串，复核时顺查
6. **手机端视觉同步（2026-11-03 用户定案，长期生效）**：任何功能/文案/页面改动，**必须同步完成手机端视觉适配**——标准 = 短段落、16px 正文、≥2.5rem 触控目标、窄屏堆叠布局（flex-col sm:flex-row）、svg/canvas 全宽自适应；**交付验收必须含 390px 移动视口 E2E 用例**
7. **文案 native 标准（2026-11-03 用户重申，长期生效）**：但凡有文字改动（含标题/meta/UI/文章/邮件），一律按母语者水准撰写——en 无中式英语、ja です/ます体+体言止め、ru 语气自然（content-factory §3 标准）；ko 按降级政策回退 en；**任何一处机翻痕迹都不允许上线**

### 🤝 会话约定（2026-11-05 用户定案）

- **「退下」= 自动保存信号（长期生效）**：用户在会话中打出「退下」两字时，Claude **立即自动**执行工作记录存档，无需再询问确认——流程：① 新建/更新当天 `WORK_LOG_YYYY-MM-DD.md`（记录本轮全部事实、结论、待办）② `git add` + `git commit`（`docs:` 风格中文说明）③ `git push origin master`。存档内容必须遵循「事实与假设分开写」规范。

### 🔎 SEO 数据管线（GSC 2026-10-27 接入）

- GSC 资源：`https://www.culture-of-china.com/`（URL-prefix）——**用户此前早已部署**（sitemap 10/26 已读、320 页已发现）；数据起始日以成效页实际区间为准，1-3 天延迟
- **消费流程**：用户在 GSC「成效」页导出 CSV（查询维度 = 看搜索词；网页维度 = 与 Visit 表 join 对比 CTR/PV）→ 放桌面 → `node scripts/ingest-gsc.cjs <csv路径>`（表头中/英/繁自适应；网页维度自动 join Visit 表并标记无记录 URL）
- 复核节奏：与每轮流量复核同步导出（下次 = 11/3 girl 页实验复核）；**查单页真实搜索词** = GSC 成效页按「网页」过滤该 URL 再导出查询维度

## 🔔 续费台账（2026-10-29 建立）

见 **`RENEWAL_LEDGER.md`** —— 所有付费/续费项集中登记。**每轮会话开场先查台账**，7 天内到期的第一优先级提醒用户。待用户提供域名到期日/卡到期日后，cron 加自动提醒 watchdog（≤14 天邮件提醒）。

## 开发工具

### 🛠 运维验证速查（重要，别重复探索）
见 **`OPS_RUNBOOK.md`** —— 时区坑、生产库直连警告、支付/部署/Render 验证 2 分钟路径、环境变量审计清单。
复用脚本：`node scripts/review-queries.cjs`（复核五件套，`SINCE=` 参数化窗口）· `node scripts/probe-checkout.cjs`（支付通道探测，自动清理）。

### 🧪 测试模式（跳过数据埋点）
在任意 URL 后加 `?test=1` 即可进入测试模式，当前浏览器 1 年内所有访问不写入 Visit 表、不影响日报统计。
- **开启**：访问任何页面 `?test=1`（cookie 自动设置，参数自动移除）
- **关闭**：访问任何页面 `?test=0`
- **实现**：middleware 设置 `cc_test_mode` cookie → AnalyticsTracker 客户端跳过 → `/api/track` 服务端跳过
- 部署前务必确认已关闭测试模式（或关闭不影响，只是你自己的访问不被统计）

- **说明书同步惯例(12/27 用户定)**:音箱/机器人等任何功能的**优化与新操作方法,默认同步更新多语言安装与使用说明书**(docs/speaker-kit/INSTALL-*.md 与 /speaker 系列页面),不允许只改功能不改说明。桌面交付物 = **五语言合订本一份**(.txt/.docx,国际惯例:一份说明书含 5 种语言),由 `scripts/gen-speaker-manuals.py` 一键重生成(默认只出合订本;`--singles` 才追加单语版),功能/政策变更后重跑即可桌面同步。

- **/admin IP 白名单(12/28 用户定)**:中间件拦截 /admin 与 /api/admin/*,仅 ADMIN_IP_WHITELIST(逗号分隔,支持 IPv4/IPv6 精确与 CIDR)内 IP 可访问,其余 404;未配置不拦截(超管鉴权兜底)。**IP 变动维护**(换地方办公/换网):到新地点后浏览器开 https://ip.sb 查出口 IP,然后 `node scripts/admin-ip.cjs add <IP或CIDR>`(本地+Render 同步并自动触发部署,约 2-3 分钟生效;del 同理,list 查看)。注意:Render 改环境变量本身不会自动重新部署,必须走本脚本的部署触发。

## 近期状态 (2026-12-25)

- **线上版本**：`51f0c11`（uk 政策页翻译 + 全站邮箱统一；生产已验证）
- **🌐 uk 政策页翻译**：`/uk/privacy`、`/uk/terms` 全量 native 乌克兰语（11/5 欠账交付）；en/ru/ja/ko 零改动；390px E2E 通过
- **📮 邮箱统一（Meta 认证准备）**：全站联系邮箱统一 `contact@culture-of-china.com`——privacy/terms/about/messages 旧域名 easternwisdom.app 残留 12 处清零；联系表单收件 = Zoho contact@（Render env 已切换部署）；Resend 域名验证确认早已完成；**Meta Verified 订阅记账待用户操作**
- **观察期**：1/3 uk 复判 + ru 加码判定；12/30-31 Render 带宽月底检查
- **待办**：VK 手机流量（随时）；NFL 1/15 止损线；Meta Verified 订阅记账（用户侧操作）

## 近期状态 (2026-12-24)

- **线上版本**：`290e0be`（选择器移除 + /api/stats force-dynamic；生产已验证）；本日为 12/20 两节点补做 + Render 档位定案 + Zoho 域名邮箱开通 + 意图选择器二判
- **🔧 Render 档位定案**：服务实为 **Hobby 免费档**——8/28「升级 Starter」从未生效（账单无 $7；9/10 月仅 ~5.2 元带宽按量，11 月起无账单）；根因 = `render.yaml` 写死 `plan: free`，blueprint 同步强制回退。**升档必须同时改 `render.yaml`**。带宽 5GB/月内含，12/24 已 >70%，月底可能轻微超（按量计费推算几毛钱级）；规矩 = **每月下旬查一次 billing 用量**
- **📮 Zoho 域名邮箱（Meta 认证用途）**：Zoho Workplace 标准版 ¥375/年（5 用户起订，已登记台账）；`contact@culture-of-china.com`（机构名 Chinese Culture Studio，与官网品牌一致）；✅ 12/24 验证全绿 + 双向收发实测通过；DNS 原有记录（A/www/Resend/SES/DMARC）零损伤
- **uk 预案 A 判定（12/20 节点）**：字面达标（uk 页窗口 CTR 0.549% ≥ 0.5% 阈值，17 点击/3,094 曝光，对照首 4 周 0.22% 为 2.5×；大词仍 0 点击）→ 但 n=17，CI [0.29%,0.81%] 跨三档 → **延窗 1/3 复判**；boy 页扩展暂缓；政策页乌语翻译可先行（待拍板）
- **GSC 批次 2 canonical 复检**：wedding-dates-2026 ✅ 已认领（12/16 起，位次深属排名问题）；iching ❌ 仍重复页 → 接受现状结案
- **意图选择器二判（12/23 节点，12/24 补跑）**：参与率 5.98%（CI 4.6%-7.4%，支持线 10% 高置信排除）→ **证伪 → 已移除并生产验证**（`22b488f`；390px E2E 无溢出、0 JS 错误）
- **观察期**：1/3 uk 复判 + ru 加码判定
- **待办**：政策页乌语翻译（待拍板）；VK 手机流量（随时）；NFL 1/15 止损线；Meta Verified 订阅（订阅后登记台账）

## 近期状态 (2026-11-05)

- **线上版本**：`9c0a622`（uk girl 页实验；生产已部署验证，11/5 深夜）
- **本轮**：11/5 大复核（流量稳、RU 真实流量骤降挂观察、破 0 未实现 ~84 天、GSC 三维度累积正常、发现乌语查询 545 曝光 0 点击）→ uk 实验预注册并上线（详见 `WORK_LOG_2026-11-05.md`）
- **📅 复核节奏（用户 11/5 定案）**：下一次大复核 = **2026-11-24**（en SEO 4 周判定 + RU 流量趋势确认 + uk 数据中期一瞥）；uk 实验终判 = **~12/3**（预注册阈值）；NFL 止损线 = 1/15
- **待办**：uk 政策页（privacy/terms）乌语翻译（实验验证通过后）；触控目标 ≥2.5rem 全站统一（历史遗留）；RU 流量下滑观察；girl 页意图选择器实验设计；offer 组首亮相观察

## 近期状态 (2026-11-03)

- **线上版本**：`3b6a712`（终态；Render 已部署生产验证）
- **复核结论**：① girl 页工具实验**证伪**（参与率 4.6% <10% 阈值，但使用者 CTA 率 66.7%）→ 下轮上意图选择器 ② 付费墙新断点 = 确认层不继续（样本 1）③ 破 0 未实现（~82 天 $0）④ 农历转换器 15 用/周最佳 ⑤ 召回邮件 0 打开 ⑥ ⚠️ **GSC 生产 401 待修**（授权账号与 GSC 权限账号疑似不一致）
- **待办**：offer 组首亮相数据观察（pay_smart_click/付费破零）；girl 页意图选择器实验设计；11/24 en SEO 复核；NFL 1/15 止损线；GSC 报表跑全量

## 近期状态 (2026-10-27)

- **线上版本**：`bce90ed`（终态；Render 已部署生产验证）
- **GSC 全链路自动化已激活（10/29）**：OAuth 桌面客户端 + refresh token（Render 环境变量）→ cron 每日取数 GscPerformance 表（实测 page 104/query 99）→ `gsc-report.cjs` 报表 + A 线词源。**教训归档**：Next 构建期会静态探测 API 路由并真实执行——重路由必须 `force-dynamic`（cron 曾因此连败 6 次构建）
- **GSC 修复终局（11/3）**：OAuth 路线因「本地/Render 双环境共用 refresh token 导致 Render 铸 token 即失效 + 授权页 400」被弃；**改回服务账号路线并验证成功**（生产 cron 实测 page 100/query 97）。教训修正：SA JSON 从未导致构建失败——真凶一直是静态探测；OAuth 凭证保留作备胎
- **程序化内容管线 A 线（10/28 晚）**：竞品 sitemap 热词 → 引擎模板生成（dates/zodiac/lunar 三型，事实零编造）→ `/insights/[slug]`（GEO 结构）→ cron 每日 ≤2 篇 → IndexNow/sitemap。首跑 4 篇生肖 2027。**B 线 AI 草稿 + 人工闸门后置**（status=draft 字段已预留）；预注册：4 周后 /insights/* GSC 曝光 ≥50 且 CTR ≥1%
- **竞品互动功能交付①+②（10/28 下午）**：① 农历转换器 `/tools/lunar-calendar`（内嵌 CNY-2027/auspicious-dates，引擎零成本复用，4 语言 native 文案）② 命盘图表+分享卡片（免费八字预览新增四柱+五行环+PNG 下载+原生分享，Astro-Charts「图表即营销」模式，手机端优先）；实验预注册 §⑦：转换器参与率 ≥30% 支持、分享事件 ≥5 次/4 周支持
- **破 0 冲刺（10/28，预注册 `WORK_LOG_2026-10-28.md` §③）**：付费墙结账确认层（价格+清单+信任徽章→Continue→按钮）+ 首单 offer A/B（指纹分桶 $1.99）+ email 采集 A/B；新埋点 paywall_confirm_shown/offer_shown/confirm_continue/email_variant_a|b/email_filled_a|b；召回邮件脚本已备，**实发待用户确认收件人**
- **en 起名页 SEO 实验（§⑭ 预注册）**：girl 25→100 名分组 + boy 25→50 名（兑现 title 承诺）+ H1 对齐 + FAQ 扩充 + 内链 + sitemap 提权；**ru/ja 零改动 = 对照组**。基线 en girl 位次 24.47/CTR 0.65%、en boy 20.94/0.67%；4 周后 GSC 复核：位次 ≥5 位提升或 CTR ≥0.3pp = 支持，位次降 >3 位 = 证伪——① 起名指南页（girl/boy）内嵌**免费名字预览工具**（年份→候选名+生肖五行，3 次/天限流+升级卡，复用 datecheck 模式，4 语言）② `/naming?gender=&year=` 深链预填 ③ 新埋点 `guide_tool_name_preview/_limit/_cta` ④ 顺手修全站残留旧价 $1→$5.99（8 guide 页 + JSON-LD + 布局 meta）。另：10/19→10/27 流量埋点复核存档见 `WORK_LOG_2026-10-27.md`
- **GSC 状态复核（10/27）**：资源**此前已部署**（sitemap 10/26 已读、320 页已发现，无需任何动作）；消费管线 `scripts/ingest-gsc.cjs` 已建（CSV 解析 + Visit join，实测通过）
- **GSC 首析（10/27 晚，3 个月数据）**：① **意图假设证实**——top1000 查询 0 交易词，全是名单类信息型查询 ② girl 页=流量心脏（ru 395 点击/位次 7.35 首页，+en+ja 占全站 39%）③ **新发现 en 版排名结构性落后**（en girl 位次 24.47 第 3 页 vs ru 7.35，CTR 0.65% vs 1.74%）④ 低 CTR 优化候选 23 行 ⑤ ja 73 点击/ko 仅 2 点击（ko 降级再获实锤）⑥ 点击逐月增长 34→215→439→533。详见存档 §⑬
- **ko 降级定案（10/27 晚）**：日/韩版保留评估结论 = ja 留（JP 真实搜索 37/月 + 可付款市场）、ko 降为 URL 兼容层（KR 真实用户终身 5 次、0 互动 0 订单、11/15 guide 页本就 en 回退）——`src/i18n.ts` 已实现 ko 加载时 en 自动回退，新内容不再翻译 ko；另发现 Atlanta 10/02 一次性整站爬虫（~205 行）污染 ja/ko 统计，观察不处置
- 热页面漏斗分析（**假设分级，勿当结论**）：事实 = 93% 单页即走 / CTA 点击 6.5% / sticky 0 点击；假设 = ①意图错配（RU 段已被 Yandex 查询串直接证实：「китайские имена женские」等 3 条真实搜索词；**Google 段仍为推断**）②68% 独联体阅读型/不可付款客群 ③缺互动钩子 ④CTA 位置。本轮工具嵌入 = **该假设的实验**，指标与判定阈值已预注册（存档 §⑧）
- **网站健康**：生产 200 ✅ / 邮件去重 ✅ / NFL 同步 ✅ / 日报正常，revenue 连续 0
- **流量**：真实 ~106/天（-8% 持平）；US 151 / RU 90 / CN 64 / SG 64 / **ID 53 新晋前五**；`/ru/guide/chinese-name-girl` 112 继续第一；社媒引荐 0；**AI 搜索引荐首现（ChatGPT 3 + Copilot 3）**
- 🎯 **Smart Buttons 新埋点首次捕获**：10/20 双解锁（LT 俄侨 + GB）→ `pay_smart_buttons_revealed/render_ok` ×2 全成功，**`pay_smart_click` = 0** —— 测量盲区关闭，断点定性为「按钮渲染正常、用户不点击」（行为层，非 bug）
- **订单**：窗口 12 笔全免费/弃单，paid=true 仍 1（8/13 沙盒），收入连续 ~74 天 $0；两解锁者均未留邮箱 → 挽回邮件未触发
- **待办**：Reddit/TG 凭证（用户侧）；W4 决策点（~11/2）准备 offer 实验；付费墙 email 采集强化评估；**girl 页实验观察（~11/3 按预注册指标复核，脚本 `scripts/review-name-preview.cjs`，**顺带 GSC 导出查询维度按 girl 页过滤 + 网页维度两份 CSV 放桌面**）；**en SEO 实验 4 周复核（~11/24，GSC 位次/CTR vs 基线）**；**破0实验观察：pay_smart_click/付费是否破零（offer 组 vs 对照）、email 留资率 a/b、confirm→pay 流失**；**召回邮件**已执行 ✅**（10/28 双击 bat，Resend 实测 13 封全部 scheduled：RU 组 16:00Z/NL 18:00Z/NY 23:00Z/NZ 次日 06:00Z）****；ko 降级生产已验证 ✅（/ko 页面 200 + en 回退生效）

## 近期状态 (2026-10-21)

- **线上版本**：无代码变更（`b690d9f`，10/19）；本次为 Supabase 邮件复核 + 存档。完整存档见 `WORK_LOG_2026-10-21.md`
- 事件：用户提供桌面 `123.txt` = Supabase 邮件（~10/20 发出）——**2026-10-30 起不再为已有项目 `public` schema 的新建表自动授予 Data API 访问权**；现有表不受影响、保持当前授权；10/30 后新建表须在创建它的 migration 内显式 GRANT，否则 supabase-js/PostgREST/GraphQL 报 "permission denied"

### ✅ 复核结论（2026-10-21）：零影响，无需任何动作

- **线上实测**（`db-security-audit.cjs` 只读复核）：6 表（Purchase/Visit/DailyReport/Subscriber/DailyEmailLog/NflResult）RLS 全开、anon/authenticated 表级授权 **0 条**——9/29-9/30 加固状态保持，无回退 ✅
- **应用不走 Data API**：全部 DB 访问经 Prisma 直连 `postgres` 角色（BYPASSRLS）；`src/` 0 处 supabase-js、env 无 anon key；NflResult/DailyEmailLog 为 raw SQL 表，同样经 Prisma 访问 → 新建表即使无 Data API 授权也不影响应用
- 邮件列出的受影响场景（新项目 / preview 分支 / 本地 `supabase db reset`）本项目均不适用——Prisma db push + 自有 SQL 脚本建表，从未用 Supabase Migrations，无 preview 分支
- **方向一致**：新默认行为 ≈ 项目既有规矩（建表即开 RLS + REVOKE anon/authenticated），相当于 Supabase 官方默认追平了我们的加固
- **长期规矩不变**：今后新建表继续「建表 → 立即 ENABLE RLS → REVOKE anon/authenticated」，无需补任何 GRANT
- ⏳ 无新增待办；仅当未来决定引入 Data API（客户端 supabase-js 直读）时才需显式 GRANT——与当前零暴露姿态相悖，触发前先讨论

## 近期状态 (2026-10-13)

- **线上版本**：`4bfc8817`（9/29 Smart Buttons 版本）；本次为 9/28→10/13 流量埋点复核，无代码变更。完整存档见 `WORK_LOG_2026-10-13.md`
- ⚠️ **Render OOM 3 次**（9/11、10/4、10/9，各宕机 ~20s），均 `oomKilled 512Mi`；API 报 `plan=free` 与「8/28 升 Starter」记录矛盾，**待 dashboard 核实档位**。free/starter 同为 512Mi，OOM 根源是内存上限
- **流量**：真实 1834 / 日均 ~115（较前窗 +45%）；US 522 / RU 202 / SG 188 / PH 96（新进前五）；`ru/guide/chinese-name-girl` 继续第一
- **漏斗**：✅ `paywall_unlock_click` 破零 = 3（曼谷/莫斯科州/达拉斯）；❌ `pay_click` = 0 —— 断点下移至「解锁 → PayPal 按钮」，待真人浏览器验证弹窗渲染
- 免费漏斗通畅（17 免费完成 + 5 带邮箱 + 2 订阅）；**收入连续 ~62 天 $0**（paid=true 仍 8/13 沙盒 1 笔）
- 监控盲区：GitHub cron `*/10` 实际运行 2.5–10h/次，两次宕机未被监控捕捉（仅 Render 邮件）
- 国内直连 Supabase 5432 被墙；代理 7890 + Supabase Root 2021 CA 可完整 TLS 校验直查（根证书指纹 `807025AD50D4ED219D2C9C7D299C004F824EB00CF7F65AFEF607D07B72E6CAFA`）
- 本次提交：存档 10/13 复核 + 推送 9/30 遗留 3 commit（安全会话文档/脚本）
- **每日邮件去重修复**（`ac67790`）：订阅者曾一天收两封卦象邮件——根因是两个发送器（根布局 AutoDailyReport 首次页面渲染 / `/api/cron`）都无条件发送且无去重。修复 = `DailyEmailLog` 表（date 主键 + RLS）抢占式单次发送（INSERT ON CONFLICT DO NOTHING），谁先到谁发，第二个自动跳过；daily-seo curl 超时 60→120s。建表脚本 `scripts/email-dedup-setup.cjs` 幂等可重跑

## 近期状态 (2026-09-30)

- **线上版本**：无代码变更（本次为安全复核 + 脚本资产），生产 Render 自动部署未触发
- **本次提交**：`e4d5ad3`（脚本更新 + 存档，生产执行待授权）→ `0215963`（用户授权后生产执行并验证，最终态）
- 事件：用户提供桌面 `123.txt` = Supabase 安全告警邮件（快照 2026-09-27，项目 `chinese-culture` ref `vnktcrolpcyktduldpfm`）→ 要求复核是否已处理

### ✅ 复核结论：9/27 告警的 `rls_disabled_in_public` 已于 9/29 修复并生效

**线上实测（只读复核，2026-09-30）**：
- 4 表 RLS 全开（`relrowsecurity=true`）✅；anon/authenticated 表级授权 **0 条** ✅
- 实弹探测：`SET ROLE anon` 读 Purchase → `permission denied` ✅（漏洞已关闭）
- postgres 应用角色 4 表无损且数据持续增长（Purchase 54 / Visit 4741 / DailyReport 76 / Subscriber 2）✅
- 告警邮件快照（9/27）早于修复时间（9/29），Supabase Advisor 下轮扫描后条目才会消失——与 9/29 待办一致，无需额外动作

### 🔧 补漏发现与修复（sequence 默认授权 + 脚本 CRLF bug）

**复核中发现两处遗漏**：
1. `db-default-acl-fix.cjs`（9/29）只撤销了 TABLES + FUNCTIONS 的默认授权，**漏了 SEQUENCES**：`pg_default_acl` 显示 postgres 在 public schema 新建序列仍会自动授 anon/authenticated `rwU`。风险低（序列本身读不到数据，且有表级 RLS + 撤销双保险），但为彻底闭环已补上
2. 四个 DB 脚本的 `.env.local` 解析用 `split('\n')`，文件为 CRLF 行尾时**正则全部失配、URL 为 undefined**（9/29 后 .env.local 被某编辑器转为 CRLF，脚本实际已不可直接运行）→ 全部改为 `split(/\r?\n/)`

**脚本更新（4 文件，已语法校验并执行）**：
- `db-default-acl-fix.cjs`：新增 `REVOKE ALL ON SEQUENCES FROM anon, authenticated` + 序列探针验证（建临时序列 → 检查 anon 零权限 → 删除）
- `db-rls-fix.cjs` / `db-security-audit.cjs` / `db-security-audit2.cjs`：CRLF 解析修复

**执行与验证（2026-09-30，用户明确授权后）**：
- 生产库运行 `node scripts/db-default-acl-fix.cjs`：TABLES/FUNCTIONS 撤销幂等重放 ✅ + SEQUENCES 撤销生效 ✅
- 执行后 `pg_default_acl` postgres [public] 三类全部干净：`S {postgres=rwU, service_role=rwU}`、`f {postgres=X, service_role=X}`、`r {postgres=arwdDxtm, service_role=arwdDxtm}`（anon/authenticated 全部移除）✅
- 探针实测：新建表对 anon/authenticated 零授权、anon 读取 DENIED ✅；新建序列 anon usage/select/update 全 false ✅；探针对象已清理 ✅
- `db-security-audit2.cjs` 全量复核：无 SECURITY DEFINER 函数、无视图、无 schema/函数级授权、扩展与登录角色为标准 Supabase 集 ✅

**已知残留（低风险，维持现状，勿重复修）**：
- `postgres` 在 `storage` schema 的默认授权仍在——postgres 角色从不建对象于该 schema，规则不会触发；storage 是 Supabase 扩展自管 schema
- `supabase_admin` 默认授权仍在（9/29 已记录：postgres 非 super 无法改；Supabase dashboard 建表路径仍会授 anon/authenticated）——靠"建表即开 RLS"规矩兜底

**⏳ 待办**：观察 Supabase Advisor 下轮通知确认 `rls_disabled_in_public` 消失（即 9/29 待办 #3，本次无新增动作）

## 近期状态 (2026-09-29)

- **线上版本**：`a361674` Smart Buttons 已上线（+ 同日安全修复 a995407/d43ee72、脚本 c999329、存档 6a7aa0b）

### 🚀 任务 A 完成：PayPal Smart Buttons 双通道（9/17 定案头号任务）

- **凭证**：Live REST App `culture-of-china-web`（用户 9/29 创建，Client ID 以 BAA 开头的新格式）；OAuth/建单/捕获从国内直连 api-m.paypal.com 可用（**无需 VPN**）；Secret 仅在 `.env.local` + Render 环境变量，绝不入 git
- **后端**：`src/lib/paypal-rest.ts`（OAuth 令牌缓存 / Orders v2 create+capture / webhook 签名验证）+ `/api/paypal/orders` `/api/paypal/capture` `/api/webhook/paypal-rest`；`complete-purchase.ts` 抽出三路共享状态机（result 不重生成、payer_email 合并、失败 paid+pending 重试不变式保持）；`/api/unlock` 新增 `mode=smart`（返回 purchase_id + 老 Standard 链接回退）
- **前端**：`PayPalSmartButtons`（JS SDK，funding=card 游客卡 + PayPal 余额）内嵌 PaywallOverlay，取消/失败留在原页不丢上下文；`NEXT_PUBLIC_PAYPAL_CLIENT_ID` 存在才渲染 = **灰度开关**；老 Standard 链接保留为回退（4 语言 `success.smartFallback`）
- **Webhook**：Live 订阅 `6HM339222S067793L`（PAYMENT.CAPTURE.COMPLETED / CHECKOUT.ORDER.APPROVED / PAYMENT.CAPTURE.DENIED，脚本 `register-paypal-webhook.cjs` 注册）
- **验证**：tsc/lint/build 全绿；E2E 主套件 28/28 + 补充 27/27（新增 9 项 smart 用例）；本地 Live 冒烟 SDK 加载 + 真实建单 $5.99；生产部署后 `/api/paypal/orders` 真实建单返回 Live 订单号 ✅；**生产 UI 冒烟（用户授权，9/29 晚）4/4 全过**：成功页加载 → 解锁点击 → SDK iframe 渲染（**card + paypal 双 funding 可见**）→ 点击弹出 PayPal 托管结账界面；测试行（种子 + P2）已全部删除，0 残留；所有测试订单未付款、3h 自动过期
- **Render**：4 个新环境变量已写入（PAYPAL_CLIENT_ID/PAYPAL_CLIENT_SECRET/NEXT_PUBLIC_PAYPAL_CLIENT_ID/PAYPAL_WEBHOOK_ID）；env 变更**不会自动触发部署**，需手动 POST /v1/services/{id}/deploys（本次 dep-datm0ltg）
- **注意**：CAPTURE 意图订单无 void 端点，未捕获订单 3h 自动过期；Render env-vars GET/PUT 响应为分页形状 `[{envVar,cursor}]`
- **下次复核**：pay_click/paywall_unlock_click 是否破零；付费墙智能按钮是否出现真实捕获（Purchase paid=true 新增行）；`pay_smart_fallback_click` 是否有数据

## 近期状态 (2026-09-29) · 上午（安全修复）

- **线上版本**：无代码变更（本次为安全修复 + 脚本资产），生产 Render 自动部署未触发
- 事件：Supabase 2026-09-19 安全告警邮件（用户 9/29 提供截图）→ **`rls_disabled_in_public` CRITICAL**

### 🔒 RLS 安全修复（已完成并验证）

**审计结论（修复前）**：4 表 RLS 全关、0 策略；`anon`/`authenticated` 持有全部表全权限（SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER）→ 任何人凭公开 anon key 经 REST API 可读写删全部数据；实测 `SET ROLE anon` 可读到 Purchase 53 行（含 payer_email/表单 input）。

**修复**（用户授权后执行）：
1. 4 表 `ENABLE ROW LEVEL SECURITY`（RLS 开启 + 0 策略 = anon/authenticated 默认全拒）
2. 双保险：`REVOKE ALL PRIVILEGES ON TABLE` 从 anon/authenticated
3. 验证：anon/authenticated 读表均 `permission denied` ✅；postgres（应用角色，BYPASSRLS）4 表全正常（Purchase 53 / Visit 4578 / DailyReport 75 / Subscriber 2，零数据丢失）✅；生产 health/home/naming 200 ✅；本地 dev 200 ✅

**连接坑（勿重复探索）**：
- `db.*.supabase.co` 直连域名**只有 IPv6 AAAA 记录**（无 A 记录）；CN 网络下 Prisma 需 `?sslmode=prefer` 走直连（TLS over IPv6 可用）；`sslmode=require` 反而失败
- pooler `aws-0-us-east-1.pooler.supabase.com:6543` 是**明文 pgbouncer**（TLS 握手会 `ERR_SSL_WRONG_VERSION_NUMBER`），须 `sslmode=disable`；pooler 用户名 = `postgres.<项目ref>`（如 `postgres.vnktcrolpcyktduldpfm`）
- 无需 VPN

**新资产**：`scripts/db-security-audit.cjs`（RLS/权限/策略/角色只读审计，自动尝试多种连接配置）、`scripts/db-rls-fix.cjs`（幂等修复 + 三角色验证）

**规矩（长期）**：今后任何新表（prisma db push/migrate 建表不自动开 RLS）建完**立即** ENABLE RLS + REVOKE anon/authenticated。

**复发预防（默认权限加固，同日）**：
- 二次审计（`db-security-audit2.cjs`）发现 `pg_default_acl`：postgres 角色在 public schema 新建表/函数会**自动授予 anon/authenticated 全权限**——4 表当初暴露的机制
- 修复（`db-default-acl-fix.cjs`）：`ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES / EXECUTE ON FUNCTIONS FROM anon, authenticated` → 探针表实测新表对 anon 零授权、anon 读取 DENIED ✅
- `supabase_admin` 的默认授权仍在（postgres 角色非 super 无法改）——Supabase dashboard 建表路径仍会授 anon/authenticated，靠"建表即开 RLS"兜底；service_role 默认授权保留不动（Supabase 标准设计）
- 其余安全面扫描干净：无 SECURITY DEFINER 函数、无视图、无函数级授权、扩展标准集（pgcrypto/uuid-ossp/plpgsql/pg_stat_statements/supabase_vault）、登录角色为标准 Supabase 集

### 📊 流量与埋点复核（9/28 00:00 → 9/29 ~14:00，即 9/28 存档后窗口）

- 访问：9/28 总 89（真实 76/DC 13）、9/29 半日 94（真实 82/DC 12）——真实 ~76–82/天，与上窗日均 ~79 持平无回落
- 国家（真实）：US 41 = **RU 41（并列第一，历史首次）**、GB 11、SG 9、PH 6、SI 6、AU 6、FR 6；渠道 Google 63 / Yandex 39 / Bing 13 / DDG 7；**Facebook + Instagram 各 1（社媒 referrer 首次破零）**
- 页面：/ru/guide/chinese-name 23 + chinese-name-girl 17 = 40 次占真实 1/4；156 页日期批次开始出量（wedding-oct-2027 5 / contract-oct 4 / medical-oct·jul 各 2）
- 埋点 32 条：datecheck 13（4 用户：FR Beuvry ×4 / US Tijeras ×4 / US Ontario ×3 / CA Kingston ×2，均未触限流墙）；两条完整免费漏斗 ✅（RU Podolsk 起名 4×preview→完成 9/28 16:57；en 日历 CTA→预览→自定义 $1→提交→完成 9/29 06:05）
- 🔴 pay_click 0 / paywall_unlock_click 0 —— 连续 ~49 天收入 $0；3 笔免费单全无邮箱
- 脚本资产：`scripts/review-traffic.cjs`（六段全景）+ `review-queries.cjs` 补 sslmode 修复（commit `c999329`）

### 🇷🇺 RU 流量上升溯源 + 支付策略评估（定案）

**为何上升（数据实锤）**：9/15–22 真实 0–2/天 → 9/23 跳 17 → 9/28 跳 **54** → 9/29 半日 11。两因素叠加：① **Yandex 排名跃迁（主因）**——窗口 RU 真实 41 次中 39 次来自 ya.ru/yandex.ru，落点集中 /ru/guide/chinese-name（23 次）；8–9 月俄语 SEO 批次在 Yandex 索引节奏慢，排名台阶式跳变（9/23、9/28 两个跳变日）。② `7ab287a` 测量修复后真实行首次可见（次要）。画像 = 小城市住宅 IP、全天分散、只读、零互动（Yandex 阅读型访客）。

**支付策略（勿重复探索）**：
- 硬约束重申：Visa/MC 停俄、МИР 仅国内清算、PayPal 停俄、加密币红线、俄本地收单需俄主体——俄境内用户跨境收款均不现实
- ✅ **分层变现（任务 C 增强版，Smart Buttons 之后开工）**：RU-IP 境内读者 = 不可付款群体 → 免费体验 + **强化俄语邮箱捕获**（现状：ru 页面 40 访问 0 互动、3 免费单 0 邮箱，空白机会）；非 RU-IP 俄语侨民（US/DE/NL 等）= 真付费客群（NJ 全漏斗 / NL Eygelshoven / Мария 历史实证）→ 正常付费墙。实现 = 中间件按 IP 地理分段
- ⏳ **银联双币卡通道 = 第一单后研究项**：俄银行 UnionPay 双币卡跨境消费仍可用；PSP/MoR 扩展（Paddle/2Checkout/PayPro Global 类，类目审核风险）按 9/17 定案挂起，与主体问题一并评估
- ❌ 不碰：加密币、大陆收单、俄本地收单、教唆规避制裁的文案（软提示保持诚实中性）
- 主线程判断：RU 短期是流量资产不是收入资产；头号断点仍是付费墙 0 解锁（非 RU 用户也没人付费），Smart Buttons 不变

### ⏳ 待办

1. Smart Buttons（PayPal Live Client ID 前置）——头号任务不变
2. 任务 C 增强版：RU 分层变现（IP 地理分段 + 俄语邮箱捕获强化），Smart Buttons 后开工
3. 观察 Supabase Advisor 下轮通知确认 `rls_disabled_in_public` 消失；顺手检查 Advisor 其他条目
4. 下次复核：pay_click 破零；datecheck 是否触限流墙；Yandex 起名页流量走势
5. 若未来用 Supabase dashboard 建表：建表后立即开 RLS（supabase_admin 默认授权仍会授 anon/authenticated）

## 近期状态 (2026-09-28)

- **线上版本**：代码 `7ab287a` + docs `963ce72`（9/22 后无代码变更）。完整存档见 `WORK_LOG_2026-09-28.md`
- 本次：9/22→9/28（6.3 天）流量埋点复核 + 要点 3（US/NL+Yandex 疑点）溯源。无代码改动

### 📊 流量（真实 550 / 82%，日均 ~79，较前窗 ~57 **+38%**；峰值 9/27 105 真实）

- 国家：US 130、**RU 89（第 2，配额修复后首次可见全貌）**、AU 38、SG 34、CN 26、GB 23、UA 16
- 渠道：Google 185 / Yandex 106 / Bing 62 / DDG 48 / Ecosia 18，社媒 0
- 页面：俄语起名指南页成第二大流量源（name-girl 69 / chinese-name 31；9/28 Yandex 单日送 47）

### 📍 埋点（窗口 60 事件；9/21–22 骤降已恢复，9/27–28 日 19/18）

- 起名漏斗：preview_bazi 14 → form_submit 3 → free_result 3 → **解锁 0 / pay_click 0**（连续 47+ 天收入 $0）
- Purchase：5 笔免费完成（4 naming + 1 calendar），1 笔带邮箱；abandoned 0；paid=true 全库仍 1 笔（沙盒）

### ✅ RU 修复验证 + 要点 3 溯源（结论反转：非爬虫）

- `7ab287a` 已生效：真实 RU 行 1→17→3→13→5→13→**37**，DC 压制 2–5/天；9/23 RU 事件恢复 6 条
- 9/24 起 RU 真实访客 0 互动事件 = Yandex 排名带来的**阅读型**访客（小城市住宅 IP、全天分散），只读俄语指南页
- **US/NL + Yandex = 真实俄语侨民深度用户**：① 9/27 Englewood Cliffs NJ 走通全漏斗（5×预览→限流墙→提交→带邮箱购买 ✅，`preview_bazi_limit` 破零）；② 9/28 NL Eygelshoven 自定义金额+4×预览（窗口付费意图最强，未提交）；③ 仅 2 行 NL 为 DC 已被标记

### ⏳ 待办（继承 9/22，均未动工）

1. Smart Buttons（PayPal Live Client ID 前置）——头号断点仍是付费墙 0 解锁
2. 下轮复核：NL Eygelshoven 是否提交/解锁；pay_click 破零；9/28 Yandex 起名页流量走势

## 近期状态 (2026-09-22)

- **线上版本**：`7ab287a`（RU 配额修复）；此前 `a9dfed8`。tsc/lint 全绿，已推送，Render autoDeploy 触发
- 今日完成两件事：① 9/17 更新后至今（9/17 17:12 → 9/22，5.3 天）全量流量与埋点复核；② 付费链路 + 事件骤降排查，修掉 RU 配额压制真实用户埋点的 bug

### 📊 流量复核（窗口 9/17 17:12CST → 9/22）

- 总 350 行：真实 301（86%）/ DC 49；日均真实 ~57；较前一周同窗口 410 → 301（**-27%**），峰值 9/18–19 后回落
- 国家（真实）：US 63、SG 27、JP 20、CN 17（全真实、八字预览深度用户）、RU 4、NZ 14、DE/IT 12；来源：Google 103、DDG 43、Bing 35、Yandex 19，社媒 0
- 页面：guide 内容页主导——face-reading 39、CNY-2027 34、ru/name-girl 43（前苏联长尾）；工具页几乎无自然流量（naming 8）
- 事件 46：preview_bazi 13（CN5/US5/CR3）、datecheck 7、form_submit 3、free_result 3；**pay_click 0**、付费 $0（连续 41+ 天）、免费购买 4 笔（2 笔 RU 带 email）、订阅 0
- email 采集（9/17 更新）验证生效：4 笔免费购买 2 笔留邮箱（Melanie 婚礼择日 / Элина 起名）

### 🔍 排查结论

- **付费链路代码健康**：useCheckout → /api/checkout → unlock 全路径验证 OK；生产 PayPal 实测 **LIVE**（`probe-checkout.cjs`，收款 22728717@qq.com，非沙盒）；0 付费尝试 = 真没人点解锁（窗口仅 3 人看到付费墙）
- **系统病灶**：41 天 0 真实收入；历史 3 次解锁全部 PayPal 流失；9/17 定案已定性（付款体验差），**Smart Buttons 未开工**——缺 Live Client ID（用户前置操作，晚间执行）
- **9/21–22 事件骤降（19→10→10→1→2）两个原因**：① 流量构成变化——表单/工具页访问 9/17–20 的 13 次 → 9/21–22 仅 2 次，高意向访客没来（9/21 总访问 53 正常）；② **RU 日配额 bug**（见下）

### 🐛 RU 配额压制真实用户埋点（已修 `7ab287a`）

- 现象：9/20 Элина、9/21 Anastasiia 两笔真实免费购买，全部漏斗事件（form_submit / free_result_viewed / result_free_naming + 表单页 PV）**一条都没进库**；DailyReport 出现 freeTrials=1 vs form_submit=0 的矛盾
- 根因：`/api/track` 的 RU 日配额（3 条/天）统计**所有** RU 行；莫斯科 DC 爬虫每天清晨烧完配额后，真实 RU 用户被全量跳过 → RU 段漏斗分析全盲（RU 恰是历史转化意向最强客群）
- 修复：① 配额检查移到 geo 解析 + isDC 计算之后；② 只统计 `isDatacenter=true` 的行；③ 只跳过 DC 请求，真实 RU/UA 用户始终放行
- 注意：历史丢失事件不可恢复；配额仍有并发竞态（软限流可接受，先观察）

### ⏳ 晚间待办（按序）

1. **PayPal REST App → Live Client ID**（用户前置，5 分钟）→ 按 9/17 定案任务 A 开工 Smart Buttons 双通道（JS SDK 弹窗 + 游客卡 funding，Standard 老路径保留回退）
2. 验证 `7ab287a` 部署落地 + 次日观察 RU 真实用户事件是否恢复（对比 freeTrials 与 form_submit）
3. 定案任务 D：结账前金额确认步骤（点解锁先看 $5.99 确认页再跳 PayPal——历史 3/3 解锁流失疑与此相关）

### 📋 下次复核清单

- pay_click / paywall_unlock_click 是否破零；paid=true 是否有新行
- RU 真实用户事件恢复情况（每日 freeTrials vs form_submit 对照）
- 9/21 起流量走势（是否持续 <50/天）；preview_bazi → form_submit 比率

## 近期状态 (2026-09-17)

- **线上版本**：`a9dfed8`（3 commits：`45318d4` 转化链路修复 → `c466e3a` email 采集 → `a9dfed8` 补充测试套件）
- 本次两轮：① 转化链路 0-bug 修复（pending 卡死 + 付费墙全路径）E2E 24/24；② 全表单 email 采集 + 弃单挽回邮件 E2E 28/28
- **测试资产合计 46 项断言**（`scripts/e2e-purchase-flow.cjs` 主套件 28 + `scripts/e2e-purchase-supplement.cjs` 补充套件 18），tsc/lint/build 全绿，生产部署标记已核
- 晚间新增**付款体验评估定案**（见「支付流程」章节 2026-09-17 决策）：暂不注册香港公司、蚂蚁卡不能收款只作将来 KYC 底子、今晚开工 Smart Buttons 双通道（前置：用户提供 PayPal Live Client ID）

### ✉️ 第二轮：email 采集与弃单挽回（9/17 同日）

**动机**：12 行弃单（$46.93 意向金额）全部无法联系——表单从未采集 email，弃单用户直接人间蒸发。

**实现**：
- 新增 `components/EmailField`：4 个服务表单（naming/calendar/divination/dream）全部加可选 email 字段（`type=email` 原生校验，非必填不增摩擦），`common.form.emailLabel/emailPlaceholder` 4 语言
- **付费墙也加 email 采集**（`PaywallOverlay`）：解锁按钮上方可选 email 框——「Where should we send your full reading?」这是弃单前最后一个挽回触点；`/api/unlock` 接收 email 并合并进订单 input（表单 email 优先，不覆盖）
- **付费后兜底**：PDT 回调解析 `payer_email`、IPN 解析 `payer_email`，无表单 email 时自动写入 purchase input——已付费用户 100% 有联系方式
- **弃单挽回邮件**：`sendUnlockRecoveryEmail`（email.ts）——purchaseRecovery 把 >24h 未付 pending 转 abandoned 时，对有 email 的行发一次挽回邮件（链接直达原免费结果页/付费墙），成功后 input 标记 `recoveryEmailSent` 防重发；无 RESEND_API_KEY 时静默跳过（不标记，下轮重试）
- 验证：E2E 扩至 28 项（email 采集→继承→付费墙兜底→挽回邮件跳过安全）全过；补充套件 18 项（付费墙 email 兜底、IPN/PDT 全路径、三表单 UI 采集）全过；tsc/lint/build 全绿
- ✅ **RESEND 已确认配置**（9/17 生产 cron 探测返回 `email: "sent"`）——挽回邮件会真实发出，下个弃单用户 24h 后即收到；首封发出后看 cron JSON 的 `recoverySent` 字段确认

### 💰 损失盘点（9/5–9/17 复核 + 全库审计）

- **真实损失 = $0**：全库 `paid=true` 仅 1 行（8/13 沙盒测试）；付费后卡死（paid+pending+无结果）行 = 0；无需任何退款
- **机会损失 = $46.93**：12 行弃单金额合计（7 行 $5.99 + 5 行 $1.00），其中 3 个付费墙解锁用户 $17.97 意向最高
- 免费试用完成 14+ 单，0 付费转化；连续 41 天真实收入 $0

### 🔧 触发背景：9/5–9/17 流量复核发现 3 次史上首次 paywall_unlock_click，但全部卡在 PayPal 后流失

三个真实用户（MY travel 择日 / CN 广州俄名起名 / DE 法兰克福俄名起名）点了解锁、跳了 PayPal、都没付款。审计代码后发现转化链路 6 处系统性缺陷：

### ✅ 修复清单（全部已修 + 验证）

| # | 缺陷 | 修复 |
|---|---|---|
| 1 | **cancel_return 指向首页**——用户在 PayPal 放弃/取消后被打回首页，免费结果页（含付费墙 CTA）永远丢失 | `buildPayPalCheckoutUrl` 增加 `cancelReturn` 参数；unlock 流 → 原免费结果页 `/success?purchase_id=P1&free=1`；表单付费流 → 原服务表单页（含 locale 前缀） |
| 2 | **付费后结果重新生成**——PDT/IPN 验证付款后会重新 AI 生成，用户买到的 ≠ 他预览的 | unlock 创建的 P2 **复制原 P1 完整 result**（不重新生成）；PDT/IPN 见 `result` 已存在 → 只标记 paid+completed |
| 3 | **paid=true 但生成失败的行无后台重试**——IPN 返回 200 后 PayPal 停止重投，用户付了钱永远拿不到结果 | 新增 `src/lib/purchase-recovery.ts`：cron 每日扫描 paid+pending+无结果行自动重试生成 |
| 4 | **僵尸 pending 无生命周期**——12 行未付弃单永久挂起污染漏斗 | recovery 把 >24h 未付 pending 标记为 `abandoned`（IPN/PDT 迟到仍可正常完成）；`/api/result` 返回明确 abandoned 状态；success 页新增「Payment not completed + 返回免费结果」UI（4 语言） |
| 5 | **已付费用户再点解锁会二次建单（重复扣费风险）** | unlock 先查 `"unlockFrom":"<P1>"` 的 paid+completed 行 → 直接跳转已购结果页，不建新单 |
| 6 | **unlock 双击产生双订单** | 5 分钟窗口内复用已有 unpaid pending（幂等） |
| 7 | **免费额度 403 死胡同**——服务端拒绝时客户端只有 alert，用户找不到付费按钮 | useCheckout 免费意图一律由服务端裁决（`free = !forcePaid`，不再信 localStorage）；403 时派发 `cc-free-tier-changed` 事件刷新 badge，alert 指向金色付费按钮；付费态 UI（`hasFree=false`）提交时显式带 paid 意图，杜绝"以为是免费结果被拉去 PayPal" |

### 🧪 验证（本次全部通过）

- `tsc --noEmit` / `next lint` / `next build` 全绿
- **E2E 24/24**（`scripts/e2e-purchase-flow.cjs`，Playwright + dev server `PAYPAL_SANDBOX=true TEST_VERIFY_PAYPAL=true`）：免费流程 → 解锁 → cancel_return 指向 → P2 属性（result 复制/unlockFrom）→ 幂等 → PDT stub 付费完成（result 不被重生成）→ 防重复扣费 → 完整结果读取 → 403 免费额度 → cron 僵尸清理 → paid 重试 → abandoned API/UI → 命名页回归
- 生产库当场治理：12 行僵尸 pending 已全部转 abandoned（pending=0），无 E2E 残留
- ⚠️ 注意：12 行 abandoned 均为未付款弃单（paid 全 false），无真实付费丢失

### 顺带清理

- 删除 `src/app/[locale` 垃圾目录（某次历史会话未转义方括号产生的空目录，git 未跟踪）

---

## 近期状态 (2026-09-04)

- **线上版本**：`96b0a93`（9/3 全项目检查）
- 本次为本地开发完成，**尚未提交/部署**（等你确认后 push）

### 🚀 营销第 2 步：社媒矩阵自动化基建完工（代码全部就绪，只差账号凭证）

**新增/重写的模块**（`src/lib/social/` + 4 个 API 路由）：

| 平台 | 实现 | 状态 |
|---|---|---|
| **X/Twitter** | `twitter-api-v2` OAuth 1.0a 真实发帖；每日一卦（4 语言）+ 卦象卡片图；`/api/twitter-post` 重写（原世界杯占位内容废弃） | 代码 ✅，待凭证（免费档 500 帖/月够用） |
| **Telegram** | 既有 `/api/telegram-post` 保留；修复促销帖过时价格 $1 → $5.99 + 加 UTM | ✅ 已可用（需 BotFather 建号） |
| **Pinterest** | 新增 `/api/pinterest-post`（v5 API）：每日卦象图 Pin（4 语言）+ 生肖运势图 Pin（`kind=zodiac`） | 代码 ✅，待 business 账号 + OAuth token |
| **Reddit** | 新增 `/api/reddit-post`：password-grant OAuth，r/iching 每日一卦 **self-post（内容为主，链接在文中）**，en-only | 代码 ✅，待 script app 凭证 |
| **图片生成** | 新增 `src/lib/social/images.ts` + `/api/social/card`：1000×1500 卦象图/生肖图 PNG。**文字用 opentype.js 转 SVG path**（内置 45KB Noto Sans SC 子集字体 `public/fonts/cc-card.ttf`，服务器无需系统字体）。卦线由上下卦象推导（修掉了 17–50 卦 `lines: []` 会画不出卦线的问题） | ✅ 已验证（2026 年马年 Fire element 生肖图正确） |

**统一内容库**：`src/lib/social/content.ts` = 每日一卦文案唯一来源（`/api/daily-social`、各发帖路由、cron 共用），4 语言 × 4 平台。合规升级：
- 所有链接带 UTM（`utm_source=<platform>&utm_medium=social&utm_campaign=daily-hexagram&utm_content=<lang>`），可验证 8/21 referrer 归因修复
- 长文帖（TG/Reddit/Pin description）带 "for entertainment purposes only" 免责声明
- Cron 新增 gated 步骤：`TWITTER_API_KEY` / `PINTEREST_ACCESS_TOKEN` / `REDDIT_CLIENT_ID` 存在才发；`SOCIAL_LANGS` 控制语言
- Admin 面板：Daily Social Posts 卡升级为 4 语言 × 4 平台，新增 **Post/Pin 直发按钮**（用 admin token）

**需要你做的事（凭证）**：
1. X 开发者账号（developer.x.com，Read+Write）→ 4 个 key。**发帖账号 = @Leolisgob**（用户自己的号）
2. Pinterest business 账号 → developers.pinterest.com 建 app → OAuth token + board_id
3. Reddit script app（reddit.com/prefs/apps）→ client id/secret + 账号密码 + 目标 sub（默认 iching）
4. Telegram：@BotFather 建 bot → `TELEGRAM_BOT_TOKEN`/`TELEGRAM_CHAT_ID`
   → 全部填 Render 环境变量（`render.yaml` 已加键位），cron 自动开跑，无需改代码

### 🇺🇸 卦解释英文 native 化（按你要求）

- 逐条审计 `src/data/hexagrams.ts` 英文，修复 12 处机翻/电报体痕迹（例：9.3 "Man and wife roll their eyes"→"Husband and wife turn against each other"；48 "benefits everyone unchanged"→"serves the common good — the well itself never changes"；16.2 "Not a whole day"→"he does not let a whole day pass"）。卦辞/爻辞引文保留 Wilhelm/Baynes 经典译本（母语译者出版译本，读者可辨识）
- **标准固化进 content-factory SKILL.md**（§3 EN 新增"卦/易经英文内容标准"）：引文不重译；新写文字禁名词电报体/中文结构直译；交付前朗读测试
- 现状：`ADVICE_MAP`（64 卦建议）与 `HEXAGRAM_GUIDE`（SEO 文章）本就达标，作为基线

### 📜 64 卦全量爻辞补齐（9/4 同日完成）

- 缺口：44 卦 `lines: []`（17–50、53–62）——影响卦解释页变爻展示 + 变卦推导的爻辞引用
- 新增 `src/data/hexagram-lines.ts`：264 条爻辞（44 卦 × 6 爻），中文 = 传世本周易原文，英文 = Wilhelm/Baynes 传统 + native 润色
- `allHexagrams` 导出时自动合并缺失爻辞；校验脚本 `scripts/check-hexagram-lines.cjs` 断言：64 卦 × 6 爻齐全、无空 textEn、**isYang 与上下卦象几何全量一致**
- 验证：14 天 daily 页变爻区块全渲染；divination 起卦流程 E2E 正常
- commit `feat: 64卦全量爻辞补齐 (44卦缺口)`（本次）

### ⏳ 待办（更新）

1. **凭证填齐后**：先手动触发一次 `/api/cron?token=...` 验证各平台出帖，观察 2-3 天再放开 cron 自动
2. 观察社媒引流 UTM 数据（约 9/10 复核时一起看 referrer 归因）
3. Reddit 前 1-2 周以「参与回复为主、每日一帖为辅」，避免被社区判为 spam；若 sub 有每周发帖限制，改 2-3 帖/周
4. 社媒账号简介/主页链接补上 UTM；Pin 图后续可扩生肖运势图流（代码已就绪 `kind=zodiac`）
5. 发帖幂等（防 cron 重复触发双发）当前靠 Render cron 单实例保证，若接入 GitHub Actions 双触发需加 dedupe 表
6. （可选）爻辞全量后可给卦解释页加「六爻逐爻详解」区块，提升页面深度（SEO 利好，量力而行）

---

## 近期状态 (2026-09-03)

- **线上版本**：`11814fb`（8/28 营销规划定案，代码无变更）
- **域名** ✅ ｜ **Supabase** ✅ ｜ **Render Starter** ✅（无休眠）

### 9月3日：8/29-9/3 流量与转化复核 + 按优先级执行 4 项修复

#### 📊 流量（6 天 273 访问，真实 ~233/85%）

- 日均 ~46（8/21 前 30-40），9/1 峰值 84，趋势缓升
- **国家结构剧变：SG 62 跃居第一（全真实，此前从未出现）**，US 62（44 真）、DE 26（含俄语侨民）、CN 21、JP 15、RU 14（全 DC）
- 页面：guide 53% → naming 15 → calendar 8 → divination 1 / palm 0 / dream 1（其余付费服务基本死）
- 渠道：Google 70 / Bing 45 / DDG 20 / Ecosia 19 / Yandex 15，90% 落 guide 页

#### 📊 转化（重点）

- **真实付费仍 0（连续 27 天）**；窗口内 0 pay_click / 0 paywall_unlock_click / 0 pending → **无人走到 PayPal（非弃单，是没点解锁）**
- 免费试用活跃：3 笔 completed/paid=false，全部真实用户完整走通提交→成功页→免费结果
  1. **Мария Сиднева**（RU 侨民，DE Diez）：6×八字预览 → 开自定义金额 → 提交 → 免费结果 → 4 分钟后回表单 → 未付离开（离付费最近）
  2. **Alverena Ho**（SG）：给 2025 年婴儿取名，12×八字预览消耗完好奇心 → 免费结果 → 走
  3. **婚礼择日用户**（SG）：CNY guide → 4×datecheck → CTA 深链 → 预览×5 → **史上首个 form_submit_calendar** → 免费结果 → 继续免费查日期
- ✅ **8/21 日历深链 P0 修复被真实数据验证**
- 🔴 头号断点从"表单提交"下移到"**付费墙解锁**"：3 人见免费结果，0 人点解锁

#### 📋 8/30 逾期复核清单结果

| # | 项目 | 结论 |
|---|---|---|
| 1 | 埋点修复验证 | ✅ form_submit_naming ×2 / free_result_viewed ×3 / form_submit_calendar 破零 |
| 2 | RU cookie 回退 | ✅ 3 免费单全部看到结果，无锁死 |
| 3 | snake SSR 错误 | ✅ 窗口内无异常 |
| 4 | 真实付费破零 | ❌ 仍 0，且 0 pending |
| 5 | RU 配额 | 3-4 条/天全 DC，空转问题依旧；爬虫节奏未恶化 → 维持现状 |

#### 🔧 本轮执行（按优先级，全部完成并验证）

1. **P1 免费结果截断测试**（起名）✅
   - 免费层结果卡只显示**汉字 + 一句五行钩子**（`freeTeaser`），隐藏拼音/含义/出处/叙事 + 锁提示（`freeLocked`），付费版不变
   - **八字预览限 5 次/天**（localStorage `cc-preview-bazi`，按 UTC 日重置）：第 6 次尝试时预览卡替换为升级卡（`limitTitle`/`limitText`）引导提交；新埋点 `preview_bazi_limit`
   - 依据：Alverena 12 次预览耗尽好奇心未付费 / Мария 6 次
   - Playwright E2E 16/16 通过（截断 6 项 + 限流 10 项，含第 5 次后墙不出现/第 6 次墙出现/计数不变）
2. **P2 SG 流量溯源** ✅ — 结论：SG 62 次并非新市场爆发，而是 **9/1 两个深度漏斗用户**（Alverena 14 时 + 婚礼用户 17 时，均 Google/Bing 搜索进站、全英语）的会话聚集。真正意义 = 英文 SEO 漏斗已能产出走到最深层的用户，支持营销第 1 步英语内容优先
3. **P3 付费墙价格锚点** ✅ — PaywallOverlay CTA 下新增 `priceAnchor`（"From $5.99 — less than a coffee ☕"×4 语言），针对 Мария 开了自定义金额却不付的价格异议
4. **P4 日历免费结果升级钩子** ✅ — 免费结果摘要卡新增 `freeCalendarHook`（"13 类事件 + 时辰指南"钩子），针对婚礼用户反复免费查日期的行为

### 🚀 营销第 1 步开工（9/3）：content-factory skill + 英语日期长尾页第一批

#### 🏭 Content Factory Skill（`.claude/skills/content-factory/SKILL.md`）

固化标准，后续批次免重复探索：
- **语气**：第二人称、好奇心钩子、短句、主动语态；娱乐免责声明
- **SEO 结构模板**：H1=关键词 → intro 2 段 → 工具嵌入 → inline CTA → 真实数据内容 → 禁忌 → 月份/兄弟页导航 → FAQ(JSON-LD) → 双 CTA → disclaimer
- **多语言结构差异（重要）**：禁止逐字翻译。EN native 水准（缩略式/习语/禁中式英语清单）；JA です/ます体+体言止め标题+全角标点；KO 합니다/해요 全页统一+分写法+名词短语标题；RU Вы 尊称+月份属格小写。**en 先行验证后再做下一语言**
- **数据真实性**：吉日/卦象一律调 `src/lib/` 引擎，节令日期用 `solarToLunar` 计算，禁手写
- **QA 清单**：meta 唯一性/内链≥5/alternates 只含已上线语言/build 页数=sitemap 条目/生产抽样 200

#### 📅 日期长尾页第一批：13 事件 × 12 月 = 156 页（en only）

- 路由：`/guide/auspicious-dates/{event}-{month}-2027`（dynamicParams=false，非 en 与坏 slug 均 404）
- 内容：**真实历法计算**（`selectAuspiciousDays` 引擎）——每月 top 3 吉日，第 1 名完整展示（农历/干支/建除/吉神/宜），第 2/3 名只露日期+评分+锁提示（转化保护，与 free 截断策略一致）；鬼月范围由 `solarToLunar` 实时计算（2027 鬼月 = 8/2–8/31）
- 每页：intro 2 段（13 事件各自文化叙事，native 英文）+ dateCheck 工具（eventType 深链预填）+ 3 组 CTA + 12 月导航环 + 13 事件兄弟页互链（27 条内链/页）+ FAQ schema + 面包屑 schema（guide layout 自带）
- 医疗/丧葬页含强化免责声明（非医疗建议；建议咨询专业人士）
- hub 页 `/guide/auspicious-dates` 新增"2027 逐月指南"链接块（en only）
- sitemap +156 条目（en only，不带 ru/ja/ko）；IndexNow URL 列表同步 +156
- 顺手修复：ja/ko messages 残留旧价 $1 → $5.99（8 处）

### 🔍 9/3 收尾：全项目全面检查（156 URL 路由扫描 + 4 语言键对齐 + API 边界）

#### 执行清单与结果

- **构建/类型/lint**：`next build` 通过（含 lint + tsc）
- **路由扫描**：156 URL（39 路由 × 4 语言）全部 200 或预期 404（日期页 ru/ja/ko 404=en-only 批次；robots/sitemap 无语言版；/daily 裸路径本就不存在）——**0 意外失败**
- **API**：health/daily/rss/stats 200；report 401（cron 密钥保护，预期）；checkout 非法 type 400；result 伪造 id 404
- **i18n 键对齐**：en/ru/ja/ko 四语言逐键比对，ru 完美对齐
- **Playwright 回归**（production 模式）：起名八字预览、免费结果截断、价格锚点、日期页 H1/评分卡/工具嵌入/FAQ schema 全过（月份环断言写严了误报，实为 12+2 链接）
- **JSON 有效性**：4 语言文件全部合法

#### 🐛 发现并修复 1 个真实 bug（自 7/25 起潜伏）

**ja/ko guide 页 CTA 显示原始 i18n 键名**（如 `guide.cta.calendar.title`）——7/25 钩子改版给 en/ru 加了 `guide.cta` 节，ja/ko 漏加，`useTranslations` 缺失键时渲染键路径本身。所有 ja/ko guide 页的 inline/sticky CTA 均受影响。
- 修复：为 ja.json/ko.json 补全 `guide.cta` 16 键（disclaimer + 5 服务 × title/desc/cta），文案按内容工厂语言标准撰写（JA です/ます体、KO 합니다체）
- 验证：本地 ja guide 页 0 处原始键名，日文文案正常渲染
- commit `218260d`，已推送

#### 确认非 bug 项（记录备查）

- 11 个 guide 页 hreflang 无 ko：**有意为之**——这些页无 ko 内容（回退 en），8/21 决策 ko 不投入；声明 ko hreflang 反而错误
- 日期页第 2/3 名吉日只露日期+评分：转化保护设计（与 free 截断策略一致），非内容缺失
- `/en/*` 307 重定向到无前缀 URL：localePrefix 设计
- 八字预览限额按 UTC 日重置（北京 8:00 换日）：与 datecheck 工具一致，可接受

#### ⏳ 待办

1. 9 月底评估 Starter 续费（转化是否破零）
2. 营销第 2 步（社媒矩阵自动化）下次会话；日期页 ru/ja/ko 批次等 en 收录数据后再开工
3. 观察：① 日期页 Google 收录速度（IndexNow + sitemap）② datecheck 工具用量（页内嵌工具应推高 `guide_tool_datecheck`）③ 内链带来的付费页流量
4. 下轮复核（~9/10）：① free 截断后 `paywall_unlock_click` / `pay_click` 是否破零 ② `preview_bazi_limit` 展示次数 ③ preview_bazi 用量是否收敛 ④ 付费仍 0 则考虑降 free 预览限至 3/天或整页 A/B

---

## 近期状态 (2026-08-28)

- **线上版本**：`0062849`（8/27 埋点修复已部署验证）+ 本次 infra 提交
- **托管**：Render **Starter $7/月**（2026-08-28 升级 ✅，免费档退役）｜**域名** ✅ ｜ **Supabase** ✅

### 8月28日：失活邮件核实 → 升级 Starter → 保活改监控

#### 📧 早间失活邮件核实（DB 直查，邮件属实）

- Visit 表明细：北京 **05:14:04 → 10:04:08 断档约 4 小时 50 分**，邮件时间（~09:00）落在窗口内 → 属实
- 原因：免费档 15 分钟无请求即休眠 + GitHub cron 调度空档 → 冷启动 30-60s 超 keepalive curl 45s → 探测失败 + 失活邮件
- 恢复：北京 10:04 起真实流量恢复（JP 真人），此后持续正常；升级前实测 health 5/5 200、0.7-3.4s

#### 💳 决策：升级 Render Starter（$7/月，先试一个月）

- 8/27 待办第 1 项 → **完成 ✅**：双币卡绑定成功（Stripe 扣款成功）
- 收益：无休眠 / 无冷启动 / 无 750h 上限 / 无失活假警报；盈亏平衡 = 7 单/月
- 退出机制：随时可降级回免费档；9 月底按转化数据评估是否续费

#### ✅ 升级后验证（8/28 晚）

- `/api/health` **8/8 连续 200**，首字节 0.72-2.15s（无冷启动）✅
- 首页 200（2.5s）/ naming 200（3.6s）✅
- `keepalive.yml` → **`monitor.yml`**：4 组 cron（~531 次/天）→ 单 cron 每 10 分钟 + 失败退出码 → **真实故障才收邮件**，平时零噪音

### ⏳ 待办

1. ~~确认双币卡 → Render 升 Starter~~ **✅ 已完成（2026-08-28）**
2. dream 页 `INVALID_MESSAGE` 偶发错误观察（本地无法复现，疑似特定 Accept-Language 触发）
3. ~~大陆访客付款~~ **不适用**：大陆买家不在目标客群（立项定位，永久排除）
4. **9 月底评估 Starter 是否续费**（转化是否破零；破零即续，否则降级 + 迁 Vercel 免费档备选）
5. **营销开工（下次会话）**：第 1 步 content-factory skill + 英语日期长尾页第一批；第 2 步 Twitter/TG 每日一卦自动化 + Pinterest 图钉流；~9/11 启动第 3 步数字人录播（详见「营销与增长」章节）

## 近期状态 (2026-08-27)

- **线上版本**：`63d9bc9`（埋点时序修复 + 免费结果 cookie 回退 + snake SSR 修复，已部署并验证 ✅）
- **域名** `www.culture-of-china.com` ✅ ｜ **Supabase** ✅ ｜ **GitHub** SSH 已配好（`~/.ssh/config` → `id_ed25519_temp` deploy key）

### 8月27日：8/23 逾期复核 + 全量埋点分析 + P0 修复

#### 📋 8/23 复核清单执行结果（DB 直查）

1. **RU 配额 ❌ 从未生效**——Render 不传 `cf-ipcountry`/`x-vercel-ip-country` 头，`/api/track` 的三级国家限流全在 geo 解析前用 `"Unknown"` 判断 → 永远跳过。之前"≤5/天"是爬虫自然节奏（Moscow DC，4-5 页/批 × 1-2 天/批）。**修复方案（未做）：检查移到 geo 解析后，且只限 DC 流量**——RU/UA 真实用户是当前唯一转化客群，不能全量限
2. **datecheck_limit 0 事件 = 预期**——8/21 后用量 ≤3 次/天 < 阈值 5，限流墙从未展示
3. **日历深链机制 ✅**——8/21 后 CTA 2 → 日历访问 4 → 自动预览 1（8/25 东京真人）→ 提交 0（样本太小）
4. **Referrer 修复 ✅ 生效**——Google 46 / Bing 33 / DDG 28 / Yahoo 14…（8/21 以来）
5. **真实付费 ❌ 仍 0**——但 8/26 是 Purchase 最活跃日（3 条，全是 RU/UA 真实用户）

#### 🔴 8/26 两位真实用户转化事件零入库（已修，`63d9bc9`）

- **Тетяна**（UA，Google → ru guide → naming）：免费试用完成 → 49 秒后二次提交 → PayPal 弃单（pending）
- **Кристина**（RU）：免费试用完成，未尝试付费
- 根因①：`trackClick` 在 `await checkout()`（内部已 redirect）**之后** → 导航竞态吞 beacon → 5 个服务页全部改为**先埋点后提交**
- 根因②：`/api/result` 免费购买 **IP+UA 指纹锁** → Тетяна IP 漂移（Dnipro→Kharkiv，埋点可见）→ 结果 404 锁死 → 页面"Still Processing" → 流失。修复：checkout 下发 `cc_purchase_id` cookie（1h），result 允许 cookie 回退
- 免费轮询 3→10 次
- 本地 Playwright 全链路验证：`form_submit_naming` → `/success` PV → `free_result_viewed` → `result_free_naming` **全部入库** ✅

#### 🔧 其他修复（`63d9bc9`）

- `snake-2027/[animal]` 服务端组件给 client `Link` 传 onClick → SSR 每日刷 13+ 条错误、`snake_mid_cta_naming` 埋点从未触发过 → 抽成 `SnakeMidCTA` client 组件

#### 🔍 支付链路审计结论（重要）

- **生产 = LIVE PayPal**（探测返回 `www.paypal.com` + `22728717@qq.com`），沙盒疑云排除；8/13 `paid=true` 行 = 本地沙盒测试写入共享生产库
- 支付方式 = PayPal 唯一；"Visa/信用卡"仅依赖 PayPal **游客信用卡**（Account Optional 开关，待商家后台确认）
- 弃单归因：① PayPal 对俄不可用（Кристина 硬墙）② 乌普及率低 ③ 免费 1 名 + 锁定 bazi 的钩子不够 ④ 指纹锁（已修）
- **8/27 早 checkout 曾连续 500 后自愈**：Render 免费实例月底不稳（小时数压线 + 失活/保活失败邮件），日志无 `Checkout error:` 行；实例自愈后 200 正常
- Lemon Squeezy lib 已弃用（5/23），大陆主体无法注册；大陆主体备选：跨境收单（PingPong/连连/Asiabill，需企业主体）、HK/US 主体 + Stripe

#### 📊 埋点健康度速览（8/21 后，242 行 / 198 真人）

- 唯一主力 datecheck：终身 84 次，但 8/18 后熄火（8/21 后仅 4）；CTA→日历点击率 23% 全站最高
- 终身哑火：elements 0、dream AI 0、palm 0、daily fortune 0、zodiac match 1、pdf 0、share 0
- 已死工具：quick_oracle（7 月 9 次）、preview_bazi（20 次，全 7 月）
- 新页 `/guide/zodiac-compatibility` 6 天 0 访问（未收录，观察）；snake-2027 季节性死亡（8/21 后仅 4 次）
- Kyiv/Kharkiv 被误列 DC 城市黑名单（真实用户被标 DC，只影响统计）
- 事件命名漂移（`result_free_*` / `guide_cta_*` 旧名）污染历史数据

#### ✅ 支付链路验证（8/27 完成）

1. **PayPal Account Optional（游客信用卡）**：后台确认开启 ✅ + 买家视角实拍：VPN（美国出口 IP）无痕打开付款链接，**「使用借记卡或信用卡付款」入口存在** ✅ → Visa/MC 直付对 PayPal 支持地区买家真实可用
2. **PDT 付款数据传输**：开启 ✅ 且 Identity Token 与 `.env.local` 配置完全一致（`jvQnz…TKi`）→ 付费回跳秒出结果链路通（生产 Render 的 `PAYPAL_PDT_TOKEN` 需在 Environment 里顺手确认同值）
3. 结论：支付基建无断点。剩余约束 = 客群错配（俄卡被 PayPal 硬拒 / 乌普及率低 / 大陆买家不可用），而非支付通道坏
4. **Render Environment 审计（8/27）**：`PAYPAL_PDT_TOKEN` ✅ / `PAYPAL_SANDBOX=false` ✅ / `NEXT_PUBLIC_APP_URL` ✅ / `PAYPAL_EMAIL` 原值不对 → 已改为 `22728717@qq.com` 并探测确认生效（`business=22728717%40qq.com`）✅
5. Render 用量（8/27）：Instance Hours **608.97/750（81%）**，月底预计 ~705h 不爆但贴上限；Keep Alive 失败邮件 = 4 组 cron 存在 >15 分钟空档 → 实例休眠 → 冷启动超 45s 超时

#### ⏳ 待办（用户侧）

1. ~~确认双币卡 → Render 升 Starter（$7/月）~~ **✅ 已于 8/28 完成，详见上方 8/28 记录**
2. dream 页 `INVALID_MESSAGE` 偶发错误观察（本地无法复现，疑似特定 Accept-Language 触发）
3. ~~大陆访客付款~~ **不适用**：大陆买家不在目标客群（立项定位，永久排除）

### 📋 下轮复核清单（8/30 左右）

1. `form_submit_naming` / `pay_click` / `free_result_viewed` 是否有新数据（验证埋点修复生效）
2. RU 用户免费结果是否成功查看（`cc_purchase_id` cookie 回退生效）
3. snake SSR 错误是否从生产日志消失
4. 真实付费是否破零（前提：游客结账已开 / Render 已升级）
5. RU 配额修复方案评估：检查移到 geo 后 + 只限 DC 流量

## 近期状态 (2026-08-21)

- **线上版本**：P1 批次（工具处置 + 新页 + 限流 3→5，Render 自动部署中）
- **域名**：`www.culture-of-china.com` 正常运行 ✅
- **数据库**：Supabase (`vnktcrolpcyktduldpfm`) ✅
- **GitHub**：`git@github.com:lionpon/chinese-culture-app.git` (SSH deploy key)

### 8月21日深夜：P1/P2 批次——哑火工具处置 + 新 SEO 页 + 限流回调

#### 🔧 工具处置（数据：8 天 0-1 使用）

- **移除**：zodiac 计算器从 chinese-new-year-2027 和 chinese-name-boy（意图不匹配）；elements quiz 从 face-reading
- **保留**：chinese-zodiac（zodiac）、five-elements（elements）、dream-meaning（dreamSearch）、iching ×2
- **重定位落地**：新页 `/guide/zodiac-compatibility`（生肖配对，高搜索意图）内嵌 zodiac 计算器 + 底部 CTA → `/tools/zodiac-match`（给死寂的 AI 工具导流）
  - 4 语言自包含内容（12 生肖 × 最佳配对/相冲表 + 六合/三合科普 + 3 FAQ）
  - sitemap + 首页 guides 区已注册（`home.guides.compatibility` × 4 locale）
  - 已验证：4 语言 200 + 本地化标题正确

#### 🔧 datecheck 限流回调 3 → 5/天

- 依据：3/天 让用量腰斩（58/14d → 12/8d）而 CTA 点击率无变化、日历表单仍 0 提交
- 限流墙升级：显示用户最后查询的日期+结果（"Your last check — 2026-09-15: ✅ Success day"）+ 指向该日期的深链 CTA
- RU 爬虫 DB 配额保持 3/天不变（那是国家配额，与工具限流无关）

#### 📋 决策记录

- **ko 保留**：8 天仅 1 真实访问但维护成本≈0，作为长尾市场保留，不再投入
- **DC 城市名单不动**：Amsterdam 真实用户被误标 DC 属实（执行 JS 证明真人），但 isDatacenter 仅影响统计标记不影响任何拦截逻辑；移除会让 NL 真实 DC 流量污染"真实用户"指标，两害相权取其轻
- **AI 工具零流量**：代码无需再改，问题在推广渠道全停（Twitter/TG/邮件均未运营）；新页 CTA 开始给 zodiac-match 导流作为第一步

### 8月21日晚：全站流量分析（8/14-8/21）+ 两个 P0 修复

#### 📊 分析结论速览

- 8 天 252 访问，真实用户 ~188（75%），日均 30-40 无增长平台期
- 结构：指南页 78% / 付费页 10% / 首页 8% / **AI 工具 2%（≈死）**
- ru 内容有真实侨民受众（39 real/8d：UA/AZ/EE/BY/AT/IT…）；ja 有真实日本用户（17）；ko 基本死（1）
- 埋点 8 天仅 33 事件：datecheck 12（限流后腰斩）、日历 CTA 7（最强漏斗）
- **头号断点：日历页 8 访问（全来自 guide CTA）→ 0 表单提交 → 100% 弹回**
- zodiac/elements/dream-search 8 天 0 使用；4 个 AI 工具页 8 天 5 访问
- 8/16 Гульнара（俄语用户经 US 节点）：免费试用 → 12 分钟后付费尝试 → PayPal 弃单
- **系统性问题：Referrer 追踪自上线起就是坏的**——客户端只发 {page,event}，服务端读 /api/track 请求自身 Referer 头（永远自家域名），200/200 条记录全是本站 → 获客归因完全不可用

#### 🔧 P0-1：日历表单意图匹配（commit `88a318f`）

- guide date-check 两个 CTA 现在携带 `?date=X&event=wedding` 深链（wedding-dates 页 eventType=wedding）
- CalendarClient：URL 参数预填单日期 + 默认 wedding + **落地即出免费预览**
- 截止日期改为可选（只填开始日期 = 查单日）；价格选择器移至免费预览出现之后
- 已验证：SSR 预填 markup ✅、预览 API 单日 ✅（无吉日时 totalDays:0 = "这日子不吉"钩子）

#### 🔧 P0-2：Referrer 归因修复（commit `88a318f`）

- 客户端（trackClick + AnalyticsTracker）现在发送 `document.referrer`
- 服务端优先取 payload，过滤自家域名/站内导航 → 存空；外部来源正常入库
- 已验证：外部来源入库 ✅ / 站内导航存空 ✅ / 测试行已清理

### 8月21日：8/9 复核清单执行结果

#### ① RU 爬虫限流 ✅ 配额生效，但重启可打穿 → 已修复

| 日期(北京) | 8/12 | 8/13 | 8/14 | 8/15 | 8/16 | 8/17 | 8/18 | 8/19 | 8/20 | 8/21 |
|---|---|---|---|---|---|---|---|---|---|---|
| RU 写入 | 4 | **14** | 5 | 4 | 1 | 4 | 4 | 3 | 5 | 5 |

- 基线 9/天 → 配额后多数天 ≤5 ✅
- **8/13 = 14 条**：当天 7 个 commit 推送 → Render 多次重启 → 内存 Map 清零，配额被打穿 3 次（5×3）
- **修复**：日配额改为 DB 支撑（`/api/track` 写入前直查 Visit 表 24h 计数，`COUNTRY_DAILY_MAX` 5→3，按清单规则触发降级），重启免疫
- 全部 RU 流量仍为 DC（Moscow），模式不变：~2h/次 × 4-7 页

#### ② 新埋点：datecheck 爆火，其余哑火

- `guide_tool_datecheck` **58 次/14天**，页面仅 39 访问 → 参与率 149% 🔥（8/13 上线即爆）
- 8/13 后每用户每天最多 3 次 → **3/day 限流实际生效** ✅（8/15 US 用户 3 次后被升级卡拦截并点击 CTA）
- `guide_tool_datecheck_cta` 1 次 · `guide_tool_cta_calendar` 9 次 → 点击率 15.5%，**全站最高 CTA** ✅
- `guide_tool_dream_search` **0** ❌ / `guide_tool_zodiac` 1 ❌ / `guide_tool_elements` **0** ❌（对应页面 8/47/32 访问）
- **修复死埋点**：`guide_tool_datecheck_limit` 恒 0 根因 = 限流后输入框被升级卡替换，`check()` 内埋点永远无法执行 → 改为限流墙实际展示时触发（`trackLimitOnce` + useRef 防重）

#### ③ 转化漏斗：进展有限，真实付费仍 0

- 付费服务页 41 次/14天（2.9/天 vs 整改前 2/天）→ 突破"5天10次"目标 ✅
- **但 calendar 页 12 访问 → 0 次表单提交** ❌ datecheck CTA 点击者全部流失在日历表单 → 下轮重点调查
- 免费试用破零 ✅：8/16 RU 真实用户 Гульнара Хабибуллина（非 DC）用完起名免费试用 → 走到 PayPal 后弃单（pending，12 分钟后）
- **真实付费 = 0** ❌ 唯一 paid=true 是 **8/13 22:07（北京时）沙盒实弹测试**（与 commit `153e8b5` 22:12 时间吻合，即最近工作记录那天）
- **已清理**：DailyReport 8/13 `revenue=1` 测试污染 → 清零（UPDATE 已验证）

#### ④ 微工具扩展判断：暂缓盲目扩展

- datecheck 成功要素 = **工具与页面意图高度匹配** + 低摩擦输入（auspicious-dates 访客本来就想查日期）
- zodiac/elements/dream-search 哑火 = 意图不匹配（CNY-2027 访客不是来算自己生肖的）
- **下一步选项**（待定）：
  - a) 哑火工具重定位到意图匹配页（zodiac→chinese-zodiac 页、elements→five-elements 页、dream search 保留但页面流量太少）
  - b) 集中火力修 calendar 表单转化断点（12 访问 0 提交）

### 📋 下轮复核清单（8/23 左右）

1. **RU 写入**：DB 配额生效后是否稳定 ≤3/天（含 Render 重启日）
2. **`guide_tool_datecheck_limit`** 修复后是否有数据
3. **日历深链验证**：guide CTA 点击 → 日历页 `preview_calendar` 事件 → `form_submit_calendar` 是否破零
4. **Referrer 验证**：新数据是否出现 Google 等外部来源；评估真实获客渠道
5. **真实付费是否破零**（注意区分沙盒测试与真实交易）

### 8月13日：付款闭环修复（P0）+ datecheck 次数限制

#### 📊 8/9 逾期复核结论（数据直查）
| 项 | 结果 |
|---|---|
| RU 爬虫限流 | ✅ 8/8 起稳定 3-5条/天（配额 5/day 生效），无需再降 |
| 新埋点 | `guide_tool_datecheck` 46次爆火（auspicious-dates 页）；`dream_search`/`elements` 零数据 |
| 付费页访问 | 17次/7天（vs 整改前 10次/5天），提升 ~20% |
| 付费转化 | **0 笔真实付费**。ZA 用户走完起名漏斗+免费试用未付费；AU 用户点了 paywall unlock 后 9 秒从 PayPal 放弃 |
| 关键洞察 | AU 用户连查 31 个吉日却没点 CTA → 免费工具答案太完整，反噬转化 |

#### 🔴 修复1：PDT 快速确认通道从未工作（致命）
- **Bug**：`rm=2` 使 PayPal 将 `tx` POST 到回调 URL 的**请求体**，但 success 页是客户端组件只读 URL 查询串 → `tx` 永远为 null → PDT 从不触发
- **修复**：新增 `src/app/api/paypal/return/route.ts` — 接收 PayPal POST（tx/custom/cm），303 重定向到 `/success?purchase_id=X&tx=Y`，既有 /api/pdt 流程立即生效
- `paypal.ts` return URL 改为 `/api/paypal/return?purchase_id=X`（保留 rm=2）
- 三层保障：POST/GET 回退 + 无 tx 时降级轮询 → IPN 兜底

#### 🔴 修复2：删除支付绕过漏洞
- **Bug**：`/api/result` 对 <10 分钟的 pending 订单**未经支付验证**自动生成结果并标记 `paid=true` → 任何人可 POST /api/checkout 后直接 GET 结果白嫖
- **修复**：彻底移除 auto-create。现在只有 PDT（`/api/pdt`）和 IPN（`/api/webhook/paypal`）两个 PayPal 已验证通道能标记 paid
- success 页付费轮询 90→150 次（5 分钟），给 IPN 留足时间

#### 🎯 修复3：datecheck 工具 3 次/天限制
- localStorage 计数（每日重置），3 次免费后用升级卡片替换工具：「查完整 13 类吉日 + 时辰 → /calendar」
- 新埋点：`guide_tool_datecheck_limit`（触发限制）、`guide_tool_datecheck_cta`（升级点击）
- 目标：把 46 次高热度查询转化为付费动机

#### ✅ 已验证（本地 dev + 生产双环境）
- checkout URL：return 指向 `/api/paypal/return?purchase_id=X` ✅
- POST 回调 → 303 → `/success?purchase_id=X&tx=Y` ✅
- pending 单调 /api/result 返回 pending（不自动完成）✅
- 假 tx 打 /api/pdt 被拒 ✅
- unlock 免费单 → 生成新 pending + PayPal URL ✅
- `.env.local` PDT token 已与生产同步（jvQnzkct...）

#### 🔧 追加修复：闭环弹性 — AI 降级链 + 已验证订单自愈（commit `c3ce440`）

**代测中发现真实 bug**：付费 dream-interpretation 在本机触发 `403 gpt-4o-mini region blocked` → `/api/pdt` 500 → **用户已付钱拿不到结果**；IPN 路径甚至把订单标 failed。生产（Render 美国）虽无地域问题，但 AI 限流/宕机同样会触发。

修复（4 处）：
1. **`src/lib/ai.ts`**（新）：模型降级链 `gpt-4o-mini → qwen-2.5-72b → deepseek-chat`（视觉：`qwen2.5-vl → gpt-4o-mini → gemini-2.0-flash`）。qwen/deepseek 国内可直连 → 本地开发不再需要代理
2. **`/api/pdt`**：支付已验证但生成失败 → 标 `paid=true, status=pending`（不再 500），客户端继续轮询
3. **`/api/webhook/paypal`**：生成失败 → `paid=true, pending`（**绝不标 failed**），PayPal 会重发 IPN 形成天然重试
4. **`/api/result`**：`paid=true && pending` → 自动重试生成（60s 节流）。安全性：只有 PayPal 验证过的订单才可能 paid=true

**测试桩**：`paypal.ts` 内 `TEST_VERIFY_PAYPAL`（需同时 `PAYPAL_SANDBOX=true` 才生效，生产永远不触发）— 用于本地模拟 PayPal 全流程。

**闭环四场景全过**（模拟 PayPal 角色 curl 全链路）：
| 场景 | 路径 | 结果 |
|------|------|------|
| A | checkout → rm=2 POST 回调 → PDT 验证 → 完整结果 | ✅ paid=true |
| B | checkout → IPN 推送 → 完整结果 | ✅ paid=true |
| C | 免费试用 → unlock → 付费 → PDT（AI 降级链 403→qwen 成功）| ✅ 免费单 paid=false / 付费单 paid=true |
| D | 构造 paid=true+pending → 轮询自愈生成 | ✅ completed |

#### ✅ 8月13日晚：付款闭环实弹验证通过（PayPal 沙盒真实交易）

**测试架构**（国内无隧道限制方案）：
- 本地生产模式 `next start`（`PAYPAL_SANDBOX=true`）+ cpolar 隧道 `https://38ece176.r19.vip.cpolar.cn` + 7890 代理出站（`OUTBOUND_PROXY_ENABLED=1`，`src/lib/net.ts`）
- 沙盒账户（developer.paypal.com 用 `22728717@qq.com` 登录）：
  - 商户：`sb-h7ohb52047717@business.example.com`（⚠️ 旧 .env 里的 `sb-fuo7v50414504@...` 已失效，已更正）
  - 买家：`sb-dpcgc52026819@personal.example.com`

**结果**：$1 divination 真实沙盒付款 → IPN（经隧道+代理）→ PayPal 验证 VERIFIED → 结果生成 → `paid=true, completed` ✅
- 未配置沙盒 PDT/自动返回 → 走 IPN 通道 + 手动 Return to Merchant，闭环成立
- 生产（Render）PDT 已配置 → 真实用户体验是秒级返回

**测试中修复的 bug**：CSRF 白名单漏掉 PayPal 域名（真实浏览器 rm=2 回跳会带 `Origin: paypal.com` → 403）— commit `91d475d`

**经验**：dev 模式 + 浏览器缓存会导致"页面显示正常但按钮无响应"，测试前 Ctrl+F5 或直接用生产模式

**本地沙盒测试一键脚本**：`sandbox-test.ps1`（cpolar + 沙盒 env 自动拉起）
**待清理**：测试结束后停掉本地 3000 端口服务和 cpolar 进程

### ✅ 8月9日复核清单（已于 8/21 执行，结果见"近期状态"）

1. **RU 爬虫限流验证**：直查 Visit 表，对比 RU 日写入量
   - 旧基线：~9条/天 → 新预期：≤5条/天（配额已从 10→5）
   - 若仍 >5条/天 → 降配额至 3/day
2. **新埋点验证**：检查以下事件是否有数据
   - `guide_tool_dream_search`（dream-meaning 页搜索）
   - `guide_tool_zodiac`（zodiac calculator 在各 guide 页）
   - `guide_tool_elements`（elements quiz 在 face-reading 页）
3. **转化漏斗复核**：
   - 付费服务页访问量是否突破 5天10次
   - CTA 点击率是否从 ~8% 提升
   - 免费试用/付费是否破零
4. **若微工具有效**：扩展到其余 guide 页面（iching、feng-shui、five-elements、lucky-numbers 等）

### 8月7日：P0 转化修复

#### 🛡️ RU 爬虫配额 10→5（`bot-filter.ts`）
- 5天流量分析（8/3-8/7）显示 RU 每天稳定 9 次写入，爬虫仍持续
- `COUNTRY_DAILY_MAX`: 10 → 5

#### 🎯 4个高流量 SEO 页面嵌入交互微工具
| 页面 | 真实流量 (5天) | 新增工具 | 转化路径 |
|------|:------:|----------|----------|
| `/guide/dream-meaning` | 14 | 🔍 Dream Search（关键词→即时解梦预览） | → `/dream-interpretation` |
| `/guide/chinese-new-year-2027` | 13 | 🐉 Zodiac Calculator（出生年→生肖五行） | → `/divination` |
| `/guide/face-reading` | 13 | 🔥 Five Elements Quiz（2题自测→五行） | → `/palm-reading` |
| `/guide/chinese-name-boy` | 7 | 🐉 Zodiac Calculator | → `/naming` |

策略：被动 SEO 浏览者 → 主动工具使用者 → "下一步是什么？"好奇心 → 点击付费 CTA

---

### 8月4日：流量复核 + 爬虫限流强化

#### 📊 8/2-8/4 三天流量复核（数据库直查）
| 指标 | 8/2 | 8/3 | 8/4 | 合计 |
|------|-----|-----|-----|------|
| 总访问 | 79 | 57 | 16 | **157** |
| 真实用户 | 33 | 35 | 4 | 77 (49%) |
| 爬虫/DC | 46 | 22 | 12 | 80 (51%) |
| 埋点事件 | 1 | 4 | 0 | **5** |
| 付费订单 | 0 | 0 | 0 | **0** |
| 免费试用 | 0 | 0 | 0 | **0** |
| 新订阅 | 0 | 1 | 0 | **1** |

- 8/4 为部分天数据（截至北京时间15:00）
- 俄罗斯爬虫仍占爬虫流量的 95%（76/80），慢速低频（~2次/小时），未被旧版 30/min 阈值拦截
- 美国用户占 42.9%（33/77），日语 10.4%（8/77），多语言 SEO 初显成效
- CN 8 次访问中 7 次来自杭州（开发者测试），实际境外真实用户约 69 人

#### 🛡️ 爬虫限流三层强化（bot-filter.ts）
- 旧版：仅分钟级 30/min 阈值 → 对慢速爬虫无效
- 新版三层：
  1. **分钟级**：5/min 爆冲检测（与 IP 限流一致）
  2. **小时级**：10/hr 累计配额（捕获中速爬虫）
  3. **日级**：10/day 累计配额（捕获慢速爬虫 ← 俄罗斯问题）
- 逻辑：RU/UA 每天写入 10 条后，此后 24 小时内所有写入直接跳过
- Render 冷启动限制：内存 Map 在实例休眠后清空，首次启动后 10 条内不限流

#### 📊 之前 48h 流量分析（8/2-8/3）
- 8/2-8/3：143次访问 → 真实用户仅~51人，57次为数据中心爬虫
- 美国用户占84% · 日/韩SEO页面开始有自然流量
- **致命问题**：所有流量停留在免费SEO内容页，付费服务页零访问
- 48h内仅4个埋点事件 · 0次表单提交 · 0笔付费 · 0次免费试用

#### 🔧 优化1：爬虫过滤增强（`bot-filter.ts` + `track/route.ts`）
- 新增 Hetzner/OVH/俄罗斯Selectel/乌克兰 数据中心IP段
- 新增13个DC城市（圣彼得堡、法兰克福、都柏林、硅谷等）
- 国家级限流：RU/UA >30次/分钟自动拒绝写入
- 三级过滤：IP限流 → 国家级限流 → DC标记

#### 🔗 优化2：SEO页面转化CTA
- **蛇年生肖详情页**（12页）：运势网格后插入上下文CTA → `/naming`
  - 埋点事件：`snake_mid_cta_naming`
- **起名指南页** (`chinese-name-boy`)：名字表格后插入内联CTA
- **解梦指南页** (`dream-meaning`)：CTA前置引导文案

#### 💬 优化3：付费墙文案重写（4 locales）
- 标题 "Continue Your Reading" → **"Your Answer Is Just the Beginning"**
- 所有解锁项从"功能列表"改为"好奇心缺口"叙事
- CTA按钮 → **"See My Full Reading"**

#### 📝 优化4：内容拦截策略评估（已记录，待后续实施）
- 策略："给钩子，不给鱼" — 免费层制造好奇心缺口，付费层给完整答案+故事
- 下一步需实施的具体改动见下方 TODO

---

### ⏳ 8月5日待办（明天复核）

1. **RU 爬虫限流验证**：直查 Visit 表，对比 8/4 vs 8/5 的 RU 写入量
   - 旧基线：~25条/天 → 新预期：≤10条/天（日配额截断）
   - 若仍 >15条/天 → 降低日配额至 5/day 或 3/day
2. **埋点验证**：检查 `snake_mid_cta_naming` 和 `seo_cta_*` 事件是否有数据，评估新CTA的点击率
3. **CTA扩展**：如果中段CTA有效，扩展到 `chinese-name-girl`、`chinese-new-year-2027`、`wedding-dates-2026` 等SEO页面
4. **内容拦截进阶**：选择起名服务（流量最大的付费页）做激进测试 —
   - 免费层：只给第1个名字的**汉字** + 一句五行钩子（隐藏拼音/含义/叙事）
   - 观察免费→付费转化率变化

---

### 7月31日：首页 500 修复 + 用户评价区改版

#### 🐛 首页 500 错误修复
- **症状**：`www.culture-of-china.com` 首页返回 HTTP 500，其他页面正常
- **根因**：`TestimonialSection` 通过 `t("testimonials.items")` 从 next-intl 获取数组数据，SSR 阶段序列化客户端组件 props 时崩溃
- **修复**：extract testimonials 数据到 `src/data/testimonials.ts` 静态文件，组件直接 import，仅 heading 保留 `t()` 翻译
- **Commit**：`2f6ef2c`

#### 🔄 用户评价区 ("What people are saying") 改版
- **之前**：水平滚动容器（`overflow-x-auto` + snap），用户以为是轮播但实际是手动滑动，体验困惑
- **现在**：静态 CSS Grid 2 列布局（手机 1 列 / 桌面 2 列），全部内容一览无余
- 前 2 张卡片顶部金色边框强调 · 左上角大号引号装饰 · hover 微动效
- 移除 "← swipe for more →" 提示和 scroll 埋点，仅保留 impression 埋点
- **Commit**：`09591cb`

### 7月26日：整改后流量复核 + 测试过滤系统

#### 📊 大整改后 24h 流量复核
- 7/25 显示 178 次访问，但其中 150 次为开发者自身测试流量（VPN HK 99 + 本地杭州 51）
- 真实外部用户仅 **~28 人**（PH 热度自然衰减：7/23→75 → 7/24→61 → 7/25→28）
- 28 人全部访问免费内容/SEO 页面，无人进入付费服务页 → **整改效果尚无法评估**
- 定价变化（$1→$5.99）、钩子文案、信任信号等改动尚未被真实用户"触碰"

#### 🧪 测试模式过滤系统
- **开启**：访问 `?test=1` → cookie 自动设置，1 年内所有访问不写入 Visit 表
- **关闭**：访问 `?test=0`
- **三层防护**：
  1. Middleware：拦截 `?test=1`/`?test=0`，设置/清除 `cc_test_mode` cookie
  2. AnalyticsTracker：客户端读 cookie，直接 return 不发请求
  3. `/api/track`：服务端读 cookie，跳过 DB insert
- **Commit**：`0968ef5`

### 7月25日晚：Bug 修复汇总

#### 🔧 FreeTierBadge 布局闪烁修复
- **Bug**：FreeTierBadge 用 `useState(0)` + `useEffect(localStorage)` 导致 badge 初始隐藏，~1s 后突然出现 → 表单内容下跳 60px（CLS）
- **根因**：badge 忽略了服务端 cookie (`cc_free_used`) 已读取的 `initialHasFree`
- **修复**：新增 `initialRemaining` prop，用服务端 cookie 值初始化，useEffect 仅做跨标签页同步
- **影响**：naming / calendar / divination 三个表单页不再闪烁 ✅
- **Commit**：`ebcf76a`

#### 🔗 Product Hunt 横幅链接 404 修复
- **Bug**：首页 PH 横幅链接 `/posts/chinese-culture-studio` → 404
- **修复**：改为 `/products/chinese-culture-studio?launch=chinese-culture-studio-2`
- **Commit**：`5329dbb`

#### ✅ 钩子整改复核
- 确认 commit `13d1480` + `0fdfee2` 已上线，4 locales × 55 处文案全部生效

### 7月25日：全站大整改——定价、叙事、多语言、支付信任

#### 🔴 P0：起名 AI narrative（核心功能改动）
- `naming.ts` 接入 OpenRouter gpt-4o-mini，付费用户自动生成个性化叙事
- 以 "you/your" 人称写 3-5 句，将 Bazi + 名字含义编织成故事
- `NamingResultView` 顶部金色卡片展示 narrative
- `generateNames()` 改为 async，所有 API 路由 await

#### 🔴 P0：定价重构
- 默认价格 `$1` → `$5.99`，预设 `[$5.99, $9.99, $14.99, $19.99]`
- 自定义入口缩小（需点击 "Custom" 才出现输入框）
- `AmountPicker` 新增 `amount_changed_{amt}` + `amount_custom_mode` 埋点
- 5 个服务页面 + SubmitButton + checkout API fallback 全部更新

#### 🟡 P1：全站文案去 "Support" 化
- `en.json` 30+ 处：submit、amount、pricing、success、payment、guide CTA
- PayPal 商品名（`paypal.ts` PRODUCT_NAMES）去 "Support"，补 dream-interpretation
- Terms §3 重写：从 "赞助/捐赠" 改为购买服务语言 + 退款政策
- Footer paymentNote、freeText、heroPricing 全部更新

#### 🟡 P1：解梦/手相结果叙事连贯化
- `DreamInterpretationResultView`：symbols/latentMeaning/wishFulfillment → 合成 "What Your Dream Is Telling You" 叙事 + 折叠详情
- `PalmReadingResultView`：同样 narrative-first 结构
- 付费用户先看到完整叙事，细节可展开

#### 🟢 P2：PDF 下载
- 新增 `DownloadPDF` 组件（jsPDF + html2canvas）
- 5 个 ResultView 全部接入，仅付费用户可见
- 埋点 `pdf_download`

#### 🟢 P2：免费试用 1 次
- 代码 `MAX_FREE=1`，前端 localStorage + 服务端 cookie + SHA-256 指纹三重校验
- 四语言 freeTier 文案统一为温暖风格

#### 🌐 四语言同步
- ru/ja/ko 三个 locale 文件全面同步：定价、去 Support、免费次数、paywall 叙事
- 10 个 guide 页面硬编码价格 `$1`→`$5.99`，FAQ "赞助"→"购买"
- `PaymentTrustBadges` 国际化（trustBadges key × 4 locale）
- submit.paidNote/cardNote 增强：安全 + 即时 + 免注册 × 4 语言

#### 🤖 多语言 AI 结果（双层保障）
- 第一层：dream/palm/naming AI prompt 注入语言指令 → 直接用 ru/ja/ko 生成
- 第二层：`translate.ts` 翻译兜底（calendar/divination/wuxing 算法内容）
- `looksLikeEnglish()` 检测跳过已本地化字段，防止重复翻译
- `useCheckout` 自动从 URL 读 locale，全程透传

#### 🔐 支付信任全链路
- PayPal 商品名去 Support（paypal.ts）
- PDT 金额比对 `mc_gross` vs `input.amount`，差异告警
- `PaymentTrustBadges` 三行信任：SSL · Instant · Refund
- SubmitButton 增加 "or unlock everything" 分隔引导
- 5 个表单页 pricing 横幅新增 `pricing.secure` 信任行

#### 📊 埋点全量覆盖
- 34 个事件覆盖所有交互点（locale-agnostic，自动带路径前缀）
- 新增：amount_changed、amount_custom_mode、pdf_download、form_submit_dream_paid

#### 🔒 合规更新
- Terms §3：定价说明 + 购买性质 + 退款政策
- Privacy：Neon → Supabase（5 处），contribution → purchase
- 日期统一更新为 25 July 2026

#### 📦 本次推送 commits
```
0fa1be7 fix: double-cast NamingInput to access locale field
f189813 fix: ru/ja/ko — payment trust, guide prices, compliance
```
共 20+ 文件，~500 行改动

### 7月25日晚：钩子专项整改——预览缺口感设计

基于分析：免费预览给得太水 → 用户觉得不值钱；钩子设计错了方向 → 欧美用户吃"解决我的问题"而非"大师亲算"。

#### 改动原则
每个 hook 必须制造具体的、可感知的、带私人定制感的"缺口感"：
- ❌ "免费看手相" → ✅ "Your hand reveals what you don't say. One hidden strength, one blind spot."
- ❌ "大师为你择吉日" → ✅ "3 dates in your window score 90+. Check before you commit."
- ❌ "免费取名" → ✅ "See what the Chinese would have named you — based on the exact day you were born."

#### 覆盖范围（4 locales × 55 处）
| 层级 | 内容 |
|------|------|
| 首页 | 5 个 feature card desc |
| 服务页 | 5 个 subtitle |
| 免费工具 | 5 个 subtitle |
| 预览区 | freeTier badge、naming teaser、calendar ctaSub、divination hint/ctaSub |
| Guide CTA | 5 个 desc |

#### Commit
`13d1480` feat: hook redesign — curiosity-driven preview copy × 4 locales

#### 🔍 支付全链路审计
逐节点排查了提交→checkout→PayPal→PDT→结果生成的完整路径，**路径单一干净**，无多余跳转。

#### 🐛 发现并修复：dream-interpretation "Support $X" 按钮无效
- **Bug**：`SubmitButton` 缺少 `onPaidClick` 和 `amount` props，用户有免费次数时点击"Support $X"无反应
- **影响**：解梦的真实用户想付费支持，按钮点击无效，可能直接流失
- **修复**：添加 `handlePaidClick` 函数 + 传递 `onPaidClick` + `amount` props
- **同时修复**：palm-reading 按钮金额显示补齐（之前写死 $1 不反映 AmountPicker 选择）
- **Commit**：`4096ffd`

#### 🏷️ 首页 Hero 价格前置
- Hero 标题下方新增金色价格行："From $1 — pay what you feel it's worth"（4 locales）
- **目的**：用户进站第一眼就知道定价模式，不用走 3 步填完表才看到价格

#### 🔓 PaywallOverlay 信任信号强化
- CTA 按钮：`"Unlock Full Result · $1"` → `"Support & Unlock Full Result"`（去掉 $1 硬编码）
- 底部文案：`"One-time payment · no subscription · instant unlock"` → `"...pay what you think it's worth · from $1"`
- 4 locales 同步更新

#### 📊 新增漏斗埋点
| 事件 | 触发点 |
|------|--------|
| `free_result_viewed` | 免费用户落地 success 页面（看到预览+付费墙） |
| `paywall_unlock_click` | 用户点击付费墙"Support & Unlock"按钮 |

#### 📊 日报分析
- 7/20-7/23 共 10 笔订单，6 笔测试 + 2 笔真实用户（解梦+择日 free trial），0 笔真实付费
- 7/23 PH 上线日：78 访问/18 国，有 pay_click 但未完成支付
- 7/24：32 访问但 93% 为数据中心流量

### 7月23日：🚀 Product Hunt 正式上线

- ✅ **PH 页面**：https://www.producthunt.com/posts/chinese-culture-studio
- ✅ **上线时间**：2026-07-23 00:01 PST（北京时间 15:01）
- ✅ **Tagline**：Chinese Name, I Ching, Palm & Dream Reading — 5 Tools, $1
- ✅ **First Comment**：已发布
- ✅ **网站横幅**：首页 PH 橙红横幅已激活（7/23-7/31）
- ✅ **PH 互动**：已开始给同天上线产品留言

**推广渠道现状**：
| 渠道 | 状态 |
|------|------|
| PH 社区互动 | 🔄 进行中 |
| HN (Hacker News) | ❌ 注册被封（VPN IP 被拉黑） |
| 邮件推广 | ❌ 订阅用户 ~0 |
| Twitter/X | ❌ 无账号（TWITTER_ENABLED 未激活） |
| Reddit | ❌ r/astrology Rule 4, r/InternetIsBeautiful Rule 10 |

**上线前准备提交（7/22）**：
| 提交 | 内容 |
|------|------|
| `0fca8df` | PH 启动计划 + 首页横幅 |
| `0f073d9` | 支付墙重设计（Visa/MC/PayPal 徽章） |
| `f7154e0` | 占卜英文优先布局 |
| `8cbcd44` | 小六壬（PH 后上线用） |

### 7月22日晚：生肖计算器 Bug 修复
- 🐛 **Bug**：生肖计算器年份索引用 `year % 12` 导致所有生肖偏移 4 位（1980 年显示鼠→应为猴）
- ✅ **修复**：`(year - 4) % 12`，中国生肖以甲子年（公元4年）为起点
- 📄 **文件**：`src/data/zodiac-data.ts`（3 行）
- ✅ Build 通过，已推送上线 `2ba5d55`

### 7月22日日间：AI 原生增长引擎 v1（完整版）

#### 🚀 4 个 AI 病毒传播工具（全部上线，API 验证通过）
| 工具 | 路由 | 病毒点 | 转化目标 |
|------|------|--------|----------|
| 🔮 AI Dream Decoder | `/tools/dream-ai` | 梦境解读截图分享 | → `/dream-interpretation` $1 |
| 💕 Zodiac Love Match | `/tools/zodiac-match` | 配对百分比截图疯传 | → `/naming` $1 |
| 🔮 Daily Fortune | `/tools/daily-fortune` | 每日运势卡片分享 | → `/divination` $1 |
| ✨ Name Preview | `/tools/name-preview` | 中文名预览分享 | → `/naming` $1 |

每个工具：免费 · 即时 AI · 分享按钮（Twitter/WhatsApp/复制）· $1 转化漏斗 · 4语言 · 邮件订阅入口

#### 📧 邮件增长引擎
- ✅ 每日邮件发给所有 DB 订阅者（Prisma 查询 Subscriber 表）
- ✅ 邮件内含 4 个 AI 工具推广卡片
- ✅ 4 个工具页面均有 EmailCaptureForm
- ✅ Resend 每日自动发送，已验证通过

#### ⏰ Cron 计时任务
- ✅ 预热新页面（28个: snake-2027 + 4 tools × 4 locales）
- ✅ IndexNow 新增页面推送
- ✅ 日报生成 · sitemap ping · 邮件发送

#### 🐛 修过的坑
- `react/no-unescaped-entities` — name-preview JSX 引号
- em dash `—` 导致 HTTP header ByteString 错误（4 个 API）
- Render 部署流程：Push → 自动构建 → ~2min 上线

#### 📣 冷启动实验
- ❌ r/astrology — Rule 4: No self-promotion
- ❌ r/InternetIsBeautiful — Rule 10: AI-Generated Content
- ⚠️ Reddit 新账号限流 494s
- 🔜 **下一步：Product Hunt 发布**（明天周三最佳时机）
  - 文案已备好（Tagline/Description/First comment）
  - 注册 → https://www.producthunt.com

#### 📦 新增文件清单
```
src/app/api/dream-ai/route.ts
src/app/api/zodiac-match/route.ts
src/app/api/daily-fortune/route.ts
src/app/api/name-preview/route.ts
src/app/[locale]/tools/dream-ai/page.tsx
src/app/[locale]/tools/zodiac-match/page.tsx
src/app/[locale]/tools/daily-fortune/page.tsx
src/app/[locale]/tools/name-preview/page.tsx
```

#### 修改文件
`messages/*.json` · `layout.tsx` · `NavMenu.tsx` · `email.ts` · `cron/route.ts` · `sitemap-ping.ts` · `subscribe/route.ts` · `EmailCaptureForm.tsx` · `CLAUDE.md`

#### 🚀 4 个 AI 病毒传播工具
| 工具 | 路由 | 病毒点 | 转化目标 |
|------|------|--------|----------|
| 🔮 **AI Dream Decoder** | `/tools/dream-ai` | 梦境解读截图分享 | → `/dream-interpretation` $1 |
| 💕 **Zodiac Love Match** | `/tools/zodiac-match` | 配对百分比截图疯传 | → `/naming` $1 |
| 🔮 **Daily Fortune** | `/tools/daily-fortune` | 每日运势卡片分享 | → `/divination` $1 |
| ✨ **Name Preview** | `/tools/name-preview` | 中文名预览分享 | → `/naming` $1 |

**共同特征**：
- ✅ 全部免费使用，无需登录/支付
- ✅ 所有结果设计为可分享卡片（Twitter / WhatsApp / 复制）
- ✅ 每个工具都有清晰的 $1 转化 CTA
- ✅ 4 语言完整支持（en/ru/ja/ko）
- ✅ 埋点追踪完整（submit / result / share / upsell）
- ✅ 全部通过 `next build` 编译，0 错误

**增长逻辑**：免费工具 → 用户体验 wow moment → 社交分享 → 新用户进入 → 循环 → 部分转化 $1

**新增 API 路由**：`/api/dream-ai` `/api/zodiac-match` `/api/daily-fortune` `/api/name-preview`

**新增页面**：`/tools/dream-ai` `/tools/zodiac-match` `/tools/daily-fortune` `/tools/name-preview`

### 7月21日（回顾）

#### 🐍 蛇年 2027 预热（SEO 引流新频道）
- ✅ **13 个新页面上线**：蛇年总览 + 12 生肖运势（`/snake-2027`，4 语言）
- ✅ **SEO 优化**：每页独立 meta title/description，sitemap 已收录
- ✅ **追踪埋点**：AnalyticsTracker 接入所有蛇年页面
- ✅ **首页入口**：guides 区域新增蛇年链接（4 locales）
- ✅ 世界杯引流模式复用到蛇年：**热点事件 → 生肖运势 → SEO 引流 → 转化**

#### 📧 Resend 邮件系统完善
- ✅ 发件人地址正式化：`onboarding@resend.dev` → `noreply@culture-of-china.com`
- ✅ Contact 表单容错：缺少 `RESEND_API_KEY` 时优雅降级，不报错
- ✅ i18n 表单验证：浏览器默认英文提示 → 四语言本地化错误消息
- ✅ Resend 域名验证已在 Resend 控制台配置

#### 📊 竞品分析
- ✅ `COMPETITOR_ANALYSIS.md` 完成：5 家竞品深度分析（Astrology.com / Cafe Astrology / Astro-Charts / Feng Shui Web / Your Chinese Astrology）
- ✅ 核心发现：**$1 定价远低于市场 ($5-$35)，是巨大优势但被隐藏了**
- ✅ P0-P3 转化优化路线图已制定（Hero 重构 / 定价前置 / Paywall 免费预览等）

#### 🔧 组件修复
- ✅ GuideCTA 使用正确 props（service + href）
- ✅ AnalyticsTracker 移除多余 props
- ✅ snake-2027 页面清理未使用变量

### 7月21日 Git 提交
| Commit | 内容 |
|--------|------|
| `9059506` | docs: update CLAUDE.md + competitor analysis |
| `16cd493` | fix: use correct GuideCTA props (service + href) |
| `ebacc0d` | fix: remove AnalyticsTracker props |
| `fd6f442` | fix: remove unused variable in snake-2027 page |
| `015bbbd` | feat: add snake-2027 link to homepage guides section (4 locales) |
| `6d945ae` | feat: Year of the Snake 2027 pages — 12 zodiac + overview |
| `c670fda` | fix: change sender from onboarding@resend.dev to noreply@culture-of-china.com |
| `e8c1717` | fix: add eslint-disable for any type in contact fallback |
| `7435eaf` | fix: contact form gracefully handles missing email config |
| `86da2c8` | fix: i18n form validation — locale-aware messages |

### 7月20日（回顾）
- Render 部署修复（移除 prisma db push）
- 世界杯结束（西班牙夺冠，冠军回顾模式）
- PayPal 支付闭环上线（PDT + 自动生成 + IPN 三层）
- 信用卡直付开启（Account Optional）
- 安全修复（/api/result 10分钟窗口）
- Neon → Supabase 数据库迁移完成

### PayPal 商户配置
| 设置 | 状态 |
|------|------|
| 商户账号 | `22728717@qq.com` 企业已审批 |
| 自动返回 | ✅ → `/success` |
| PDT | ✅ Token: `jvQnzkc...` |
| Account Optional | ✅ 信用卡直付 |
| IPN URL | `https://www.culture-of-china.com/api/webhook/paypal` |
| Sandbox | `false` |

### Render 环境变量
`DATABASE_URL` `DIRECT_URL` `NEXT_PUBLIC_APP_URL` `ADMIN_TOKEN` `OPENROUTER_API_KEY` `PAYPAL_PDT_TOKEN` `PAYPAL_SANDBOX` `RESEND_API_KEY` `CONTACT__EMAIL` `CRON_SECRET` ✅ 全部就绪

### Git 配置
```
Remote: git@github.com:lionpon/chinese-culture-app.git (SSH, deploy key)
Key: ~/.ssh/id_ed25519_temp
Push: GIT_SSH_COMMAND="ssh -i ~/.ssh/id_ed25519_temp -o IdentitiesOnly=yes" git push
```

### 连接信息
```
Supabase Pooler: postgresql://postgres.vnktcrolpcyktduldpfm:***@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1
Supabase Direct: postgresql://postgres:***@db.vnktcrolpcyktduldpfm.supabase.co:5432/postgres
Render API: rnd_H4DDOqi0rEVQBJmdBmGUgRAAw7n3 | Service: srv-d88ks0jbc2fs73eb6shg
Proxy: 127.0.0.1:7897
```

## 引流路线图（待选）

世界杯 `I Ching x World Cup` 模式跑通：**全球热点事件 → 易经预测 → SEO 引流 → 转化**

待选事件（按时间线）：

| 事件 | 时间 | 全球搜索量 | 适合度 |
|------|------|-----------|--------|
| 🏈 Super Bowl LXI | 2027.2.14（SoFi, LA） | 🔥🔥🔥🔥🔥 | 美国+全球，胜负明确。**✅ 10/14 已上线 `/nfl`**（焦点战预测 + 倒计时；常规赛进行中，数据每周人工维护） |
| 🎬 奥斯卡 2027 | 2027.3 | 🔥🔥🔥🔥 | 预测获奖，卦对应提名 |
| 🗳️ 美国中期选举 | 2026.11 | 🔥🔥🔥🔥 | 国会归属预测 |
| 🏆 欧冠决赛 | 2027.5 | 🔥🔥🔥🔥🔥 | 同世界杯模板 |
| 🐍 蛇年运势 | ~2027.1 | 🔥🔥🔥 | 天然文化契合 |
| 🎵 Eurovision | 2027.5 | 🔥🔥🔥 | 欧洲市场 |

### 可做的优化
- 移动端 PayPal Deep Link（检测手机 → 直接唤起 PayPal App）
- 支付按钮旁加 Visa/Mastercard 图标（增强信任）
```
