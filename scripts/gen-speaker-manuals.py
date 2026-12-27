# -*- coding: utf-8 -*-
"""
五语言音箱安装使用说明书生成器(桌面交付物)
用法:
  python scripts/gen-speaker-manuals.py [输出目录]              # 默认桌面:只生成五语言合订本
  python scripts/gen-speaker-manuals.py --singles [输出目录]    # 追加生成 5 个单语版(按需)
生成(国际惯例:一份说明书含 5 种语言版本,默认唯一交付物 = 合订本):
  音箱安装使用说明书_五语言.docx/.txt   (五语言合订本: 中/英/俄/日/乌)
  [--singles] 音箱安装使用说明书.docx/.txt + Speaker_Skill_Manual_{en,ru,ja,uk}.docx/.txt
内容与 docs/speaker-kit/INSTALL-*.md 同源;任何功能/政策变更后按说明书同步惯例重跑本脚本。
"""
import sys
from pathlib import Path

from docx import Document
from docx.enum.text import WD_BREAK
from docx.shared import Mm

# ---------------- 内容模型 ----------------
L = {
    "zh": {
        "marker": "【中文】",
        "title": "智能音箱技能 · 安装使用说明书(最新版 2026-12-27)",
        "support": "技术支持:contact@culture-of-china.com",
        "intro": "Chinese Culture Studio 的智能音箱技能(Alexa / Google Assistant)。对着音箱开口,就能使用网站的 9 项功能。支持中/英/俄/日/乌五种语言(中文面向海外华人),跟随设备语言自动切换。",
        "h": ["这是什么", "支持的能力与触发语", "激活证书(最重要的一步)", "免费与付费", "安装步骤(全程只需粘贴一次 token)", "升级与维护(OTA)", "安全与合规", "多语言"],
        "h_single": ["一、这是什么", "二、支持的能力与触发语", "三、激活证书(最重要的一步)", "四、免费与付费", "五、安装步骤(全程只需粘贴一次 token)", "六、升级与维护(OTA)", "七、安全与合规", "八、多语言说明书"],
        "cap_cols": ["能力", "触发语"],
        "cap_rows": [
            ["每日一卦", "「今天一卦」/ today's hexagram"],
            ["易经占卜", "「帮我算一卦」/ cast a hexagram"],
            ["生肖运势", "「horse 2027 运势」/ my zodiac fortune"],
            ["生日查生肖", "「1990-05-20 属什么」/ what sign is 1990-05-20"],
            ["吉日查询", "「2027-06-15 适合结婚吗」/ is 2027-06-15 good for a wedding"],
            ["春节祝福", "「给朋友的新年祝福」/ a new year blessing"],
            ["节日习俗", "「春节习俗」/ lantern festival customs"],
            ["站内导航", "「起名在哪」/ where do I get a name"],
            ["起名入口", "「给我起个中文名」/ give me a chinese name"],
        ],
        "cert": [
            "发邮件到 contact@culture-of-china.com,写明名字和用途",
            "站方在 24 小时内签发证书(一串 token),邮件回执,只显示一次",
            "token = 激活证书:骨架代码公开可下载,但没有证书无法激活使用",
        ],
        "price_cols": ["档位", "额度", "期限"],
        "price_rows": [
            ["免费试用(Beta)", "10 次/天", "7 天(自签发起,先到先停)"],
            ["商用", "2,000 次/天", "$9.9 / 30 天,一次性支付,无自动续费"],
        ],
        "price_notes": [
            "试用期技能名/描述标注 (Beta)",
            "超限/到期时,语音回复会带升级链接;升级页支持五种语言(语音链接自动带语言):https://www.culture-of-china.com/speaker/upgrade",
            "支付走 PayPal,安全合规",
        ],
        "install": [
            "发邮件拿证书(token)→ 24 小时内回执",
            "注册免费开发者账号:developer.amazon.com(Alexa)或 console.actions.google.com(Google)",
            "创建技能:名字推荐 Chinese Fortune / Chinese Culture(不能是通用词,需过平台认证)",
            "下载骨架代码:https://www.culture-of-china.com/speaker/kit 点「下载骨架代码」按钮",
            "骨架部署到任意免费云函数(如 Cloudflare Workers),粘贴 token 一次,完成",
            "技能描述写明:entertainment & cultural learning, AI assistant",
            "提交认证(通常 1-3 天)",
            "开口玩:「Alexa,打开 Chinese Fortune,今天一卦」",
        ],
        "ota": [
            "能力逻辑全部在服务端,升级自动完成,客户端零改动",
            "骨架版本清单:https://www.culture-of-china.com/api/speaker-version",
            "证书可吊销/补发(邮件联系);token 遗失需重新签发",
        ],
        "security": [
            "证书哈希存储,明文仅一次;多设备/多技能可申请多枚 token",
            "反克隆六层防护:证书/试用闸/配额闸/频率冷却/内容版权 DMCA/设备绑定(规划)",
            "全部使用公开开源技术,无专利组件",
            "娱乐与文化学习用途;不提供医疗/金融/法律建议;18 岁以上",
            "本项目不服务中国大陆境内用户;仅接入海外音箱生态(Alexa / Google)",
        ],
        "other_single": ["中文:本文档", "English / Русский / 日本語 / Українська:https://www.culture-of-china.com/speaker/kit(接入包页直链)"],
        "other_combined": ["本说明书包含五种语言,按 中文 / English / Русский / 日本語 / Українська 顺序排列。"],
    },
    "en": {
        "marker": "【English】",
        "title": "Smart Speaker Skill — Installation & Usage Manual (Latest 2026-12-27)",
        "support": "Support: contact@culture-of-china.com",
        "intro": "The Chinese Culture Studio voice skill for Alexa / Google Assistant. Ask out loud and use 9 site features. Supports Chinese, English, Russian, Japanese and Ukrainian (Chinese serves overseas Chinese users) — follows the device language automatically.",
        "h": ["What this is", "Capabilities & phrases", "Activation certificate", "Free & paid", "Install steps (the only thing you type: your token, once)", "OTA & maintenance", "Security & compliance", "Other languages"],
        "cap_cols": ["Capability", "Phrase"],
        "cap_rows": [
            ["Daily hexagram", "“today's hexagram”"],
            ["I Ching divination", "“cast a hexagram”"],
            ["Zodiac fortune", "“my zodiac fortune”"],
            ["Zodiac by birthdate", "“what sign is 1990-05-20”"],
            ["Auspicious dates", "“is 2027-06-15 good for a wedding”"],
            ["New Year greeting", "“a new year blessing”"],
            ["Festival customs", "“lantern festival customs”"],
            ["Site guide", "“where do I get a name”"],
            ["Name entry", "“give me a chinese name”"],
        ],
        "cert": [
            "Email contact@culture-of-china.com with your name and intended use.",
            "We issue the certificate (a token) within 24 hours — shown once in the reply email.",
            "The token is the activation certificate: the skeleton is freely downloadable, but it cannot run without one.",
        ],
        "price_cols": ["Tier", "Quota", "Period"],
        "price_rows": [
            ["Free trial (Beta)", "10 calls/day", "7 days (from issuance, whichever ends first)"],
            ["Commercial", "2,000 calls/day", "$9.9 / 30 days — one-time, no subscription"],
        ],
        "price_notes": [
            "Free-trial skills are marked (Beta) in the skill name/description.",
            "When the quota is exhausted or the trial expires, the voice reply includes an upgrade link — the upgrade page speaks five languages and follows your voice language: https://www.culture-of-china.com/speaker/upgrade",
            "Payment via PayPal — secure and compliant.",
        ],
        "install": [
            "Email for your certificate (token) — issued within 24 hours.",
            "Register a free developer account: developer.amazon.com (Alexa) or console.actions.google.com (Google).",
            "Create a skill — recommended names: Chinese Fortune / Chinese Culture.",
            "Download the skeleton at https://www.culture-of-china.com/speaker/kit (Download button).",
            "Deploy the skeleton to any free cloud function (e.g. Cloudflare Workers); paste the token once. Done.",
            "Skill description: entertainment & cultural learning, AI assistant.",
            "Submit for certification (usually 1-3 days).",
            "Talk: “Alexa, open Chinese Fortune — today's hexagram”.",
        ],
        "ota": [
            "All capability logic runs server-side — upgrades apply automatically, zero client changes.",
            "Skeleton version list: https://www.culture-of-china.com/api/speaker-version",
            "Certificates can be revoked or reissued (email us); a lost token requires a new one.",
        ],
        "security": [
            "Tokens are stored hashed, shown once; multiple tokens per user for multiple devices/skills.",
            "Six-layer anti-clone: certificate / trial gate / quota gate / rate cooling / DMCA / device binding (planned).",
            "All technology is public open-source, no patented components.",
            "Entertainment & cultural learning only; no medical/financial/legal advice; ages 18+.",
            "This project does not serve users in mainland China; only overseas voice platforms (Alexa / Google).",
        ],
        "other_single": ["Chinese / Russian / Japanese / Ukrainian manuals: https://www.culture-of-china.com/speaker/kit"],
        "other_combined": ["This combined manual includes five languages: 中文 / English / Русский / 日本語 / Українська. Online: https://www.culture-of-china.com/speaker/kit"],
    },
    "ru": {
        "marker": "【Русский】",
        "title": "Навык для умной колонки — руководство по установке и использованию (2026-12-27)",
        "support": "Поддержка: contact@culture-of-china.com",
        "intro": "Голосовой навык Chinese Culture Studio для Alexa / Google Assistant. Спрашивайте вслух — доступны 9 функций сайта. Языки: китайский, английский, русский, японский, украинский (китайский — для зарубежных китайцев).",
        "h": ["Что это", "Возможности и фразы", "Сертификат активации", "Бесплатно и платно", "Установка (вручную вводится только токен, один раз)", "Обновления (OTA)", "Безопасность", "Другие языки"],
        "cap_cols": ["Capability", "Phrase"],
        "cap_rows": [
            ["Гексаграмма дня", "today’s hexagram"],
            ["Гадание И-Цзин", "cast a hexagram"],
            ["Гороскоп по знаку", "my zodiac fortune"],
            ["Знак по дате рождения", "what sign is 1990-05-20"],
            ["Благоприятные даты", "is 2027-06-15 good for a wedding"],
            ["Новогоднее пожелание", "a new year blessing"],
            ["Праздничные обычаи", "lantern festival customs"],
            ["Навигация", "where do I get a name"],
            ["Подбор имени", "give me a chinese name"],
        ],
        "cert": [
            "Напишите на contact@culture-of-china.com, указав имя и цель.",
            "Сертификат (токен) выдаётся в течение 24 часов, показывается один раз.",
            "Токен = сертификат активации: скелет скачивается свободно, но без него не работает.",
        ],
        "price_cols": ["Tier", "Quota", "Period"],
        "price_rows": [
            ["Бесплатный пробный (Beta)", "10 вызовов/день", "7 дней с момента выдачи"],
            ["Коммерческий", "2 000 вызовов/день", "$9.9 / 30 дней, без подписки"],
        ],
        "price_notes": [
            "В пробном периоде имя и описание навыка помечаются (Beta).",
            "При исчерпании лимита или окончании пробного периода голосовой ответ содержит ссылку на апгрейд — страница на пяти языках, язык подставляется автоматически: https://www.culture-of-china.com/speaker/upgrade",
            "Оплата через PayPal — безопасно и законно.",
        ],
        "install": [
            "Напишите за сертификатом — выдача в течение 24 часов.",
            "Зарегистрируйте аккаунт разработчика: developer.amazon.com или console.actions.google.com.",
            "Создайте навык: Chinese Fortune или Chinese Culture.",
            "Скачайте скелет: https://www.culture-of-china.com/speaker/kit",
            "Разверните в бесплатной облачной функции (Cloudflare Workers), вставьте токен один раз.",
            "Описание навыка: entertainment & cultural learning, AI assistant.",
            "Отправьте на сертификацию (1–3 дня).",
            "Говорите: «Алекса, открой Chinese Fortune — гексаграмма дня».",
        ],
        "ota": [
            "Логика на сервере — обновления автоматические.",
            "Версии скелета: https://www.culture-of-china.com/api/speaker-version",
            "Сертификат можно отозвать или перевыпустить.",
        ],
        "security": [
            "Токены хранятся хэшем, показываются один раз.",
            "Шесть уровней антиклона: сертификат / лимиты / квоты / охлаждение / DMCA / привязка устройства.",
            "Только открытые технологии, без патентов.",
            "Развлечение и культурное просвещение; 18+.",
            "Не обслуживаем материковый Китай; только Alexa / Google.",
        ],
        "other_single": ["Руководства на других языках: https://www.culture-of-china.com/speaker/kit"],
        "other_combined": ["Это объединённое руководство содержит пять языков: 中文 / English / Русский / 日本語 / Українська. Онлайн: https://www.culture-of-china.com/speaker/kit"],
    },
    "ja": {
        "marker": "【日本語】",
        "title": "スマートスピーカー スキル導入・利用マニュアル(最新版 2026-12-27)",
        "support": "サポート:contact@culture-of-china.com",
        "intro": "Alexa / Google Assistant 向け Chinese Culture Studio 音声スキル。声でサイトの9機能が使えます。中国語・英語・ロシア語・日本語・ウクライナ語に対応(中国語は海外の華人向け)。",
        "h": ["これは何?", "機能とフレーズ", "アクティベーション証明書", "無料と有料", "導入ステップ(手入力はトークン一度だけ)", "アップデート(OTA)", "セキュリティ", "他言語マニュアル"],
        "cap_cols": ["Capability", "Phrase"],
        "cap_rows": [
            ["今日の卦", "today’s hexagram"],
            ["易経占い", "cast a hexagram"],
            ["干支運勢", "my zodiac fortune"],
            ["生年月日で干支", "what sign is 1990-05-20"],
            ["吉日", "is 2027-06-15 good for a wedding"],
            ["新年の挨拶", "a new year blessing"],
            ["祝祭の習わし", "lantern festival customs"],
            ["サイト案内", "where do I get a name"],
            ["名前の入口", "give me a chinese name"],
        ],
        "cert": [
            "contact@culture-of-china.com に名前と用途を送信。",
            "証明書(トークン)は24時間以内に発行、一度だけ表示。",
            "トークン = アクティベーション証明書:スケルトンは自由にDL可、これがないと起動不可。",
        ],
        "price_cols": ["Tier", "Quota", "Period"],
        "price_rows": [
            ["無料トライアル(Beta)", "10回/日", "7日間(発行日から)"],
            ["商用", "2,000回/日", "$9.9 / 30日、自動更新なし"],
        ],
        "price_notes": [
            "トライアル期間中、スキル名/説明に (Beta) と表記されます。",
            "上限超過・トライアル終了時、音声応答にアップグレードリンクが付きます(アップグレードページは5言語対応、音声リンクが言語を自動で引き継ぎます): https://www.culture-of-china.com/speaker/upgrade",
            "支払いは PayPal — 安全・コンプライアンス準拠。",
        ],
        "install": [
            "証明書をメール申請(24時間以内に発行)。",
            "開発者アカウント登録: developer.amazon.com または console.actions.google.com。",
            "スキル作成: Chinese Fortune または Chinese Culture。",
            "スケルトンをDL: https://www.culture-of-china.com/speaker/kit",
            "無料クラウド関数(Cloudflare Workers等)にデプロイし、トークンを一度貼り付け。",
            "スキル説明: entertainment & cultural learning, AI assistant。",
            "審査提出(1〜3日)。",
            "話しかける:「アレクサ、Chinese Fortune を開いて、今日の卦」。",
        ],
        "ota": [
            "機能ロジックは全てサーバー側、更新は自動。",
            "スケルトン版: https://www.culture-of-china.com/api/speaker-version",
            "証明書は失効・再発行可能。",
        ],
        "security": [
            "トークンはハッシュ保存、一度だけ表示。",
            "六層アンチクローン: 証明書/リミット/クォータ/冷却/DMCA/端末紐付け。",
            "オープンソース技術のみ、特許なし。",
            "娯楽・文化学習のみ、18歳以上。",
            "中国本土向けサービスではありません。Alexa / Google のみ。",
        ],
        "other_single": ["他言語マニュアル: https://www.culture-of-china.com/speaker/kit"],
        "other_combined": ["この合本マニュアルには5言語を収録: 中文 / English / Русский / 日本語 / Українська。オンライン: https://www.culture-of-china.com/speaker/kit"],
    },
    "uk": {
        "marker": "【Українська】",
        "title": "Навичка для розумної колонки — посібник (2026-12-27)",
        "support": "Підтримка: contact@culture-of-china.com",
        "intro": "Голосова навичка Chinese Culture Studio для Alexa / Google Assistant. 9 функцій сайту голосом. Мови: китайська, англійська, російська, японська, українська (китайська — для закордонних китайців).",
        "h": ["Що це", "Можливості та фрази", "Сертифікат активації", "Безкоштовно та платно", "Встановлення (вручну лише токен, один раз)", "Оновлення (OTA)", "Безпека", "Інші мови"],
        "cap_cols": ["Capability", "Phrase"],
        "cap_rows": [
            ["Гексаграма дня", "today’s hexagram"],
            ["Ворожіння І-Цзін", "cast a hexagram"],
            ["Гороскоп за знаком", "my zodiac fortune"],
            ["Знак за датою", "what sign is 1990-05-20"],
            ["Сприятливі дати", "is 2027-06-15 good for a wedding"],
            ["Новорічне побажання", "a new year blessing"],
            ["Святкові звичаї", "lantern festival customs"],
            ["Навігація", "where do I get a name"],
            ["Добір імені", "give me a chinese name"],
        ],
        "cert": [
            "Напишіть на contact@culture-of-china.com, вказавши ім'я та мету.",
            "Сертифікат (токен) видається протягом 24 годин, показується один раз.",
            "Токен = сертифікат активації: скелет можна завантажити вільно, але без нього не працює.",
        ],
        "price_cols": ["Tier", "Quota", "Period"],
        "price_rows": [
            ["Безкоштовний пробний (Beta)", "10 викликів/день", "7 днів з моменту видачі"],
            ["Комерційний", "2 000 викликів/день", "$9.9 / 30 днів, без підписки"],
        ],
        "price_notes": [
            "Під час пробного періоду назва й опис навички позначаються (Beta).",
            "При вичерпанні ліміту або завершенні пробного періоду голосова відповідь містить посилання на апгрейд — сторінка п'ятьма мовами, мова підставляється автоматично: https://www.culture-of-china.com/speaker/upgrade",
            "Оплата через PayPal — безпечно та відповідно до правил.",
        ],
        "install": [
            "Напишіть за сертифікатом (видача протягом 24 годин).",
            "Зареєструйте акаунт розробника: developer.amazon.com або console.actions.google.com.",
            "Створіть навичку: Chinese Fortune або Chinese Culture.",
            "Завантажте скелет: https://www.culture-of-china.com/speaker/kit",
            "Розгорніть у безкоштовній хмарній функції (Cloudflare Workers), вставте токен один раз.",
            "Опис: entertainment & cultural learning, AI assistant.",
            "Надішліть на сертифікацію (1–3 дні).",
            "Говоріть: «Alexa, відкрий Chinese Fortune — гексаграма дня».",
        ],
        "ota": [
            "Логіка на сервері — оновлення автоматичні.",
            "Версії скелета: https://www.culture-of-china.com/api/speaker-version",
            "Сертифікат можна відкликати або перевидати.",
        ],
        "security": [
            "Токени зберігаються хешем, показуються один раз.",
            "Шість рівнів антиклону: сертифікат/ліміти/квоти/охолодження/DMCA/прив'язка.",
            "Лише відкриті технології, без патентів.",
            "Розвага та культурне навчання; 18+.",
            "Не обслуговуємо материковий Китай; лише Alexa / Google.",
        ],
        "other_single": ["Посібники іншими мовами: https://www.culture-of-china.com/speaker/kit"],
        "other_combined": ["Цей об'єднаний посібник містить п'ять мов: 中文 / English / Русский / 日本語 / Українська. Онлайн: https://www.culture-of-china.com/speaker/kit"],
    },
}

ORDER = ["zh", "en", "ru", "ja", "uk"]

SINGLE_FILES = {
    "zh": ("音箱安装使用说明书.docx", "音箱安装使用说明书.txt"),
    "en": ("Speaker_Skill_Manual_en.docx", "Speaker_Skill_Manual_en.txt"),
    "ru": ("Speaker_Skill_Manual_ru.docx", "Speaker_Skill_Manual_ru.txt"),
    "ja": ("Speaker_Skill_Manual_ja.docx", "Speaker_Skill_Manual_ja.txt"),
    "uk": ("Speaker_Skill_Manual_uk.docx", "Speaker_Skill_Manual_uk.txt"),
}
COMBINED_FILES = ("音箱安装使用说明书_五语言.docx", "音箱安装使用说明书_五语言.txt")


def _table(doc, cols, rows):
    t = doc.add_table(rows=1, cols=len(cols))
    t.style = "Table Grid"
    for i, c in enumerate(cols):
        t.rows[0].cells[i].text = c
    for r in rows:
        cells = t.add_row().cells
        for i, v in enumerate(r):
            cells[i].text = v
    return t


def render_language_docx(doc, lang, single=False):
    headings = lang.get("h_single", lang["h"]) if single else lang["h"]
    if not single:
        doc.add_heading(lang["marker"], level=1)
    doc.add_heading(lang["title"], level=1)
    doc.add_paragraph(lang["support"])
    doc.add_paragraph()
    doc.add_heading(headings[0], level=2)
    doc.add_paragraph(lang["intro"])
    doc.add_heading(headings[1], level=2)
    _table(doc, lang["cap_cols"], lang["cap_rows"])
    doc.add_heading(headings[2], level=2)
    for i, item in enumerate(lang["cert"], 1):
        doc.add_paragraph(f"{i}. {item}", style="List Bullet")
    doc.add_heading(headings[3], level=2)
    _table(doc, lang["price_cols"], lang["price_rows"])
    for note in lang["price_notes"]:
        doc.add_paragraph(note, style="List Bullet")
    doc.add_heading(headings[4], level=2)
    for i, step in enumerate(lang["install"], 1):
        doc.add_paragraph(f"{i}. {step}", style="List Bullet")
    doc.add_heading(headings[5], level=2)
    for item in lang["ota"]:
        doc.add_paragraph(item, style="List Bullet")
    doc.add_heading(headings[6], level=2)
    for item in lang["security"]:
        doc.add_paragraph(item, style="List Bullet")
    doc.add_heading(headings[7], level=2)
    other = lang["other_single"] if single else lang["other_combined"]
    for item in other:
        doc.add_paragraph(item, style="List Bullet")


def _page_break(doc):
    p = doc.add_paragraph()
    p.add_run().add_break(WD_BREAK.PAGE)


def build_docx(out_dir, gen_singles):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    first = True
    for key in ORDER:
        if not first:
            _page_break(doc)
        first = False
        render_language_docx(doc, L[key], single=False)
    doc.save(str(out_dir / COMBINED_FILES[0]))
    if not gen_singles:
        return
    for key in ORDER:
        d = Document()
        s = d.sections[0]
        s.page_width, s.page_height = Mm(210), Mm(297)
        render_language_docx(d, L[key], single=True)
        d.save(str(out_dir / SINGLE_FILES[key][0]))


def _md_table(cols, rows):
    lines = ["| " + " | ".join(cols) + " |", "|" + "---|" * len(cols)]
    for r in rows:
        lines.append("| " + " | ".join(r) + " |")
    return lines


def render_language_txt(lang, single=False):
    headings = lang.get("h_single", lang["h"]) if single else lang["h"]
    lines = [f"# {lang['title']}", "", f"> {lang['support']}", "", f"## {headings[0]}", "", lang["intro"], ""]
    lines += [f"## {headings[1]}", ""] + _md_table(lang["cap_cols"], lang["cap_rows"]) + [""]
    lines += [f"## {headings[2]}", ""]
    lines += [f"{i}. {x}" for i, x in enumerate(lang["cert"], 1)] + [""]
    lines += [f"## {headings[3]}", ""] + _md_table(lang["price_cols"], lang["price_rows"]) + [""]
    lines += ["- " + x for x in lang["price_notes"]] + [""]
    lines += [f"## {headings[4]}", ""]
    lines += [f"{i}. {x}" for i, x in enumerate(lang["install"], 1)] + [""]
    lines += [f"## {headings[5]}", ""] + ["- " + x for x in lang["ota"]] + [""]
    lines += [f"## {headings[6]}", ""] + ["- " + x for x in lang["security"]] + [""]
    lines += [f"## {headings[7]}", ""]
    other = lang["other_single"] if single else lang["other_combined"]
    lines += ["- " + x for x in other] + [""]
    lines += ["---", "", lang["support"]]
    return lines


def build_txt(out_dir, gen_singles):
    parts = [
        "# 智能音箱技能 · 安装使用说明书(五语言合订本 · 2026-12-27)",
        "",
        "> 技术支持:contact@culture-of-china.com · https://www.culture-of-china.com/speaker/kit",
        "",
    ]
    for key in ORDER:
        lang = L[key]
        parts += [f"==================== {lang['marker']} ====================", ""]
        body = render_language_txt(lang, single=False)
        parts += body[:-3]
        parts += ["", ""]
    (out_dir / COMBINED_FILES[1]).write_text("\n".join(parts), encoding="utf-8")
    if not gen_singles:
        return
    for key in ORDER:
        text = "\n".join(render_language_txt(L[key], single=True)) + "\n"
        (out_dir / SINGLE_FILES[key][1]).write_text(text, encoding="utf-8")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    gen_singles = "--singles" in sys.argv[1:]
    out_dir = Path(args[0]) if args else Path.home() / "Desktop"
    out_dir.mkdir(parents=True, exist_ok=True)
    build_docx(out_dir, gen_singles)
    build_txt(out_dir, gen_singles)
    made = [COMBINED_FILES[0], COMBINED_FILES[1]]
    if gen_singles:
        for key in ORDER:
            made += list(SINGLE_FILES[key])
    for f in made:
        print("OK", out_dir / f)


if __name__ == "__main__":
    main()
