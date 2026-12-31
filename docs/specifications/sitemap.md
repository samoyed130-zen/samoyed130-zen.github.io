# サイトマップとナビゲーション

## ページ

| ID | URL | ページ | 関連要求 |
|---|---|---|---|
| SPEC-S-01 | `/` | Home | REQ-F-01 |
| SPEC-S-02 | `/works/` | 作品一覧 | REQ-F-02 |
| SPEC-S-03 | `/works/rebound/`、`/works/pulsar/`、`/works/hanabee/` | 作品詳細 | REQ-F-02, REQ-F-03 |
| SPEC-S-05 | `/about/` | About（Connectは `/about/#connect`） | REQ-F-07 |
| SPEC-S-06 | `/404.html` | 404 | REQ-F-12 |

## 規則

| ID | 仕様 | 関連要求 |
|---|---|---|
| SPEC-S-10 | `/portfolio/`、`/pulsar/`、`/Hanabee/` など、同じアカウントのリポジトリ名と重なるURLを最上位に作らない | REQ-N-13 |
| SPEC-S-11 | URLは英小文字とハイフンで作り、末尾に `/` を付ける。公開後は変えない | REQ-N-05 |
| SPEC-S-12 | 日本語版は最上位に置き、英語版を作る場合は `/en/` 以下に同じ構造で追加する | REQ-N-10 |

## ナビゲーション

| ID | 仕様 | 関連要求 |
|---|---|---|
| SPEC-S-20 | ヘッダーは、サイト名「samoyed130」（リンクなし）と、「Home」「Works」「About」の3つのリンク。スマートフォンでも折りたたまず、すべて表示する | REQ-N-02 |
| SPEC-S-21 | 現在のページを、色だけでなく下線と `aria-current` でも示す | REQ-N-03 |
| SPEC-S-22 | フッターにX、GitHub、Qiitaへのリンクを置く。アイコンだけにせず、名前を文字で示す | REQ-F-08 |
| SPEC-S-23 | ページ先頭に「本文へ移動」リンクを置く | REQ-N-03 |
| SPEC-S-24 | 作品詳細の末尾に、他の作品へのリンクを置く | REQ-F-02 |
