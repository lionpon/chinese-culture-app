# スマートスピーカー スキル導入ガイド(日本語)

> 手入力するのは API トークンだけ、しかも一度きり。

1. **トークンを取得**:contact@culture-of-china.com に名前と用途を送信——これがアクティベーション証明書です。24時間以内に発行、トークンは一度だけ表示。トライアル = 1日10回・7日間。商用プラン $9.9 / 30日(2,000回/日)。
2. **開発者アカウント登録(無料)**:developer.amazon.com(Alexa)または console.actions.google.com(Google)。
3. **スキル作成**:Create Skill → 名前(推奨:*Chinese Fortune* または *Chinese Culture*)→ Custom タイプ → 言語を選択。
4. **スケルトンを貼り付け**(約40行)を無料のクラウド関数(例:Cloudflare Workers)へ。
5. **トークンを一度だけ**環境変数に貼り付け。完了。
6. **スキル説明**に「entertainment & cultural learning, AI assistant」と記載。
7. **審査に提出**(通常 1〜3 日)。
8. **話しかける**:「アレクサ、Chinese Fortune を開いて、今日の卦」。

> 機能はサーバー側で自動更新。スケルトンの更新は https://www.culture-of-china.com/api/speaker-version で確認。
> アクティベーション: スケルトンは自由にダウンロードできますが、署名済みトークンがないと起動できません。
> Support: contact@culture-of-china.com
