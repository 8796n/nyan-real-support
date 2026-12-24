# nyan Real サポート

nyan Real の公式サポートサイトです。[製品一覧](https://support.nyanreal.jp/) ／ [English](https://support.nyanreal.jp/en/)

| 分類 | 製品と使い方 | 入手・問い合わせ |
|---|---|---|
| アプリ | [Spatial Wall](https://support.nyanreal.jp/spatial-wall/) で複数の画面をメガネに映す | [配布状況](https://support.nyanreal.jp/spatial-wall/download/)・[問い合わせ](https://support.nyanreal.jp/spatial-wall/contact/) |
| アプリ | [Media Player](https://support.nyanreal.jp/media-player/) で動画や Blu-ray 3D を楽しむ | 開発中。一般配布と問い合わせ窓口は準備中です。 |
| Web ツール | [Key Studio](https://support.nyanreal.jp/key-studio/) でキーボードやフットスイッチを設定する | [ブラウザーで開く](https://key.nyanreal.jp/)・[問い合わせ](https://github.com/8796n/nyan-real-support/issues/new?template=key-studio.yml) |
| 関連ツール | [Virtual Display Driver](https://support.nyanreal.jp/vdd/) で Windows に仮想画面を追加する | [自己署名プレビュー版の導入手順](https://github.com/8796n/nyan-real-vdd/blob/main/README.ja.md)・[問い合わせ](https://github.com/8796n/nyan-real-vdd/issues) |
| 関連ツール | [Firmware Kit](https://support.nyanreal.jp/firmware-kit/) で手元のファームウェアを改修する | [手順と注意事項](https://github.com/8796n/nyan-real-firmware-kit/blob/main/README.md)・[動作報告](https://github.com/8796n/nyan-real-firmware-kit/issues) |

Key Studio の問い合わせには、機種名、分かればファームウェアの版、OS とブラウザー、症状や再現手順を記入してください。GitHub アカウントが必要です。投稿内容は公開されます。

## Spatial Wall

- [対応メガネと実機での確認状況](https://support.nyanreal.jp/spatial-wall/devices/)
- [最初の画面を映す](https://support.nyanreal.jp/spatial-wall/guide/)
- [14日間の試用と購入登録](https://support.nyanreal.jp/spatial-wall/trial/)
- [SteamVR でメガネを使う（Windows 版の VR Bridge）](https://support.nyanreal.jp/spatial-wall/manual/ja/#steamvr)
- [日本語マニュアル](https://support.nyanreal.jp/spatial-wall/manual/ja/)

**VR Bridge** は Spatial Wall の Windows 版に含まれます。Spatial Wall の試用期間とライセンスがそのまま適用され、別途購入する必要はありません。

購入前や起動できない場合も質問できます。PC版が開く場合は「バージョン情報」→「問い合わせ用情報をコピー」で取得した情報を、確認してからフォームに貼り付けられます。GitHubへの投稿と添付ファイルは公開されます。注文情報、ライセンス、QRコードや個人情報は投稿しないでください。未着・再送は購入先へ個別にご連絡ください。

このリポジトリはサポート資料を公開するためのもので、製品本体のソースコードは含みません。Spatial Wallは有償のクローズドソースソフトウェアです。使用条件は[使用許諾契約書（日本語・正文）](spatial-wall/legal/EULA.ja.txt)および[英語版](spatial-wall/legal/EULA.en.txt)を参照してください。

## 配布と更新履歴

Spatial Wall の[ダウンロードと更新履歴](https://support.nyanreal.jp/spatial-wall/download/#updates)は製品版の公開後に更新します。
Raspberry Pi 版は OS の表示不具合の修正待ちです。[Audio Wall 用の任意の labwc パッチ](https://github.com/8796n/nyan-real-labwc)は音の位置を調整するためのもので、画面の不具合は解消しません。

公開済みの配布物と日英の更新内容は `src/releases.json` の `spatial-wall` で管理します。空の間は製品のダウンロードボタンを表示しません。
`tools/release_catalog.py` で各 OS の検査記録を集約し、下書きと公開後のファイルを照合できます。公開後の `verify --record` が成功したらページと検索索引を再生成してください。
候補のファイルと下書きはリポジトリの外に置きます。表示と照合の試験は `python -B tools/test_releases.py` で実行します。

## ページの編集

Spatial Wall の日英記事・対応メガネ・マニュアルは、同期された `src/spatial-wall/{ja,en}.json` を使います。
本文の修正は原稿側から同期してください。日英の JSON、マニュアル画像、法務文書、生成したページと検索索引を直接編集すると、次の同期で上書きされます。
総合トップとほかの製品の本文は `src/pages/`、製品の分類や表示順は `src/products.json` を編集します。
共通枠は `src/layout.html` と `tools/site_layout.py`、配色や製品メニューは `assets/site.css` と `assets/site.js` で管理します。
総合トップのイラストは `src/hub.svg`、製品一覧と個別ガイドの外観は `assets/products.css` にあります。
Spatial Wall の記事と検索は `tools/wall_pages.py`、配布一覧と更新履歴の表示は `tools/wall_releases.py` が担当します。

製品を追加するときは `src/products.json` に分類と日英の説明を登録し、`src/pages/<key>/index.html` と `src/pages/<key>/en/index.html` を用意します。
配布先や問い合わせ先は製品ごとに指定します。開発中の製品には提供状況を明記します。
VR Bridge の説明は Spatial Wall のマニュアルに統合しました。製品一覧には独立した項目を追加せず、旧 URL の `/vr-bridge/` と `/vr-bridge/en/` から各言語の `#steamvr` への転送を維持します。

リポジトリのルートで次を実行し、更新した原稿や生成器と生成物を一緒にコミットします。

```sh
python -B tools/build_pages.py
python -B tools/build_pages.py --check
python -B -m unittest discover -s tools
```

Spatial Wall の記事と検索索引だけを再生成・検査する場合は `tools/build_pages.py` に `--spatial-wall-only` を付けます。共通枠や製品一覧を変更したときはサイト全体を再生成してください。
Chrome と Playwright がある環境では、`node tools/check_site.cjs` と `node tools/check_wall.cjs` で日英のサイトと Spatial Wall の操作をローカルで確認できます。

Key Studio の日英の紹介ページには、製品写真とロゴを組み合わせた `assets/key-studio-hero.webp` を使います。共有用の画像は `assets/key-studio-ogp.jpg` です。

## English

The [English support site](https://support.nyanreal.jp/en/) lists the apps, web tools and related tools. See the [Key Studio guide](https://support.nyanreal.jp/key-studio/en/) for keyboard and foot switch setup.

[VR Bridge](https://support.nyanreal.jp/spatial-wall/manual/en/#steamvr) is included in Spatial Wall for Windows. To use supported glasses with SteamVR, [start the 14-day trial or register your license](https://support.nyanreal.jp/spatial-wall/en/trial/) in Spatial Wall. No separate purchase is required.

The Raspberry Pi release is on hold pending fixes for display issues in Raspberry Pi OS. The [optional Audio Wall patch for labwc](https://github.com/8796n/nyan-real-labwc/blob/main/README.en.md) changes where audio comes from. It does not fix those display issues.

Check [supported glasses](https://support.nyanreal.jp/spatial-wall/en/devices/), [download availability](https://support.nyanreal.jp/spatial-wall/en/download/) and the [setup guide](https://support.nyanreal.jp/spatial-wall/en/guide/).

See the [English manual](https://support.nyanreal.jp/spatial-wall/manual/en/) or [contact support](https://support.nyanreal.jp/spatial-wall/en/contact/). You can ask questions before buying or if the app won’t open. If available, choose About → Copy support information and review the text before posting. GitHub posts and attachments are public. Keep order details, licenses, QR codes and personal information private. For a missing license or a resend, message the seller privately.

Spatial Wall is paid, closed-source software. See the [English EULA](spatial-wall/legal/EULA.en.txt) and the authoritative [Japanese EULA](spatial-wall/legal/EULA.ja.txt).
