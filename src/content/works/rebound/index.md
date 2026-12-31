---
title: RE:BOUND
tagline: 敵の弾幕を引きつけ、反射して撃ち返すシューティング
category: game
theme:
  ground: "#081C24"
  accent: "#5CECD6"
order: 1
published: true
releasedAt: 2026-10-31
tech:
  - HSP3
platform: Windows PC向け・ダウンロード版
play:
  label: コンテストの作品ページからダウンロードする
  url: https://dev.onionsoft.net/seed/info.ax?id=2847
cover:
  src: ./boss.png
  alt: ステージ3のボス戦。緑に光るボスが赤い弾を四方に放ち、画面下の自機が迎え撃っている
gallery:
  - src: ./rush.png
    alt: ステージ4でラッシュを発動した場面。画面下に「RUSH - SLOW」と表示されている
    caption: ラッシュ中は、敵と弾だけがゆっくりになる
awards:
  - contest: HSPプログラムコンテスト2026
    name: 審査員奨励賞・うすあじ賞
    description: プログラミング言語HSPで作った作品を募る、一般公開のコンテストです。
    url: https://hsp.tv/contest2026/cntst_fresult.html#2847
credits:
  - 敵と弾の画像に、HSP公式のHSPTV素材を使用
  - 立ち絵は画像生成AIで作成
  - BGMと効果音は、プログラムで生成した音声を使用
---

## 概要

迫ってくる弾幕を、避けるだけでなく、引きつけて撃ち返す。全6ステージのアリーナシューティングです。

攻撃は自動なので、考えるのは「動く」「反射」「ラッシュ」の3つだけ。赤い弾を反射すると大きなダメージになり、続けて倒すほど得点の倍率が上がります。

## 制作ノート

### ゲームシステム

ピンチになるほど反撃のチャンスが増えるように、「反射」を中心に組み立てました。敵と弾が約3.5秒だけ遅くなる「ラッシュ」は、囲まれたときの切り札です。

### 遊びやすさ

倒されても、そのステージから再開できます。難しさは3段階から選べます。

### 3種類の操作への対応

マウス、キーボード、ゲームコントローラーで遊べます。
