# 反克隆反抄袭台账 PIRACY LEDGER

> 原则:所有手段走合法渠道——DMCA 下架 + 搜索引擎移除 + 主机商投诉。对抄袭者的"最严重后果" = 页面被搜索引擎除名 + 站点被主机商关停(流量清零),这正是侵权者最痛的实际后果。绝不使用攻击性违法手段(DDoS/入侵等)。
> 证据规则:每次发现先存证(整页截图 + 抓取 HTML 存档 + WHOIS + 时间戳),再投诉。

## 一、监测(12/30 起每日自动化)

1. **自动每日**:`/api/cron`(GitHub Actions 每天 08:30 北京触发)跑 `runPlagiarismWatch`——取最近 20 篇已发布文章,抽独特句做 Bing 精确匹配(引号全句),命中非本站域名 → 邮件告警到 22728717@qq.com(需 `BING_API_KEY`;无 key 静默跳过)
2. **手动复查**:`node scripts/plagiarism-watch.cjs`(无 key 时输出关键句清单,粘贴 Google 逐条查;Google 覆盖面更全)
3. **告警特征**:全句复制(非改写)、批量搬运(≥5 页)、连页脚/结构一起抄

## 二、处置流程(证据→三连击)

1. **存证**:整页截图 + `curl` 存 HTML + WHOIS(whois.com)+ 收录证据(Google site: 该域名)
2. **第一击 · 主机商**:Cloudflare 用 https://www.cloudflare.com/abuse/form ;其他查 IP → https://ipinfo.io → 找 hosting provider abuse 邮箱 → 发 DMCA
3. **第二击 · 搜索引擎**:Google https://www.google.com/webmasters/tools/dmca-dashboard 提交移除(需 Google 账号,可移除侵权 URL);Bing https://www.bing.com/webmasters/tools/dmca
4. **第三击 · 公开备案**:在 https://lumendatabase.org 登记(公开留痕,防其反咬)
5. **台账登记**:本条记录(侵权域名/页面/主机商/投诉日期/结果)

## 三、DMCA 模板(英文,发主机商/Cloudflare)

```
To: [Hosting Provider] Abuse Team / Cloudflare Abuse

Subject: DMCA Takedown Notice — culture-of-china.com

I am the authorized representative of the copyright owner of the website
https://www.culture-of-china.com ("Chinese Culture Studio").

The following pages on your hosted site [INFRINGING_URL] reproduce, verbatim
and without authorization, original content from our pages:

Infringing URL                          Original URL
[URL1]                                  [OUR_URL1]
[URL2]                                  [OUR_URL2]

I have a good faith belief that the use described above is not authorized by
the copyright owner, its agent, or the law. The information in this notice is
accurate, and under penalty of perjury, I am authorized to act on behalf of
the owner of an exclusive right that is allegedly infringed.

Please remove or disable access to the infringing material promptly.

Name: [NAME]
Company: Chinese Culture Studio
Email: contact@culture-of-china.com
Date: [DATE]
```

## 四、登记区(每次事件一行)

| 日期 | 侵权域名/页面 | 证据存档 | 投诉渠道 | 结果 |
|---|---|---|---|---|
| (暂无) | | | | |
