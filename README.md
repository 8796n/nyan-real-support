# nyan Real サポート

nyan Real製品の公式サポートサイトです。

- [サポートトップ](https://support.nyanreal.jp/)
- [Spatial Wall](https://support.nyanreal.jp/spatial-wall/)
- [Media Player](https://support.nyanreal.jp/media-player/)
- [Virtual Display Driver](https://support.nyanreal.jp/vdd/)
- [Firmware Kit](https://support.nyanreal.jp/firmware-kit/)
- [VR Bridge](https://support.nyanreal.jp/vr-bridge/)（Spatial Wall Windows版の機能）
- [Key Studio](https://support.nyanreal.jp/key-studio/)（ブラウザー用設定ツール）

## Key Studio

- [日本語のサポートページ](https://support.nyanreal.jp/key-studio/)
- [English support page](https://support.nyanreal.jp/key-studio/en/)
- [不具合・問い合わせ / Bug reports and support](https://github.com/8796n/nyan-real-support/issues/new?template=key-studio.yml)

機種名、分かればファームウェア、OSとブラウザー、症状や再現手順を記入してください。GitHubアカウントが必要です。投稿内容は公開されます。

## VR Bridge

**VR Bridge** はSpatial Wall Windows版に含まれます。対応メガネをSteamVRで使うには、Spatial Wallで14日間の試用を始めるか、購入済みライセンスを登録してください。別途購入する必要はありません。

- [SteamVRの接続条件と使い方](https://support.nyanreal.jp/vr-bridge/)
- [Using SteamVR with Spatial Wall](https://support.nyanreal.jp/vr-bridge/en/)

## Spatial Wall

- [14日間の試用と購入登録](https://support.nyanreal.jp/spatial-wall/manual/ja/#trial-and-registration)
- [日本語マニュアル](https://support.nyanreal.jp/spatial-wall/manual/ja/)
- [問い合わせの案内](https://support.nyanreal.jp/spatial-wall/#support)

購入前や起動できない場合も質問できます。PC版が開く場合は「バージョン情報」→「問い合わせ用情報をコピー」で取得した情報を、確認してからフォームに貼り付けられます。GitHubへの投稿と添付ファイルは公開されます。注文情報、ライセンス、QRコードや個人情報は投稿しないでください。未着・再送は購入先へ個別にご連絡ください。

このリポジトリはサポート資料を公開するためのもので、製品本体のソースコードは含みません。Spatial Wallは有償のクローズドソースソフトウェアです。使用条件は[使用許諾契約書（日本語・正文）](spatial-wall/legal/EULA.ja.txt)および[英語版](spatial-wall/legal/EULA.en.txt)を参照してください。

## ページの編集

マニュアル（`spatial-wall/manual/`）と法務文書（`spatial-wall/legal/`）以外のページは生成物です。
直接編集せず、`src/pages/`の本文を直してから`python tools/build_pages.py`を実行し、
生成されたHTMLも一緒にコミットします。ヘッダー・ナビ・フッターは`src/layout.html`、
製品の並びとトップの製品カードは`src/products.json`が正本です。CSSのキャッシュ版数は自動で更新されます。

製品を追加するときは、`src/products.json`へ1件足し、既存製品をまねて
`src/pages/<key>/index.html`と`src/pages/<key>/en/index.html`を作ります。
製品カードに画像を表示する場合は、製品データの`image`にサイト内の画像パスを指定します。カード画像は1200 × 630で用意します。

Key Studioの画像は、既存の製品写真・ロゴを使ったメインビジュアルの暗い配色版です。`assets/key-studio-hero.webp`を製品一覧と日英の紹介ページで使い、`assets/key-studio-ogp.jpg`を紹介ページの共有画像に指定しています。

## English

This repository hosts the official support site for nyan Real products. It contains support material, not the product source code.

[VR Bridge](https://support.nyanreal.jp/vr-bridge/en/) is included in Spatial Wall for Windows. To use supported glasses with SteamVR, [start the 14-day trial or register your license](https://support.nyanreal.jp/spatial-wall/manual/en/#trial-and-registration) in Spatial Wall. No separate purchase is required.

See the [English manual](https://support.nyanreal.jp/spatial-wall/manual/en/) or [contact support](https://support.nyanreal.jp/spatial-wall/en/#support). You can ask questions before buying or if the app won’t open. If available, choose About → Copy support information and review the text before posting. GitHub posts and attachments are public. Keep order details, licenses, QR codes and personal information private. For a missing license or a resend, message the seller privately.

Spatial Wall is paid, closed-source software. See the [English EULA](spatial-wall/legal/EULA.en.txt) and the authoritative [Japanese EULA](spatial-wall/legal/EULA.ja.txt).
