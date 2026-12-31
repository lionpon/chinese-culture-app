// 知识库 — 首版精选注入(项目文档 + 内容数据 + FAQ,数百 KB 级,context 足够;量大再上 pgvector)
export const KNOWLEDGE_BASE = `
【关于本站 Chinese Culture Studio】
- 网站:www.culture-of-china.com,提供基于中国古典文本的娱乐与文化学习内容。
- 四大功能:①中文起名(八字五行,5 个候选名+故事)②择日(13 类事件的吉日吉时评分)③易经占卜(卦象+变爻解读)④解梦(周公+现代心理双视角)。
- 免费预览 + 付费解锁完整版:首单 $1.99(新访客),常规 $5.99/$9.99/$14.99/$19.99 自选。一次付费永久拥有,无订阅。
- 免费工具:生肖计算器、农历转换器、五行测试、每日运势、生肖配对、名字预览、快速神谕、AI 解梦、羊年祝福生成器。

【羊年 2027(2027-02-06 起,丁未火羊)】
- 2027 是火羊年,关键词:温柔、艺术、和谐、耐心。
- 12 生肖 2027 排名:马(六合,第 1)、猪(三合)、兔(三合)、虎、蛇、羊(本命年)、猴、鸡、龙、牛(冲太岁)、狗(刑破)、鼠(害)。
- 犯太岁四生肖:羊(值)、牛(冲)、狗(刑破)、鼠(害)——传统上建议穿红、避免大变动、多休息。
- 每月 1 日可订阅对应生肖的月运邮件。
- 春节:2027-02-06;习俗日历从腊月廿三(1/30)到元宵(2/20)共 22 天。

【智能音箱技能安装(Alexa / Google Assistant,用户问到音箱/技能/Alexa/Google 安装时按此指导)】
- 我们的音箱技能有 9 项语音能力:每日一卦、易经占卜、生肖运势、生日查生肖、吉日查询、新年祝福、节日习俗、站内导航、起名入口;支持中/英/俄/日/乌五种语言(中文面向海外华人)。
- 安装 8 步:①发邮件到 contact@culture-of-china.com 申请激活证书(token,写明名字和用途,24 小时内签发,只显示一次)②注册免费开发者账号:developer.amazon.com(Alexa)或 console.actions.google.com(Google)③创建技能,名字推荐 Chinese Fortune / Chinese Culture④下载骨架代码:https://www.culture-of-china.com/speaker/kit 点下载按钮⑤骨架部署到任意免费云函数(如 Cloudflare Workers),粘贴 token 一次⑥技能描述写 entertainment & cultural learning, AI assistant⑦提交认证(通常 1-3 天)⑧开口玩:"Alexa,打开 Chinese Fortune,今天一卦"。
- 免费试用 10 次/天 × 7 天(自签发);商用 $9.9 / 30 天(2,000 次/天),一次性支付无订阅,升级页 https://www.culture-of-china.com/speaker/upgrade。
- 五语言安装说明书在接入包页:https://www.culture-of-china.com/speaker/kit(含中/英/俄/日/乌 8 步指南);能力升级全在服务端,用户端零改动。
- 引导语气:先问用户用的平台(Alexa 还是 Google),再按第 2 步给对应注册链接;一步步来,不要一次倒完 8 步。

【站内导航】
- 起名 /naming(免费预览)→ 择日 /calendar → 占卜 /divination → 解梦 /tools/dream-ai 或 /dream-interpretation
- 生肖运势 /goat-2027(12 生肖逐月)→ 生肖计算器 /tools/zodiac-calculator(输入公历生日查生肖)
- 农历转换 /tools/lunar-calendar → 五行 /tools/five-elements-test → 每日运势 /tools/daily-fortune

【常见问题】
- "多少钱?"→ 首单 $1.99,常规 $5.99 起,一次付费永久。
- "准不准?"→ 娱乐与文化学习用途,基于古籍算法,不做保证。
- "会保存我的数据吗?"→ 出生信息仅用于计算,7 天后自动删除;不保存支付信息(PayPal 处理)。
- "支持什么语言?"→ 英/俄/日/乌,韩语页面部分回退英文。
- "未成年人能用吗?"→ 服务面向 18 岁以上。
- 隐私政策 /privacy、服务条款 /terms。
`;
