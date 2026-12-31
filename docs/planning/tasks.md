# 実装タスク

**完了したタスク:** TASK-01、TASK-02、TASK-03、TASK-04、TASK-05、TASK-06、TASK-07（G1承認済み）、TASK-08、TASK-09、TASK-10、TASK-11、TASK-12、TASK-13（G2承認済み）、TASK-14（協力者による確認は公開後に行う）、TASK-15（G3承認済み）、TASK-16、TASK-17（協力者による確認は運営者が行う）

共通の完了条件: 対応する仕様を満たす、型検査とビルドが通る、Claudeのレビューで重大な指摘が残っていない。担当と進め方は [ai-workflow.md](../operations/ai-workflow.md) を参照。

## M1 見える

| ID | 内容 | 担当 | 依存 | 仕様 | 完了条件 |
|---|---|---|---|---|---|
| TASK-01 | Gitの設定と文書の初回コミット | Claude | - | SPEC-O-07, SPEC-X-02 | コミットの作者がnoreplyアドレスである |
| TASK-02 | Astroの土台、ディレクトリ、npmスクリプト | Codex | 01 | SPEC-T-01, SPEC-T-06, SPEC-T-10, SPEC-S-11 | `npm run dev` と `npm run build` が動く |
| TASK-03 | スキーマ、作品取得処理、仮の文章と画像 | Codex | 02 | SPEC-C-01, SPEC-C-03, SPEC-C-10, SPEC-T-02, SPEC-T-07, SPEC-O-01, SPEC-O-05, SPEC-O-10 | 3作品、Profileが読み込まれる。必須項目を消すとビルドが失敗する |
| TASK-04 | 色、文字、余白、BaseLayout、ヘッダー、フッター | Codex | 02 | SPEC-D-01, SPEC-D-02, SPEC-D-03, SPEC-D-04, SPEC-D-11, SPEC-S-20, SPEC-S-21, SPEC-S-22, SPEC-S-23, SPEC-T-03 | ライトとダークの両方で表示できる |
| TASK-05 | 作品詳細 | Codex | 03, 04 | SPEC-S-03, SPEC-S-24, SPEC-P-03, SPEC-P-11, SPEC-P-12, SPEC-P-13, SPEC-P-15, SPEC-D-10 | 3作品が仕様の順に表示される |
| TASK-06 | HomeとWorks | Codex | 05 | SPEC-S-01, SPEC-S-02, SPEC-P-01, SPEC-P-02 | 作品がデータから表示される |
| TASK-07 | About、404 | Codex | 04 | SPEC-S-05, SPEC-S-06, SPEC-P-05, SPEC-P-06 | 全ページをヘッダーからたどれる |

→ **G1: 運営者がプレビューを確認**

## M2 整える

| ID | 内容 | 担当 | 依存 | 仕様 | 完了条件 |
|---|---|---|---|---|---|
| TASK-08 | 共通OGP画像とアイコンの制作 | Gemini / Antigravity | G1 | SPEC-D-01, SPEC-P-16, SPEC-O-05 | 1200×630pxと512×512pxの画像がある。アイコンは16pxでも見分けられる |
| TASK-09 | 画像の最適化、OGP、サイトマップ、メタ情報 | Codex | 06, 07, 08 | SPEC-T-05, SPEC-P-16, SPEC-S-12 | 全ページに固有の情報がある |
| TASK-10 | CSPと、JavaScriptなしの確認 | Codex | 09 | SPEC-X-05, SPEC-P-14 | ビルド後のページでCSP違反が0件 |
| TASK-11 | データ、出力、リンクの自動検査 | Codex | 09 | SPEC-T-08, SPEC-X-03, SPEC-X-06, SPEC-S-10, SPEC-O-02 | 対応するTESTが通り、わざと壊すと失敗する |
| TASK-12 | 画面、アクセシビリティ、性能の自動検査 | Antigravity | 09 | SPEC-T-08 | 対応するTESTが通り、わざと壊すと失敗する |
| TASK-13 | GitHub Actions、Dependabot | Codex | 11, 12 | SPEC-B-01, SPEC-B-02, SPEC-B-03, SPEC-X-04 | 検査が失敗すると公開ジョブが動かない構成である |

## M3 公開

| ID | 内容 | 担当 | 依存 | 仕様 | 完了条件 |
|---|---|---|---|---|---|
| TASK-14 | 文章の確定、人による確認 | 運営者、Claude | G1, 12 | SPEC-T-07, SPEC-O-03, SPEC-O-04, SPEC-O-06, SPEC-O-10 | `[要確認]` が0件で、手動のTESTがすべて合格 |
| TASK-15 | 公開前の全ファイルと全履歴の確認 | Claude | 13, 14 | SPEC-O-02, SPEC-O-03, SPEC-X-01, SPEC-X-02, SPEC-X-03 | 非公開情報が0件 |
| TASK-16 | GitHubリポジトリの作成、設定、公開（**G3の承認後**） | 運営者、Claude | 15 | SPEC-B-02, SPEC-X-01, SPEC-X-07 | URLでサイトが表示される |
| TASK-17 | 公開後の確認、復元手順の確認 | Claude | 16 | SPEC-B-01, SPEC-B-04, SPEC-B-05, SPEC-O-11 | 公開後のTESTがすべて合格 |

## 並行できるもの

TASK-03と04、TASK-11と12は並行できる。ただし同じファイルの編集が重ならないよう、慣れるまでは順番に進める。
