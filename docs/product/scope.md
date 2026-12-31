# スコープ

## 確定事項

| ID | 内容 |
|---|---|
| D-1 | 授業で作った既存サイト（`/portfolio/`）は変更せず維持する |
| D-2 | 新サイトは本リポジトリで管理し、`https://samoyed130-zen.github.io/` での公開を予定する |
| D-3 | GitHubアカウント `samoyed130-zen` を継続して使う |
| D-4 | 掲載するのは、運営者が発信したいと指定したものだけとする |
| D-5 | 主な連絡先は X（`@samoyed130_zen`）とする |
| D-6 | 表示名は `samoyed130` とする |
| D-7 | 自己紹介は活動内容だけにする。所属や実名などの個人情報は載せない |
| D-8 | プロフィール画像は、既存のハスキー犬の画像をもとにしたイラストで、サイトのアイコンと同じものを使う。Geminiで生成したことを明記する |

## 掲載作品

| ID | 作品 | 紹介の軸 | 賞（補足として掲載） | 遊ぶ場所と関連記事 |
|---|---|---|---|---|
| W-1 | RE:BOUND（リバウンド） | 敵の弾幕を引きつけ、反射して撃ち返す全6ステージのシューティング。HSP3製、Windows向け | HSPプログラムコンテスト2026 審査員奨励賞・うすあじ賞（[結果](https://hsp.tv/contest2026/cntst_fresult.html#2847)） | [作品ページ](https://dev.onionsoft.net/seed/info.ax?id=2847) |
| W-2 | PULSAR | 眺めるデモが、触れるとゲームになる。3D描画は外部ライブラリなしの自作 | ZEN Study プログラミングコンテスト2026 夏 審査員特別賞・津野賞（[結果](https://progedu.github.io/webappcontest/2026/summer/result.html)） | [遊ぶ](https://samoyed130-zen.github.io/pulsar/) / [コード](https://github.com/samoyed130-zen/pulsar) / [3DCGプログラミング基礎編](https://qiita.com/samoyed130-zen/items/deb3e44297acb3b8b909) |
| W-3 | Hanabee | 花火の誘爆をつなげる連鎖アクション。オンラインランキング付き | ZEN Study 動くWebページコンテスト2025 夏 最優秀賞（ZEN大学部門）（[結果](https://progedu.github.io/webappcontest/2025/summer/result/index.html)） | [遊ぶ](https://samoyed130-zen.github.io/Hanabee/) / [コード](https://github.com/samoyed130-zen/Hanabee) / 制作記 [1](https://qiita.com/samoyed130-zen/items/22f544279e0eba5c4e3c)・[2](https://qiita.com/samoyed130-zen/items/1bae0a940cee099e0180)・[3](https://qiita.com/samoyed130-zen/items/8c402239a07514570f6b) |

RE:BOUNDのソースコードは公開しない。立ち絵に画像生成AI、敵や弾などにHSP公式素材を使ったことを、作品ページと同様に明記する。

## MVPに含める

- Home、Works一覧、作品詳細（3件）、About（Connectを含む）、404
- スマートフォンとPCへの対応、ライト表示とダーク表示
- OGP、サイトマップ、自動デプロイ、自動検査

## MVPに含めない（将来候補）

| 項目 | 追加を検討する条件 |
|---|---|
| Lab、Learningの独立ページ | 載せたい素材がそれぞれ3件以上になったとき |
| 英語版 | 海外からの反応が続いたとき |
| 独自ドメイン | 運営者が必要と判断したとき |
| CG、音楽の作品 | 発信したい作品ができたとき |

## 作らない

問い合わせフォーム、コメント欄、会員機能、CMS、アクセス解析、GitHubからの作品の自動取得

## 仮定と未決事項

| ID | 内容 | 仮の扱い | 期限 |
|---|---|---|---|
| Q-1〜Q-4 | 表示名、大学名、画像の出所 | 解決済み（D-6〜D-8） | - |
| Q-5 | 技術選定 | 解決済み（ADR-0001、ADR-0002） | - |
