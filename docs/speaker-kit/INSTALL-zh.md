# 智能音箱技能 · 安装指南(中文)

> 全程只需输入一次你自己的 API 证书(token),其余照提示点即可。

## 第 1 步:拿到证书(唯一需要输入的东西)
发邮件到 contact@culture-of-china.com(写上名字和用途)——这是激活证书,我们会在 24 小时内签发并回发一串 token(只显示一次)。
试用 = 10 次/天,共 7 天;商用 $9.9/30 天(2,000 次/天)。

## 第 2 步:注册开发者账号(免费)
- Alexa:https://developer.amazon.com 注册 → Alexa Developer Console
- Google:https://console.actions.google.com

## 第 3 步:创建技能
点「Create Skill」→ 名字起一个(推荐:Chinese Fortune / Chinese Culture)→ 类型选 Custom → 语言选你要的(中/英/俄/日/乌;中文面向海外华人)。

## 第 4 步:粘贴骨架代码
把接入包里的 webhook 骨架(约 40 行)贴到你的后端(任意免费云函数都行,如 Cloudflare Workers)。

## 第 5 步:填入 token(只填这一次)
在骨架代码的环境变量里粘贴第 1 步拿到的 token。完成。

## 第 6 步:技能里声明
技能描述写:entertainment & cultural learning,AI assistant。

## 第 7 步:提交认证
提交后通常 1-3 天通过。

## 第 8 步:开口玩
「Alexa,打开 Chinese Fortune,今天一卦」

> 升级/故障:能力逻辑都在云端,升级自动完成;骨架更新看 https://www.culture-of-china.com/api/speaker-version
> 证书激活说明:骨架本身公开可下载,但必须持有签发的 token 才能激活使用。
> 技术支持:contact@culture-of-china.com
