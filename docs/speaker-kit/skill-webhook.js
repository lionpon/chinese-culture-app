// Chinese Culture Studio — Speaker Skill Webhook Skeleton (v1.0.0, open source)
// 部署到任意免费云函数(Cloudflare Workers 等);唯一需要填的 = 你的 API token(第 9 行)
// 能力逻辑全部在服务端,升级无需改此文件;骨架更新见 GET /api/speaker-version
export default {
  async fetch(request, env) {
    const CHANNEL_TOKEN = env.CHANNEL_TOKEN || "PASTE_YOUR_TOKEN_HERE";

    // 1. 解析平台意图(示例: Alexa/Google 意图名映射到能力)
    const intentMap = {
      DailyHexagram: { capability: "daily_hexagram" },
      Divination: { capability: "divination", args: ["question"] },
      ZodiacFortune: { capability: "zodiac_fortune", args: ["animal"] },
      LuckyDate: { capability: "auspicious_date", args: ["date", "event"] },
      Greeting: { capability: "greeting", args: ["relationship"] },
      SiteHelp: { capability: "site_help" },
    };

    const body = await request.json().catch(() => ({}));
    const intent = body.intent || "SiteHelp";
    const cfg = intentMap[intent] || intentMap.SiteHelp;
    const args = {};
    for (const a of cfg.args || []) args[a] = body[a];

    // 2. 调站方功能执行层(证书 = Bearer token)
    const r = await fetch("https://www.culture-of-china.com/api/command", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + CHANNEL_TOKEN },
      body: JSON.stringify({ ...cfg, args, lang: body.lang || "en" }),
    });

    const j = await r.json();
    // 3. 纯文本 → SSML 朗读(平台侧再转换)
    return new Response(JSON.stringify({ reply: j.reply || j.error || "Sorry, try again." }), {
      headers: { "Content-Type": "application/json" },
    });
  },
};
