# 反克隆反抄袭台账 PIRACY LEDGER

> 原则:所有手段走合法渠道——DMCA 下架 + 搜索引擎移除 + 主机商投诉。对抄袭者的"最严重后果" = 页面被搜索引擎除名 + 站点被主机商关停(流量清零),这正是侵权者最痛的实际后果。绝不使用攻击性违法手段(DDoS/入侵等)。
> 证据规则:每次发现先存证(整页截图 + 抓取 HTML 存档 + WHOIS + 时间戳),再投诉。

## 一、监测(12/30 定案:降级手动方案,零成本)

1. **每周一自动**:cron(每天 08:30 北京跑,周一生效)自动生成最近 20 篇「关键句清单」发邮件到 22728717@qq.com——浏览器粘贴 Google 逐条查(引号完整粘贴),全句匹配且非本站 = 实锤
2. **随时手动**:`node scripts/plagiarism-watch.cjs` 本地随时跑同款清单
3. **升级条件**(用户拍板):发现实锤抄袭后,把抄袭域名喂给 Google CSE「指定 50 域名」功能(GSE_API_KEY+GSE_CX,100 次/天免费)盯死已知对手;或配 BING_API_KEY 恢复每日全网自动查
4. **告警特征**:全句复制(非改写)、批量搬运(≥5 页)、连页脚/结构一起抄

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
