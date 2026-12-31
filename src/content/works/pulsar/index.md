---
title: PULSAR
tagline: 眺めるデモが、触れるとゲームになる
category: game
theme:
  ground: "#240829"
  accent: "#F7D44C"
order: 2
published: true
releasedAt: 2026-09-13
tech:
  - JavaScript
  - Canvas 2D
platform: ブラウザで遊べる
play:
  label: ブラウザで遊ぶ
  url: https://samoyed130-zen.github.io/pulsar/
cover:
  src: ./play.jpg
  alt: ピンク色に光る3Dのトンネルを進む場面。欠けた黄色い輪が奥まで並んでいる
gallery:
  - src: ./title.jpg
    alt: 青紫のトンネルを背景に、PULSARの題名とステージ選択が並ぶ画面
    caption: ステージは3つ
  - src: ./title-red.jpg
    alt: 橙色の光のかたまりが溶け合う背景に、PULSARの題名が浮かぶ画面
    caption: 背景の表情は場面ごとに変わる
articles:
  - title: 今すぐ課題で使える！3DCGプログラミング基礎編
    url: https://qiita.com/samoyed130-zen/items/deb3e44297acb3b8b909
sourceUrl: https://github.com/samoyed130-zen/pulsar
awards:
  - contest: ZEN Study プログラミングコンテスト2026 夏
    name: 審査員特別賞・津野賞
    description: オンライン学習サービス「ZEN Study」で学ぶ人が、自作のWeb作品を競うコンテストです。
    url: https://progedu.github.io/webappcontest/2026/summer/result.html
credits: []
---

## 概要

光のトンネルを眺めるデモだと思って触れると、ゲームが始まります。

3Dの描画には、外部ライブラリも行列も使っていません。割り算と掛け算と三角関数だけで描いています。

## 制作ノート

### いろいろな端末で動かす

スマートフォンを含む多くの端末で動くように、どのブラウザでも使えるCanvas 2Dだけで描くことにしました。

### レイマーチングをやめた理由

背景には、1画素ずつ光線を飛ばす「レイマーチング」も試しました。ところが画面がにじみ、1フレームに140msもかかりました。

そこで、三角形を並べる方法に切り替えると、速く、くっきり描けました。描き方は記事にまとめています。
