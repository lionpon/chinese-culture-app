// 音箱线五语言文案(12/27 用户定): 中/英/俄/日/乌; 中文面向海外华人。
// /speaker 系列页面统一走 ?lang= 参数(中文无 URL 语言路由,用参数;其余语言 URL 自带)。
export const SPEAKER_LANGS = ["zh", "en", "ru", "ja", "uk"] as const;
export type SpeakerLang = (typeof SPEAKER_LANGS)[number];

export function resolveSpeakerLang(langParam: string | undefined, locale: string): SpeakerLang {
  if (langParam && (SPEAKER_LANGS as readonly string[]).includes(langParam)) return langParam as SpeakerLang;
  if (locale && ["en", "ru", "ja", "uk"].includes(locale)) return locale as SpeakerLang;
  return "en";
}

export const LANG_NAMES: Record<SpeakerLang, string> = {
  zh: "中文",
  en: "English",
  ru: "Русский",
  ja: "日本語",
  uk: "Українська",
};

// ---------------- /speaker 主页 ----------------
export interface SpeakerPageCopy {
  h1: string;
  sub: string;
  howPlays: string;
  demo1u: string;
  demo1s: string;
  demo2u: string;
  demo2s: string;
  capsTitle: string;
  caps: string[];
  waysTitle: string;
  aTitle: string;
  aBody1: string;
  aLink: string;
  aBody2: string;
  bTitle: string;
  bBody: string;
  bNote: string;
  tokenTitle: string;
  tokenBody1: string;
  tokenBody2: string;
  upgradeLink: string;
  botHint: string;
  support: string;
}

export const speakerPage: Record<SpeakerLang, SpeakerPageCopy> = {
  zh: {
    h1: "🎙️ 开口问运程",
    sub: "Chinese Culture Studio 上线 Alexa 与 Google Assistant——日卦、吉日、生肖运势,用你的语言说出来。",
    howPlays: "怎么玩",
    demo1u: "你:「Alexa,打开 Chinese Culture,今天一卦」",
    demo1s: "音箱:「今日卦象:天风姤。彖曰:姤,遇也,柔遇刚也。象曰:天下有风,姤,后以施命诰四方…」",
    demo2u: "你:「2027-06-15 适合结婚吗?」",
    demo2s: "音箱:「这一天对结婚来说一般——6 月 7 日评分 92,才是真正的吉日…」",
    capsTitle: "9 项语音能力",
    caps: ["每日一卦", "易经占卜", "生肖运势", "生日查生肖", "择吉日", "新年祝福", "节日习俗", "站内导航", "起名入口"],
    waysTitle: "两种接入方式",
    aTitle: "A · 自建技能",
    aBody1: "注册免费的 Alexa 或 Google 开发者账号,到我们的 ",
    aLink: "音箱接入包——下载骨架代码与指南",
    aBody2: ",部署完成。免费试用:10 次/天 × 7 天;商用 $9.9 / 30 天(2,000 次/天)。",
    bTitle: "B · 官方技能",
    bBody: "我们将在商店发布官方技能——一键启用,零部署。",
    bNote: "(筹备中。)",
    tokenTitle: "申请证书(token)",
    tokenBody1: "自建路径请发邮件到 ",
    tokenBody2: "(写明名字和用途)——我们 24 小时内签发你的专属 token(哈希存储,明文只显示一次)。商用升级页:",
    upgradeLink: "/speaker/upgrade",
    botHint: "装不好?点击右下角的 AI 助手,手把手教你安装音箱技能。",
    support: "技术支持:",
  },
  en: {
    h1: "🎙️ Ask Your Fortune Out Loud",
    sub: "Chinese Culture Studio on Alexa & Google Assistant — the daily hexagram, lucky dates and zodiac fortunes, spoken in your language.",
    howPlays: "How it plays",
    demo1u: "You: “Alexa, open Chinese Culture — today's hexagram”",
    demo1s: "Speaker: “Today's hexagram: Wind over Heaven. Judgment: Success. Image: the noble person refines inner virtue…”",
    demo2u: "You: “Is 2027-06-15 good for a wedding?”",
    demo2s: "Speaker: “An ordinary day for weddings — June 7 scores 92, a true auspicious day…”",
    capsTitle: "9 voice capabilities",
    caps: ["Daily Hexagram", "I Ching Divination", "Zodiac Fortune", "Zodiac by Birthdate", "Auspicious Dates", "New Year Greetings", "Festival Customs", "Site Guide", "Name Entry"],
    waysTitle: "Two ways to enable",
    aTitle: "A · Bring your own skill",
    aBody1: "Register a free Alexa or Google developer account, get our ",
    aLink: "speaker kit — download the skeleton & guides",
    aBody2: ", deploy, done. Free trial: 10 calls/day × 7 days; commercial $9.9 / 30 days (2,000 calls/day).",
    bTitle: "B · Official skill",
    bBody: "We will publish an official skill in the store — enable it with one tap, zero setup.",
    bNote: "(In preparation.)",
    tokenTitle: "Get your token",
    tokenBody1: "For the self-hosted path, write to ",
    tokenBody2: " with your name and intended use — we will issue your dedicated token (stored hashed; shown to you once). Commercial upgrade:",
    upgradeLink: "/speaker/upgrade",
    botHint: "Stuck during setup? Ask the AI assistant in the bottom-right corner — it will walk you through the install.",
    support: "Support:",
  },
  ru: {
    h1: "🎙️ Спроси судьбу вслух",
    sub: "Chinese Culture Studio на Alexa и Google Assistant — гексаграмма дня, удачные даты и гороскопы по знаку, на вашем языке.",
    howPlays: "Как это работает",
    demo1u: "Вы: «Alexa, открой Chinese Culture — гексаграмма дня»",
    demo1s: "Колонка: «Гексаграмма дня: Ветер над Небом. Судьба: Успех. Образ: благородный человек совершенствует добродетель…»",
    demo2u: "Вы: «Подходит ли 2027-06-15 для свадьбы?»",
    demo2s: "Колонка: «Обычный день для свадьбы — 7 июня набирает 92 балла, вот по-настоящему удачный день…»",
    capsTitle: "9 голосовых возможностей",
    caps: ["Гексаграмма дня", "Гадание И-Цзин", "Гороскоп по знаку", "Знак по дате рождения", "Удачные даты", "Новогодние пожелания", "Праздничные обычаи", "Навигация по сайту", "Подбор имени"],
    waysTitle: "Два способа подключения",
    aTitle: "A · Свой навык",
    aBody1: "Зарегистрируйте бесплатный аккаунт разработчика Alexa или Google, возьмите наш ",
    aLink: "комплект — скачайте скелет и инструкции",
    aBody2: ", разверните — готово. Бесплатный пробный период: 10 вызовов/день × 7 дней; коммерческий план $9.9 / 30 дней (2 000/день).",
    bTitle: "B · Официальный навык",
    bBody: "Мы опубликуем официальный навык в магазине — включение в один тап, без настройки.",
    bNote: "(В подготовке.)",
    tokenTitle: "Получить токен",
    tokenBody1: "Для своего навыка напишите на ",
    tokenBody2: "(имя и цель) — выдадим ваш токен в течение 24 часов (хранится хэшем, показывается один раз). Коммерческий апгрейд:",
    upgradeLink: "/speaker/upgrade",
    botHint: "Застряли при установке? Спросите ИИ-ассистента в правом нижнем углу — он проведёт по шагам.",
    support: "Поддержка:",
  },
  ja: {
    h1: "🎙️ 声で運勢を聞く",
    sub: "Chinese Culture Studio が Alexa / Google Assistant に登場——日々の卦、吉日、干支運勢を、あなたの言語で。",
    howPlays: "使い方",
    demo1u: "あなた:「アレクサ、Chinese Culture を開いて、今日の卦」",
    demo1s: "スピーカー:「今日の卦:天風姤。彖伝:姤は遇なり、柔の剛に遇うなり。象伝:天下に風有るは姤…」",
    demo2u: "あなた:「2027-06-15 は結婚に良い日?」",
    demo2s: "スピーカー:「結婚には普通の日——6月7日が92点、本当の吉日です…」",
    capsTitle: "9つの音声機能",
    caps: ["今日の卦", "易経占い", "干支運勢", "生年月日で干支", "吉日", "新年の挨拶", "祝祭の習わし", "サイト案内", "名前の入口"],
    waysTitle: "2つの導入方法",
    aTitle: "A · 自作スキル",
    aBody1: "Alexa / Google の無料開発者アカウントを登録し、",
    aLink: "スピーカーキット(スケルトンとガイド)",
    aBody2: "をダウンロードしてデプロイするだけ。無料トライアル:10回/日×7日間。商用プラン $9.9 / 30日(2,000回/日)。",
    bTitle: "B · 公式スキル",
    bBody: "公式スキルをストアで公開予定——ワンタップで有効化、設定不要。",
    bNote: "(準備中。)",
    tokenTitle: "トークン取得",
    tokenBody1: "自作スキルは ",
    tokenBody2: " に名前と用途を書いて送信——24時間以内に専用トークンを発行(ハッシュ保存、一度だけ表示)。商用アップグレード:",
    upgradeLink: "/speaker/upgrade",
    botHint: "設定で迷ったら、右下の AI アシスタントが手取り足取り案内します。",
    support: "サポート:",
  },
  uk: {
    h1: "🎙️ Запитай долю вголос",
    sub: "Chinese Culture Studio на Alexa та Google Assistant — гексаграма дня, вдалі дати та гороскопи за знаком, вашою мовою.",
    howPlays: "Як це працює",
    demo1u: "Ви: «Alexa, відкрий Chinese Culture — гексаграма дня»",
    demo1s: "Колонка: «Гексаграма дня: Вітер над Небом. Судження: Успіх. Образ: шляхетна людина вдосконалює чесноти…»",
    demo2u: "Ви: «Чи підходить 2027-06-15 для весілля?»",
    demo2s: "Колонка: «Звичайний день для весілля — 7 червня має 92 бали, ось справді вдалий день…»",
    capsTitle: "9 голосових можливостей",
    caps: ["Гексаграма дня", "Ворожіння І-Цзін", "Гороскоп за знаком", "Знак за датою народження", "Вдалі дати", "Новорічні побажання", "Святкові звичаї", "Навігація сайтом", "Добір імені"],
    waysTitle: "Два способи підключення",
    aTitle: "A · Власний навик",
    aBody1: "Зареєструйте безкоштовний акаунт розробника Alexa або Google, візьміть наш ",
    aLink: "комплект — завантажте скелет та інструкції",
    aBody2: ", розгорніть — готово. Безкоштовний пробний період: 10 викликів/день × 7 днів; комерційний план $9.9 / 30 днів (2 000/день).",
    bTitle: "B · Офіційний навик",
    bBody: "Ми опублікуємо офіційний навик у магазині — увімкнення в один дотик, без налаштування.",
    bNote: "(У підготовці.)",
    tokenTitle: "Отримати токен",
    tokenBody1: "Для власного навику напишіть на ",
    tokenBody2: "(ім'я та мета) — видамо ваш токен протягом 24 годин (зберігається хешем, показується один раз). Комерційний апгрейд:",
    upgradeLink: "/speaker/upgrade",
    botHint: "Застрягли під час встановлення? Запитайте AI-асистента в правому нижньому кутку — він проведе покроково.",
    support: "Підтримка:",
  },
};

// ---------------- /speaker/kit 接入包页 ----------------
export interface KitPageCopy {
  h1: string;
  downloadBtn: string;
  intro: string;
  banner: string;
  s1Title: string;
  s1a: string;
  s1b: string;
  s1c: string;
  s1d: string;
  s2Title: string;
  s25Title: string;
  s25p: string;
  namingRules: string;
  s3Title: string;
  s4Title: string;
  steps: string[];
  compliance: string;
  botHint: string;
  support: string;
  back: string;
}

export const kitPage: Record<SpeakerLang, KitPageCopy> = {
  zh: {
    h1: "📦 音箱接入包",
    downloadBtn: "⬇️ 下载骨架代码 skill-webhook.js",
    intro: "在自己开发者账号上跑通技能所需的一切。完整指南也在公开仓库的 docs/speaker-kit。",
    banner: "🤝 傻瓜式安装:全程照提示点,唯一需要你输入的 = 粘贴一次你的 API token",
    s1Title: "1 · API 端点",
    s1a: "能力清单:",
    s1b: "执行:",
    s1c: "请求头带",
    s1d: ",请求体",
    s2Title: "2 · Webhook 骨架(Node.js)",
    s25Title: "2.5 · 推荐技能名",
    s25p: "短且利于语音识别:",
    namingRules: "命名规则:不能是通用词、不能含商标,需通过平台认证,不得与已有技能冲突。",
    s3Title: "🌍 安装指南(多语言,8 步)",
    s4Title: "3 · 部署步骤",
    steps: [
      "在 developer.amazon.com(Alexa)或 console.actions.google.com(Google)注册",
      "创建自定义技能,后端指向上面的 webhook",
      "发邮件到 contact@culture-of-china.com 拿 token(免费试用 10 次/天 × 7 天;商用 $9.9 / 30 天,2,000 次/天)",
      "技能描述写明:entertainment & cultural learning, AI assistant——试用期技能名加 (Beta)",
      "OTA:能力逻辑在服务端——多数升级无需改客户端;启动日志里查 GET /api/speaker-version",
      "提交认证,然后对着音箱开口 🎙️",
    ],
    compliance: "技能侧合规(平台政策)由技能所有者负责;API 侧由我们负责。全部采用公开开源技术,无专有或专利组件。完整安全设计见公开仓库 SPEAKER_SECURITY.md。",
    botHint: "装不好?点击右下角的 AI 助手,手把手教你安装音箱技能。",
    support: "技术支持:",
    back: "← 返回音箱主页",
  },
  en: {
    h1: "📦 Speaker Kit",
    downloadBtn: "⬇️ Download the skeleton skill-webhook.js",
    intro: "Everything you need to run the skill on your own developer account. Full guide also at docs/speaker-kit in the public repo.",
    banner: "🤝 Failsafe setup: just follow the prompts — the only thing you type is your API token, pasted once.",
    s1Title: "1 · API endpoints",
    s1a: "Capabilities:",
    s1b: "Execute:",
    s1c: "with header",
    s1d: ", body",
    s2Title: "2 · Webhook skeleton (Node.js)",
    s25Title: "2.5 · Recommended skill names",
    s25p: "Short and easy for voice recognition:",
    namingRules: "Naming rules: no generic words, no trademarks, must pass platform certification, must not conflict with existing skills.",
    s3Title: "🌍 Install guides (multi-language, 8 simple steps)",
    s4Title: "3 · Deploy steps",
    steps: [
      "Register at developer.amazon.com (Alexa) or console.actions.google.com (Google)",
      "Create a custom skill, point its backend to the webhook above",
      "Get your token from contact@culture-of-china.com (free trial 10 calls/day × 7 days; commercial $9.9 / 30 days, 2,000/day)",
      "Note in the skill description: entertainment & cultural learning, AI assistant — add (Beta) to the skill name during your free trial",
      "OTA: capability logic runs server-side — most upgrades need no client change; check GET /api/speaker-version in your skill startup logs",
      "Submit for certification, then ask your speaker 🎙️",
    ],
    compliance: "Skill-side compliance (platform policies) is the skill owner's responsibility; the API side is ours. All technology used is public open-source — no proprietary or patented components. Full security design: SPEAKER_SECURITY.md in the public repo.",
    botHint: "Stuck during setup? Ask the AI assistant in the bottom-right corner — it will walk you through the install.",
    support: "Support:",
    back: "← Back to speaker page",
  },
  ru: {
    h1: "📦 Комплект для колонки",
    downloadBtn: "⬇️ Скачать скелет skill-webhook.js",
    intro: "Всё необходимое для запуска навыка на вашем аккаунте разработчика. Полное руководство — в docs/speaker-kit публичного репозитория.",
    banner: "🤝 Простая установка: следуйте подсказкам — единственное, что нужно ввести вручную, это ваш API-токен (один раз).",
    s1Title: "1 · API-эндпоинты",
    s1a: "Возможности:",
    s1b: "Выполнение:",
    s1c: "с заголовком",
    s1d: ", тело",
    s2Title: "2 · Скелет вебхука (Node.js)",
    s25Title: "2.5 · Рекомендуемые имена навыка",
    s25p: "Короткие и удобные для распознавания голосом:",
    namingRules: "Правила: без общих слов и товарных знаков, обязательная сертификация платформы, без конфликтов с существующими навыками.",
    s3Title: "🌍 Инструкции по установке (8 простых шагов)",
    s4Title: "3 · Шаги развёртывания",
    steps: [
      "Зарегистрируйтесь на developer.amazon.com (Alexa) или console.actions.google.com (Google)",
      "Создайте навык Custom и укажите вебхук выше как бэкенд",
      "Получите токен: напишите на contact@culture-of-china.com (пробный период 10 вызовов/день × 7 дней; коммерческий $9.9 / 30 дней, 2 000/день)",
      "В описании навыка укажите: entertainment & cultural learning, AI assistant; в пробном периоде добавьте (Beta) к имени навыка",
      "OTA: логика на сервере — большинство обновлений не требует изменений клиента; проверяйте GET /api/speaker-version в логах запуска",
      "Отправьте на сертификацию и спросите свою колонку 🎙️",
    ],
    compliance: "Соответствие навыка политикам платформы — ответственность владельца навыка; API-сторона — наша. Используются только открытые технологии, без проприетарных или запатентованных компонентов. Полный дизайн безопасности: SPEAKER_SECURITY.md в публичном репозитории.",
    botHint: "Застряли при установке? Спросите ИИ-ассистента в правом нижнем углу — он проведёт по шагам.",
    support: "Поддержка:",
    back: "← Назад на страницу колонки",
  },
  ja: {
    h1: "📦 スピーカーキット",
    downloadBtn: "⬇️ スケルトンをダウンロード skill-webhook.js",
    intro: "自作開発者アカウントでスキルを動かすために必要なすべて。完全ガイドは公開リポジトリの docs/speaker-kit にも。",
    banner: "🤝 かんたん導入:画面の案内に従うだけ——手入力は API トークンを一度貼り付けるのみ。",
    s1Title: "1 · API エンドポイント",
    s1a: "機能一覧:",
    s1b: "実行:",
    s1c: "ヘッダー付き",
    s1d: ",ボディ",
    s2Title: "2 · Webhook スケルトン(Node.js)",
    s25Title: "2.5 · おすすめのスキル名",
    s25p: "音声認識しやすい短い名前:",
    namingRules: "命名規則:一般名詞・商標は不可、プラットフォーム審査必須、既存スキルと重複しないこと。",
    s3Title: "🌍 導入ガイド(8ステップ)",
    s4Title: "3 · デプロイ手順",
    steps: [
      "developer.amazon.com(Alexa)または console.actions.google.com(Google)で登録",
      "カスタムスキルを作成し、バックエンドを上記 webhook に設定",
      "contact@culture-of-china.com にメールしてトークン取得(無料トライアル 10回/日×7日間;商用 $9.9 / 30日、2,000回/日)",
      "スキル説明に entertainment & cultural learning, AI assistant と記載——トライアル中はスキル名に (Beta) を追加",
      "OTA:機能ロジックはサーバー側——多くの更新はクライアント変更不要;起動ログで GET /api/speaker-version を確認",
      "審査に提出し、スピーカーに話しかける 🎙️",
    ],
    compliance: "スキル側のコンプライアンス(プラットフォームポリシー)はスキル所有者の責任、API 側は当方。使用技術はすべて公開オープンソース——専有・特許コンポーネントなし。セキュリティ設計の詳細は公開リポジトリの SPEAKER_SECURITY.md。",
    botHint: "設定で迷ったら、右下の AI アシスタントが手取り足取り案内します。",
    support: "サポート:",
    back: "← スピーカーページに戻る",
  },
  uk: {
    h1: "📦 Комплект для колонки",
    downloadBtn: "⬇️ Завантажити скелет skill-webhook.js",
    intro: "Усе необхідне для запуску навику на власному акаунті розробника. Повний посібник — у docs/speaker-kit публічного репозиторію.",
    banner: "🤝 Просте встановлення: дотримуйтесь підказок — єдине, що треба ввести вручну, це ваш API-токен (один раз).",
    s1Title: "1 · API-ендпоінти",
    s1a: "Можливості:",
    s1b: "Виконання:",
    s1c: "із заголовком",
    s1d: ", тіло",
    s2Title: "2 · Скелет вебхука (Node.js)",
    s25Title: "2.5 · Рекомендовані назви навику",
    s25p: "Короткі та зручні для розпізнавання голосом:",
    namingRules: "Правила: без загальних слів і торгових марок, обов'язкова сертифікація платформи, без конфліктів із наявними навиками.",
    s3Title: "🌍 Посібники зі встановлення (8 простих кроків)",
    s4Title: "3 · Кроки розгортання",
    steps: [
      "Зареєструйтеся на developer.amazon.com (Alexa) або console.actions.google.com (Google)",
      "Створіть кастомний навик, вкажіть вебхук вище як бекенд",
      "Отримайте токен: напишіть на contact@culture-of-china.com (пробний період 10 викликів/день × 7 днів; комерційний $9.9 / 30 днів, 2 000/день)",
      "В описі навику зазначте: entertainment & cultural learning, AI assistant; у пробному періоді додайте (Beta) до назви",
      "OTA: логіка на сервері — більшість оновлень не потребує змін клієнта; перевіряйте GET /api/speaker-version у логах запуску",
      "Надішліть на сертифікацію і запитайте свою колонку 🎙️",
    ],
    compliance: "Відповідність навику політикам платформи — відповідальність власника навику; API-сторона — наша. Використовуються лише відкриті технології, без пропрієтарних чи запатентованих компонентів. Повний дизайн безпеки: SPEAKER_SECURITY.md у публічному репозиторії.",
    botHint: "Застрягли під час встановлення? Запитайте AI-асистента в правому нижньому кутку — він проведе покроково.",
    support: "Підтримка:",
    back: "← Назад на сторінку колонки",
  },
};

// ---------------- /speaker/upgrade 升级页 ----------------
export interface UpgradePageCopy {
  title: string;
  subtitle: string;
  tokenLabel: string;
  tokenPlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  payBtn: string;
  loading: string;
  footerNote: string;
  errNoToken: string;
  errNetwork: string;
  errGeneric: string;
  back: string;
}

export const upgradePage: Record<SpeakerLang, UpgradePageCopy> = {
  zh: {
    title: "🔓 商用月卡",
    subtitle: "$9.9 / 30 天 · 每天 2,000 次 · 一次性支付,无订阅 · 免费试用 10 次/天 × 7 天",
    tokenLabel: "你的 API token",
    tokenPlaceholder: "在此粘贴 token",
    emailLabel: "邮箱(用于收据)",
    emailPlaceholder: "you@example.com",
    payBtn: "PayPal 支付 $9.9",
    loading: "准备中…",
    footerNote: "PayPal 支付 · 支付后自动生效 · 有效期 30 天",
    errNoToken: "请先粘贴你的 API token。",
    errNetwork: "网络错误,请重试。",
    errGeneric: "出了点问题",
    back: "← 返回音箱主页",
  },
  en: {
    title: "🔓 Commercial Plan",
    subtitle: "$9.9 / 30 days · 2,000 calls per day · one-time payment, no subscription · free trial is 10 calls/day × 7 days",
    tokenLabel: "Your API token",
    tokenPlaceholder: "paste token here",
    emailLabel: "Email (for receipt)",
    emailPlaceholder: "you@example.com",
    payBtn: "Pay $9.9 with PayPal",
    loading: "Preparing…",
    footerNote: "Paid via PayPal · plan activates automatically after payment · valid 30 days",
    errNoToken: "Please paste your API token first.",
    errNetwork: "Network error — try again.",
    errGeneric: "Something went wrong",
    back: "← Back to speaker page",
  },
  ru: {
    title: "🔓 Коммерческий план",
    subtitle: "$9.9 / 30 дней · 2 000 вызовов в день · разовый платёж, без подписки · пробный период 10 вызовов/день × 7 дней",
    tokenLabel: "Ваш API-токен",
    tokenPlaceholder: "вставьте токен сюда",
    emailLabel: "Email (для чека)",
    emailPlaceholder: "you@example.com",
    payBtn: "Оплатить $9.9 через PayPal",
    loading: "Подготовка…",
    footerNote: "Оплата через PayPal · план активируется автоматически · действует 30 дней",
    errNoToken: "Сначала вставьте ваш API-токен.",
    errNetwork: "Ошибка сети — попробуйте ещё раз.",
    errGeneric: "Что-то пошло не так",
    back: "← Назад на страницу колонки",
  },
  ja: {
    title: "🔓 商用プラン",
    subtitle: "$9.9 / 30日 · 1日2,000回 · 一回払い・サブスクなし · 無料トライアル 10回/日×7日間",
    tokenLabel: "あなたの API トークン",
    tokenPlaceholder: "トークンを貼り付け",
    emailLabel: "メール(領収書用)",
    emailPlaceholder: "you@example.com",
    payBtn: "PayPal で $9.9 を支払う",
    loading: "準備中…",
    footerNote: "PayPal 決済 · 支払い後に自動有効化 · 30日間有効",
    errNoToken: "先に API トークンを貼り付けてください。",
    errNetwork: "ネットワークエラー——もう一度お試しください。",
    errGeneric: "エラーが発生しました",
    back: "← スピーカーページに戻る",
  },
  uk: {
    title: "🔓 Комерційний план",
    subtitle: "$9.9 / 30 днів · 2 000 викликів на день · разовий платіж, без підписки · пробний період 10 викликів/день × 7 днів",
    tokenLabel: "Ваш API-токен",
    tokenPlaceholder: "вставте токен сюди",
    emailLabel: "Email (для чека)",
    emailPlaceholder: "you@example.com",
    payBtn: "Сплатити $9.9 через PayPal",
    loading: "Підготовка…",
    footerNote: "Оплата через PayPal · план активується автоматично · діє 30 днів",
    errNoToken: "Спочатку вставте ваш API-токен.",
    errNetwork: "Помилка мережі — спробуйте ще раз.",
    errGeneric: "Щось пішло не так",
    back: "← Назад на сторінку колонки",
  },
};
