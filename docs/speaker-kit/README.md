# 音箱接入包 Speaker Kit(用户自部署)

> 架构定案(12/26):音箱用**你自己的 API 账号**(Alexa/Google 开发者账号自行注册),技能代码自行部署;
> 本包只含接入所需的最小件——技能骨架 + 9 个网站能力 + token 使用说明。
> **不含中台任何管理功能**(admin/订阅数据/内容管线/订单 = 站方超管专属)。

## 一、接口

- 能力清单:`GET https://www.culture-of-china.com/api/manifest`
- 执行能力:`POST https://www.culture-of-china.com/api/command?token=<你的CHANNEL_TOKEN>`
  - body:`{ "capability": "<能力id>", "args": { ... }, "lang": "zh|ru|ja|en" }`
  - 返回:`{ "reply": "<纯文本,无Markdown,可直接朗读>", "capability": "<id>" }`

## 二、9 个能力

| id | 说明 | args | 示例触发语 |
|---|---|---|---|
| daily_hexagram | 每日一卦 | — | 今天一卦 |
| divination | 易经占卜 | question | 帮我算一卦 |
| zodiac_fortune | 生肖运势 | animal(rat..pig) | horse 2027 运势 |
| zodiac_from_birthdate | 生日查生肖 | date(YYYY-MM-DD) | 1990-05-20 属什么 |
| auspicious_date | 吉日查询 | date, event(wedding/moving/business…) | 2027-06-15 适合结婚吗 |
| greeting | 春节祝福 | relationship(friend/family/colleague/partner) | 给朋友的新年祝福 |
| festival_info | 节日习俗 | — | 春节习俗 |
| site_help | 站内导航 | — | 起名在哪 |
| naming_hook | 起名入口 | — | 给我起个中文名 |

## 三、部署步骤

1. 注册 Alexa 开发者(developer.amazon.com)或 Google Actions(console.actions.google.com),自建技能
2. 技能后端 = 一个简单 webhook(任意云函数/服务器),收到意图后调用上面 `/api/command`,把 `reply` 转成 SSML 朗读
3. `lang` 建议传用户设备语言(zh/ru/ja/en);未知语言默认 en
4. 上线前在技能描述中注明娱乐与文化学习用途、AI 身份

## 四、骨架示例(webhook 伪代码)

```js
// Node.js 示例,部署到你自己的云函数
export async function onIntent(intent, slots, deviceLang) {
  const map = {
    DailyHexagram: { capability: "daily_hexagram" },
    Divination:    { capability: "divination", args: { question: slots.question } },
    ZodiacFortune: { capability: "zodiac_fortune", args: { animal: slots.animal } },
    LuckyDate:     { capability: "auspicious_date", args: { date: slots.date, event: slots.event } },
  };
  const cfg = map[intent];
  if (!cfg) return "I can cast hexagrams, check dates and zodiac fortunes.";
  const r = await fetch(`https://www.culture-of-china.com/api/command?token=${process.env.CHANNEL_TOKEN}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...cfg, lang: deviceLang || "en" }),
  });
  const j = await r.json();
  return j.reply; // 纯文本 → 转 SSML 朗读
}
```

## 五、托管接入(用户不想自建后端时)

如果不想自建 webhook,可直接使用站方托管 API(路径 A):

1. 联系站方申请租户账号与专属 token(免费试用 10 次/天 × 7 天;商用 $9.9 / 30 天(日限 2,000))
2. 你的技能后端只需一行转发:

```js
fetch("https://www.culture-of-china.com/api/command", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer " + YOUR_TOKEN },
  body: JSON.stringify({ capability: "daily_hexagram", lang: "en" }),
});
```

3. 超限返回 429 daily_limit;token 只签发一次,遗失需找站方重新签发
4. 技能端合规(平台政策、AI 披露)由技能所有者负责;API 端由站方负责
