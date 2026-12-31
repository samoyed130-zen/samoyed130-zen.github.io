# ビルドと公開

## 流れ（SPEC-B-01）

関連要求: REQ-N-08, REQ-N-11

1. ブランチで編集し、`npm run dev` で確認する
2. Pull Requestを作ると、すべての検査が動く
3. mainに反映すると、同じ検査の後に公開される。失敗した場合は公開されず、公開中のサイトはそのまま残る
4. 公開後に、主要ページと既存サイトの応答を確認する

公開には `actions/deploy-pages` を使う。検査したビルド結果をそのまま公開し、作り直さない。

## 設定（SPEC-B-02）

関連要求: REQ-N-06, REQ-N-08

| 項目 | 値 |
|---|---|
| リポジトリ | `samoyed130-zen/samoyed130-zen.github.io`（公開） |
| Pagesの公開元 | GitHub Actions |
| `site` | `https://samoyed130-zen.github.io` |
| `base` | 設定しない |
| HTTPS | Enforce HTTPSを有効にする |
| mainの保護 | 検査の合格を必須にし、強制プッシュを禁止する |
| ワークフローの権限 | 既定は `contents: read`。公開ジョブだけに `pages: write` と `id-token: write` を与える |

## 定期実行（SPEC-B-03）

関連要求: REQ-N-09, REQ-N-11

- 外部リンクは週1回検査し、切れていればIssueで知らせる。Xは自動アクセスを拒否するため、検査から外して目で確かめる。
- 依存の更新はDependabotが月1回、まとめて1件のPull Requestにする。TypeScriptのメジャー更新は、`@astrojs/check` が対応するまで止める。
- 公開リポジトリの定期実行は、60日間活動がないとGitHubに止められることがある。不定期更新と相性が悪いため、公開のたびにも外部リンクを検査し、止まっていれば再開する。

## 復元（SPEC-B-04）

関連要求: REQ-N-12

- **公開内容を戻す:** 問題のある変更を `git revert` し、mainに反映する。
- **環境を作り直す:** クローン後、`npm ci` と `npm run build` を実行する。
- 記事、画像、設定はすべてGitで管理し、GitHubと手元のPCの両方に残す。

## 独自ドメインへの移行（SPEC-B-05）

関連要求: REQ-N-10, REQ-N-13

URLの起点は `site` の1か所だけに書く。ユーザーサイトに独自ドメインを設定すると、`/portfolio/` などのURLも転送される可能性がある。移行する場合は、既存サイトへの影響を先に確認する。
