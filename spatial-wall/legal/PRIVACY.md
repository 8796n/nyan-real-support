# Privacy Notice — nyan Real / Spatial Wall (standalone app)

**First edition · 2026-12-24**

This is the privacy notice for the **standalone nyan Real / Spatial Wall
application** (`spatial-wall.exe` on Windows, `spatial-wall` on Linux and
macOS), the browser pages for license registration and remote control, the
iPhone app, and the Android glasses bridge and its RDP client.
Unless stated otherwise, "the app" below means the desktop application. The
browser extension has its own
[privacy notice](https://support.nyanreal.jp/spatial-wall/legal/PRIVACY-chrome-extension.md).

---

## English

### Summary

**The Spatial Wall desktop app contacts no server on the internet.** You can start
the trial and register a purchased license offline on the PC. The PC verifies the
license locally. Screen images, audio and head tracking stay on your computer
or within your own network.

**License registration by phone and the browser remote are optional.**
The browser uses the internet to load the relevant page and its software from
`support.nyanreal.jp`. The browser remote also checks the site for updates.

### Desktop app

The app contains no analytics, telemetry, crash reporting, advertising or
third-party tracking SDK. There is no automatic update check and no account,
sign-in or activation server.

In "About", "Copy support information" copies a text block to your clipboard.
Nothing is sent automatically. GitHub Issues are public. Review the text and
any attachments before posting. Keep personal details, order information,
license strings and QR codes private.

### Local connections on the PC

The desktop app uses networking only on your PC, on your local network or
over the direct link to your glasses.

| Feature | Destination | What travels |
|---|---|---|
| PC license registration by phone | a phone browser on your local network | one-time invitation, license text and verification result |
| Phone remote | a browser or the Android or iPhone app on your local network | remote-control interface, commands and app state |
| Standalone RDP access in the mobile app | a paired Android or iPhone app on your local network | trial end time or signed purchase license |
| Glasses bridge | the companion app on your Android device or iPhone, on your local network | video frames, audio, head-tracking and control messages |
| Browser extension (tab audio) | loopback on the same PC (`ws://127.0.0.1`) | tab audio and window position |
| Local control (Stream Deck or scripts) | loopback on the same PC (`ws://127.0.0.1`) | control commands and app state |
| XREAL One-family device link | the glasses over TCP/IP through USB Ethernet | head-tracking and device-control messages |

To let a phone find the PC by name, the app answers multicast DNS (mDNS) queries
on the local network. That response contains the PC's host name and the port
number, and it does not leave your network.

The phone remote and the bridge listen on your local network, so anyone already
on that network can reach them while they are enabled. Use them on a network you
trust, and turn them off when not in use.

Phone control, companion APK downloads, and the glasses bridge use authenticated
encryption on the LAN. Registration establishes the PC's identity using its QR
invitation or six-digit code; reconnecting checks the saved identity. Public
connection-setup data can be fetched over HTTP, but the code and saved access
credential are not sent in plaintext. Device access can be revoked individually
or together on the PC, which also closes the affected control, video and audio connections.

### When the browser contacts the support site

Before showing a license or remote QR code, the PC explains when the browser
uses the internet and lets you decide whether to display the code. Displaying
it does not contact the site. You can also open the remote page directly
to scan the PC's invitation QR code or enter a six-digit code.

GitHub Pages hosts the support site. When a browser requests files from the
site, GitHub receives the source IP address and browser headers.
[GitHub logs the IP address for security purposes](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).
Neither page uses analytics or third-party tracking scripts.

### Registering a PC license with a phone

You can scan the PC’s registration QR code or select **Register on this phone**
in a trial reminder on a connected remote. In the latter case, the PC sends a
one-time link only to the requesting remote over the encrypted local connection.
The remote explains the connection and asks before opening the registration page.

When you open the link, the browser loads
`https://support.nyanreal.jp/spatial-wall/register/`. If you choose a PNG or use
the camera, the browser also loads the QR reader from this site.
The PC’s local address, certificate fingerprint and five-minute invitation follow
the `#` in the link. The browser leaves them out of the website request, and the
page removes them from the address bar.

The page reads the selected image or camera frames on your phone. It asks for
camera access only if you choose to scan a purchase QR code. You can decline
and select a saved PNG or paste the license text. When you select **Send license
to PC**, the browser sends the invitation and license text directly to that PC
over an encrypted local connection. The website receives no images or license
text. The PC saves the license when you select **Register** there. This gives
the phone no control over the PC.

### Official browser entry and Android app downloads

If the remote invitation opens directly in the installed Android or iPhone
app, the app can pair with the PC locally without loading the browser page.
When you open the browser remote, the browser loads the page, QR reader and
connection tools from `https://support.nyanreal.jp/spatial-wall/remote/`.
The browser uses the internet for the first load and can check the site for
updates even after saving the page for offline use.

The page requests camera access only when you tap **Scan QR code**.
It reads the PC's invitation on your device. Camera images stay on your device
and are never sent to the PC or the support site. The camera stops when the
scan finishes, you cancel, or the page is hidden. You can also use your
phone's built-in camera app to open the invitation without giving the page
camera access. Check the PC and permissions before you tap **Register and connect**.

If you install the remote on your Android home screen, Chrome may send the
public app name, icons and fixed launch URL to Google's WebAPK service to create
or update the installed web app. These details contain no PC address, invitation
or device credential.

After all entry assets have been saved, the browser can reopen them offline.
The cache contains only the fixed entry assets, not LAN responses, screen images,
registration invitations, or access credentials. The actual remote-control UI is
obtained from the connected PC, verified, and run separately from the entry's
saved credentials. The browser and PC exchange commands and screen data
directly over the local network. The support site does not relay this traffic.

When you open a QR link, the PC's local address and short-lived invitation are in the URL fragment,
which is not sent in the website request. The entry removes the fragment from the
address bar before loading its modules. Saved PC addresses, public identities,
permissions and device access credentials remain in that browser profile's local
storage. Other code trusted at the same website origin and anyone with access to
the profile may access that storage. Use your own profile and revoke unwanted
devices on the PC. Clearing the browser's saved PC list does not revoke the PC-side
registration.

When you choose to install or update the Android app, the browser downloads the
APK from your registered Spatial Wall PC over the authenticated, encrypted LAN
connection. It verifies the product-signed release information and the APK's size
and hash before offering to save the file. You open the downloaded file and confirm
installation in Android. The support website serves the browser entry. The APK
transfer and the browser's device credential stay between your browser and your PC.
The Android app registers separately with the PC on first use.

During Android installation, Google Play Protect may offer to scan the app. If
you agree, or if your Google Play Protect settings enable automatic submission
of unknown apps, Play Protect can send the app to Google for analysis.
[Google Play Protect help](https://support.google.com/googleplay/answer/2812853?hl=en)

Spatial Wall's Android PC registrations are encrypted with an app-private Android
Keystore key and excluded from backups. They include the PC's public identity,
device access credential, permissions and, for standalone RDP, the trial end time
or signed purchase license received from the PC. The display name and PC address
are saved separately as local settings. Normal reconnection does not require biometric
authentication. Clearing or losing registrations requires pairing again. These
registrations are separate from the RDP credential store described below.

### What is captured, and where it goes

To draw the wall the app captures your screens and the audio of playing apps,
and reads head tracking from the glasses. This data is processed in memory and
sent to the glasses over USB/DisplayPort, or to your own Android device or iPhone over the
local network when the bridge is in use. **It is not written to disk and not
transmitted anywhere else.** Screen capture uses no camera.

The microphone is used only while you turn on "Use glasses connected to your
phone as this PC's microphone". The sound of the glasses' microphone (or of your Android device's
microphone, for glasses without one) is then sent from your Android device to
your PC over the local network and handed to VB-CABLE on the PC, so that the
apps you choose can use it as a microphone. It is processed in memory, **not
written to disk and not transmitted anywhere else** by Spatial Wall. Android
shows its microphone indicator while it is being sent.

To place each window in space, the app reads the window list of the operating
system, including window titles and process names. This stays in memory on your
computer.

### Data stored on your computer

| Location | What is stored |
|---|---|
| `%APPDATA%\nyan-real\` (Windows) — the OS user config directory on Linux and macOS | your settings |
| `purchase-license.bin` in the same directory | your registered license |
| `%APPDATA%\nyan-real\logs\` | diagnostic logs, one file per launch |
| the app's protected remote-access store | PC identity key and registered device labels, permissions and credential verifiers |

Logs record what the app and the connected glasses did — device model, firmware
version, capture and rendering diagnostics — so a problem can be investigated.
They stay on your computer. They are only shared if you attach one to a support
request yourself.

"Advanced" > "Reset settings to defaults" returns the settings to their initial
state. It retains registered phones. Remove those registrations separately in
the phone remote settings.

### Connected glasses

Over USB the app reads what the glasses report — model, firmware version,
temperature, sensor data, and the factory calibration stored in the device. This
is used to render correctly and is shown in the app. It is not transmitted
anywhere.

### Glasses bridge: RDP connections

The Android companion can connect directly to a remote PC on your local network.
Its RDP client contacts a server on the internet only when you specify and
choose to connect to an RD Gateway there. RDP uses TLS and validates both
the remote PC's and the Gateway's certificates against system CAs and CAs
installed on your Android device.

The selected PC and, when configured, Gateway receive the authentication data
needed for their respective logins. Keyboard and pointer input goes to the remote
PC, and its desktop images and playback audio are received by the companion. Head tracking is
processed locally to display that desktop. This RDP client does not redirect the
clipboard, files, drives, microphone or camera. There is no vendor relay,
telemetry or automatic connection to an internet service.

Multiple connection profiles, including account names and any passwords you elect
to save, are encrypted with AES-256-GCM in app-private, non-backup storage. The key
is held by Android Keystore; each unlock and save requires strong biometrics or
the device's screen-lock credential. The app does not receive biometric data.
Closing or leaving the connection manager locks its saved information. An active
RDP session continues until disconnected and temporarily uses credentials in memory;
locking the connection manager does not log out the remote session.

Saved profiles are not backed up or transferred to another device. Removing the
app, resetting saved connections, or losing the Keystore key requires registering
the profiles again. Connection credentials are not put into diagnostic logs or
the remote-control WebView. Delete individual profiles from RDP connections, or
use Reset saved connections to erase all profiles and their key.

### iPhone app

Spatial Wall connects your iPhone to the computers you choose. It has no developer-operated account or relay service, advertising or analytics SDK. The developer does not receive your screen, audio, input, credentials or tracking data through these connections.

If a remote invitation opens directly in the app, pairing takes place on your local network. If it opens in Safari, the browser requests the remote page from `support.nyanreal.jp`. The site's host, GitHub Pages, receives the source IP address and browser headers. The request excludes the invitation and the PC's local address.

When you select Register on this phone in a trial reminder, the connected PC sends a one-time link to this iPhone. After you confirm, the browser loads the registration page from `support.nyanreal.jp`. The request to GitHub Pages excludes the invitation, PC address, certificate fingerprint, images and license. The browser sends your license directly to the PC over an encrypted local connection. You confirm the serial number and save the license on the PC.

For standalone Remote Desktop access, a paired PC sends your trial end time or signed purchase license to the iPhone over an encrypted local connection. The app keeps this information in the device-only Keychain.

When you pair with Spatial Wall on a PC, the iPhone connects to that PC on your local network. Your controls, including keyboard and pointer input, go to the PC. It can send desktop images and playback audio back. When you use glasses or the phone as a VR controller, the app can also send device status and tracking data to that PC. With an optional XREAL Eye, the app processes images of your surroundings on the iPhone to estimate head position.

When you use Remote Desktop, the selected Windows PC and any RD Gateway you configure receive the credentials for their respective logins. The remote PC receives your input and sends back its desktop and playback audio. A gateway can be on the internet. This client does not forward your microphone, camera, files or clipboard to the remote desktop.

The iPhone stores paired PC identities and access credentials in its device-only Keychain. Saved RDP connections, gateways, certificate fingerprints and any passwords you choose to save use a separate device-only Keychain item protected by Face ID, Touch ID or the device passcode. The app receives the authentication result. Saved addresses awaiting pairing, display and input preferences, wall layouts and glasses calibration are stored locally. Remove connections from their lists on the phone. You can also revoke the iPhone on the Spatial Wall PC and erase saved RDP connections in the app.

Diagnostics can include device and software versions, connection details and recent events. Choosing Copy puts a report on the clipboard for you to review and share. During beta testing, Apple’s TestFlight service shares installation, device, usage and crash information with the developer. If you submit feedback, Apple also shares the comments and screenshots you provide. With an email invitation the developer can see the email address used for the invitation. Apple explains what it collects in [TestFlight & Privacy](https://www.apple.com/legal/privacy/data/en/test-flight/).

For questions or requests about your data, contact the developer at info@8796.jp.

### Contact

8796n <info@8796.jp> —
https://github.com/8796n/nyan-real-support/issues

---

## 日本語

**初版　2026-12-24**

### 要約

**Spatial Wall の PC 版はインターネット上の外部サーバーと通信しません。**
試用の開始と購入済みライセンスの登録は、PC だけでオフラインで行えます。
ライセンスは PC 内で検証します。画面の映像、音声、頭の動きは PC 内か
ご自身のネットワーク内で処理します。

**スマホからのライセンス登録とブラウザ版リモコンの利用は任意です。**
ブラウザはインターネットを通じて `support.nyanreal.jp` から各ページと必要なプログラムを
取得します。ブラウザ版リモコンは同サイトで更新の確認も行います。

### PC 版について

PC 版（以下「本アプリ」）には、アナリティクス、テレメトリ、クラッシュレポート、広告、
第三者の追跡用SDKは含まれません。更新の自動確認もなく、アカウント、
サインイン、ライセンス認証サーバーもありません。

「バージョン情報」の「問い合わせ用情報をコピー」はテキストをクリップボードに置くだけで、
自動で送信されるものはありません。GitHub Issues の投稿は公開されます。投稿前に本文と
添付ファイルを確認し、個人情報・注文情報・ライセンス文字列・QR コードは含めないでください。

### PC 版のローカル通信

PC 版のネットワーク通信は、PC 内、ローカルネットワーク内、
または直接接続したメガネとの間に限られます。

| 機能 | 通信先 | 流れるもの |
|---|---|---|
| スマホからの PC 版ライセンス登録 | 同じネットワーク上のスマホのブラウザ | 使い切りの招待、ライセンス文字列、確認結果 |
| スマホリモコン | 同じネットワーク上のブラウザまたは Android・iPhone アプリ | リモコン画面、操作内容、アプリの状態 |
| スマホアプリの単独 RDP の利用判定 | 同じネットワーク上の登録済み Android・iPhone アプリ | 試用の終了日時または署名済みの購入ライセンス |
| メガネブリッジ | 同じネットワーク上の Android 端末または iPhone のアプリ | 映像フレーム、音声、頭の動き、操作メッセージ |
| ブラウザ拡張（タブ音声） | 同じ PC 内のループバック（`ws://127.0.0.1`） | タブの音声とウィンドウ位置 |
| ローカル操作（Stream Deck / スクリプト） | 同じ PC 内のループバック（`ws://127.0.0.1`） | 操作コマンドとアプリの状態 |
| XREAL One 系との接続 | USB Ethernet 経由の TCP/IP で直接接続したメガネ | 頭の動きと機器制御のメッセージ |

スマートフォンから PC を名前で見つけられるようにするため、本アプリは
ローカルネットワーク上の mDNS 問い合わせに応答します。応答に含まれるのは
PC のホスト名とポート番号で、ネットワークの外には出ません。

スマホリモコンとブリッジは、有効にしている間、同じネットワーク上の端末から
到達できます。信頼できるネットワークでお使いいただき、使わないときは
オフにしてください。

スマホの操作、連携APKの取得、メガネブリッジには、LAN内で認証付きの暗号化を使用します。
QRの招待または6桁コードによる登録でPCを確認し、再接続では保存済みのPCの識別情報を検証します。
公開の接続準備情報はHTTPで取得することがありますが、コードや保存済みのアクセス資格を
平文では送信しません。PCで端末ごと、またはまとめて登録を解除でき、対象の操作・映像・音声接続も停止します。

### ブラウザから公式サポートサイトへの通信

ライセンス登録用とリモコン用の QR コードを表示する前に、PC がブラウザの通信先と
目的を説明します。どちらもご自身で表示を選べます。コードを表示するだけでは
公式サイトに接続しません。ブラウザでリモコンのページを直接開き、PC の招待 QR コードを
読み取るか、6 桁のコードを入力することもできます。

ブラウザが公式サポートサイトからファイルを取得すると、サイトの配信元である
GitHub Pages に接続元の IP アドレスやブラウザのヘッダーが届きます。
[GitHub はセキュリティのために IP アドレスを記録します](https://docs.github.com/ja/pages/getting-started-with-github-pages/what-is-github-pages)。
どちらのページも解析サービスや第三者の追跡用スクリプトを使いません。

### スマホからの PC 版ライセンス登録

PC の登録用 QR コードを読み取るか、接続中のスマホリモコンの試用期限通知で
［このスマホで登録］を選べます。通知から登録するときは、PC が暗号化した
ローカル通信で、操作したリモコンだけに使い捨てのリンクを渡します。
リモコンに表示される通信先と目的を確認し、登録ページを開くかどうかを選べます。

リンクを開くと、ブラウザが
`https://support.nyanreal.jp/spatial-wall/register/` を読み込みます。
PNG を選んだりカメラを使ったりすると、同サイトから QR 読み取り用のプログラムも取得します。
PC のローカルアドレス、証明書の指紋、5 分間有効な招待はリンクの `#` 以降にあり、
サイトへのリクエストには含まれません。ページを開くと、この部分をアドレスバーから消去します。

選んだ画像やカメラ映像はスマホ内で読み取ります。ページがカメラの許可を求めるのは、
購入用 QR コードをカメラで読み取るときだけです。許可せずに保存した PNG を選んだり、
文字列を貼り付けたりすることもできます。［PCにライセンスを送る］を押すと、
ブラウザが招待とライセンス文字列を暗号化し、同じネットワーク上の PC に直接送ります。
画像やライセンス文字列はサイトに送信しません。PC で［登録］を押すとライセンスを保存します。
この操作でスマホにリモコンの権限は付きません。

### 公式ブラウザ入口とAndroidアプリの取得

リモコン用の招待をインストール済みの Android・iPhone アプリで直接開く場合は、
ブラウザ版のページを読み込まずに LAN 内でペアリングできます。ブラウザで開く場合は、
`https://support.nyanreal.jp/spatial-wall/remote/` からページと QR 読み取り用・接続用のプログラムを取得します。
初回の読み込みにはインターネット接続が必要です。オフライン用にページを保存した後も、
ブラウザが更新を確認するため同サイトに接続することがあります。

リモコンのページがカメラの使用を求めるのは、［QRコードを読み取る］を押したときだけです。
PC の招待は端末内で読み取り、カメラ映像は PC にも公式サイトにも送りません。
読み取りが終わったとき、中止したとき、ページが非表示になったときにカメラは停止します。
ページにカメラの使用を許可せず、スマホの標準カメラで招待を開くこともできます。
接続先の PC と権限を確認し、［登録して接続］を押してください。

Androidのホーム画面にリモコンをインストールすると、ChromeはWebアプリの作成や更新のため、
公開されているアプリ名・アイコン・固定の起動URLをGoogleのWebAPKサービスへ送ることがあります。
これらの情報にPCのアドレス・招待・端末のアクセス資格は含まれません。

入口に必要なファイルをすべて保存すると、次回からオフラインでも開けます。
キャッシュに含めるのは固定の入口ファイルだけで、LANの応答、画面、登録用の招待、
アクセス資格は含めません。実際のリモコン操作画面は接続先PCから取得して検証し、
入口が保存した認証情報から分離して実行します。操作や画面データはブラウザと PC が
LAN 内で直接やり取りし、サポートサイトは中継しません。

QR コードのリンクを開く場合、PC のアドレスと短時間有効な招待は URL のフラグメント部分にあり、サイトへのリクエストには
送信されません。入口はモジュールを読み込む前にアドレスバーからフラグメントを取り除きます。
保存したPCアドレス・公開の識別情報・権限・端末のアクセス資格は、そのブラウザプロファイルの
ローカル保存領域に残ります。同じサイトの信頼されたコードや、プロファイルへアクセスできる人は
この保存領域にアクセスできます。個人用プロファイルを使い、不要な端末はPCで登録を解除してください。
ブラウザの保存済みPCの削除だけでは、PC側の登録は解除されません。

Androidアプリをインストールまたは更新するときは、お客様の操作で、ブラウザが登録済みの
Spatial WallのPCからLAN内の認証・暗号化された接続でAPKを取得します。ブラウザは製品署名付きの
配布情報とAPKのサイズ・ハッシュを検証してから保存を案内します。お客様が保存したファイルを
開き、Androidの画面でインストールを確認します。サポートサイトが配信するのはブラウザの入口で、
APKとブラウザの端末資格はブラウザとPCの間で直接やり取りします。
Androidアプリは初回利用時にブラウザとは別にPCに登録します。

Androidでインストールする際、Google Play プロテクトがスキャンを提案することがあります。
同意した場合や、不明なアプリの自動送信が有効な場合は、Play プロテクトが解析のため
アプリをGoogleに送信することがあります。[Google Play プロテクトの説明](https://support.google.com/googleplay/answer/2812853?hl=ja)

AndroidのSpatial Wall用PC登録は、アプリ専用のAndroid Keystore鍵で暗号化し、バックアップから
除外します。登録情報には PC の公開の識別情報、端末のアクセス資格、権限のほか、
単独 RDP 用に PC から受け取った試用の終了日時または署名済みの購入ライセンスを含みます。
表示名と PC アドレスは別のローカル設定に保存します。通常の再接続で生体認証は求めません。
保存した登録情報を削除したり失ったりした場合は、再登録が必要です。これらは後述の
RDP 接続先の認証情報とは別に管理します。

### 取り込む情報と、その行き先

ウォールを描くために、本アプリは画面と再生中アプリの音声を取り込み、
メガネから頭の動きを読み取ります。これらはメモリ上で処理され、
USB / DisplayPort でメガネへ、またはブリッジ使用時はご自身の Android 端末または iPhone へ
ローカルネットワーク経由で送られます。**ディスクには書き出されず、
それ以外のどこにも送信されません。** 画面の取り込みにカメラは使用しません。

マイクは、「スマホにつないだメガネのマイクを、このPCのマイクにする」をオンにしている間だけ使います。そのとき、メガネの
マイク（マイクの無いメガネでは Android 端末のマイク）の音を、Android 端末からローカルネットワーク
経由でお使いのPCへ送り、PCの VB-CABLE へ渡します。選んだアプリがそれをマイクとして使えます。
音はメモリ上で処理され、Spatial Wall が**ディスクへ書き出したり、それ以外のどこかへ送信したり
することはありません。** 送っている間は、Android がマイク使用中の印を出します。

各ウィンドウを空間に配置するために、OS のウィンドウ一覧（ウィンドウ名と
プロセス名を含みます）を読み取ります。これはお使いのコンピューターの
メモリ上で完結します。

### コンピューターに保存されるデータ

| 保存場所 | 保存内容 |
|---|---|
| `%APPDATA%\nyan-real\`（Windows。Linux / macOS では各 OS のユーザー設定ディレクトリ） | 設定 |
| 同じディレクトリの `purchase-license.bin` | 登録したライセンス |
| `%APPDATA%\nyan-real\logs\` | 診断ログ（起動ごとに 1 ファイル） |
| アプリの保護されたリモコン登録領域 | PCの秘密鍵、登録端末の名前・権限・資格の検証用ハッシュ |

ログには、問題を調べられるように、アプリと接続中のメガネの動作（機種、
ファームウェア版数、取り込みと描画の診断情報）が記録されます。ログは
コンピューターの中に留まります。お客様ご自身がサポート依頼に添付した場合に
限り、外部へ渡ります。

「詳細」の「設定を既定値に戻す」で、設定は初期状態に戻ります。
スマホの端末登録は残るため、解除する場合はスマホリモコンの設定で別途操作します。

### 接続したメガネ

USB 経由で、メガネが報告する情報（機種、ファームウェア版数、温度、
センサー値、デバイスに保存された工場校正値）を読み取ります。これらは
正しく描画するために使用し、アプリ内に表示します。外部へ送信することは
ありません。

### メガネブリッジの RDP 接続

Android アプリでは、ローカルネットワーク内の PC への直接 RDP 接続が可能です。
RDP クライアントがインターネット上の外部サーバーと通信するのは、お客様が指定して
接続操作を行った RD Gateway がインターネット上にある場合のみです。
RDP は TLS を使用し、接続先 PC と Gateway の証明書を、Android の
システム CA およびお客様が端末に登録した CA に照らして検証します。

指定した PC と、設定した場合は Gateway に、それぞれのログインに必要な認証情報を
送ります。キーボード・ポインター入力を接続先 PC へ送り、その画面と再生音声を受信します。
頭の動きは受信画面の表示のため端末内で処理します。この RDP クライアントでは、
クリップボード・ファイル・ドライブ・マイク・カメラを転送しません。
配布元の中継サーバー、テレメトリ、インターネットサービスへの自動接続はありません。

複数の接続先、アカウント名、保存を選んだパスワードは、アプリ専用のバックアップ対象外
領域に AES-256-GCM で暗号化保存します。暗号鍵は Android Keystore が管理し、
解除と保存のたびに強い生体認証または端末の画面ロック認証を求めます。
アプリが生体情報を受け取ることはありません。接続先管理画面を閉じる、または離れると
登録情報を再びロックします。接続中は資格情報を一時的にメモリで使用し、RDP セッションは
切断するまで継続します。接続先管理画面のロックはリモートセッションのログアウトではありません。

登録情報はバックアップ・端末移行されません。アプリの削除、登録情報の初期化、暗号鍵の
喪失後は再登録が必要です。資格情報は診断ログやリモコンの WebView へ渡しません。
接続先ごとの削除、または「保存済み接続先を初期化」で全登録情報と暗号鍵を削除できます。

### iPhoneアプリ

Spatial Wallは、利用者が選んだコンピューターにiPhoneを接続します。開発者が運営するアカウントや中継サービスはなく、広告・解析用のSDKも使用しません。画面、音声、入力、認証情報、頭や端末の動きは、これらの接続を通じて開発者に送られることはありません。

リモコン用の招待をアプリで直接開くと、ローカルネットワーク内でペアリングします。Safariで開くと、ブラウザは `support.nyanreal.jp` からリモコンのページを取得します。配信元のGitHub Pagesには接続元のIPアドレスやブラウザのヘッダーが届きます。サイトへのリクエストには招待やPCのローカルアドレスは含まれません。

試用期限の通知で［このスマホで登録］を選ぶと、接続中のPCからこのiPhoneに使い捨てのリンクが届きます。確認後にブラウザが `support.nyanreal.jp` から登録ページを取得します。GitHub Pagesへのリクエストに招待、PCのアドレス、証明書の指紋、画像、ライセンスは含まれません。ブラウザは暗号化したローカル通信でPCにライセンスを直接送ります。PCで発行番号を確認し、登録を確定してください。

リモートデスクトップを単独で利用できるか確認するため、登録したPCから試用の終了日時または署名済みの購入ライセンスを暗号化したローカル接続で受け取り、このiPhone専用のキーチェーンに保存します。

Spatial WallのPCを登録すると、iPhoneはローカルネットワークでそのPCに接続します。キーボードやポインターなどの操作をPCに送り、PCから画面や再生音声を受け取ります。メガネを使う場合やiPhoneをVRコントローラーにする場合は、機器の状態や姿勢をPCに送ることもあります。別売のXREAL Eyeを使うと、頭の位置を求めるため、周囲の映像をiPhone内で処理します。

リモートデスクトップ（RDP）では、選んだWindows PCと、設定した場合はRD Gatewayに、それぞれのログインに必要な認証情報を送ります。接続先のPCには操作が届き、画面と再生音声が返ります。Gatewayはインターネット上にある場合があります。iPhoneのマイク、カメラ、ファイル、クリップボードをリモートデスクトップに転送する機能はありません。

登録済みPCの識別情報とアクセス資格は、このiPhone専用のキーチェーンに保存します。RDPの接続先、Gateway、証明書の指紋、保存を選んだパスワードには別の端末専用キーチェーン項目を使い、Face ID、Touch IDまたは端末のパスコードで保護します。アプリが受け取るのは認証結果です。登録前に保存したアドレス、表示・入力設定、ウォール配置、メガネの較正値は端末内に保存します。不要な接続先はiPhoneの各一覧から削除できます。Spatial WallのPC側でもiPhoneの登録を取り消せます。保存したRDP接続をアプリ内でまとめて消去することもできます。

診断情報には端末・ソフトウェアの版、接続情報、最近の動作が含まれることがあります。「コピー」を選ぶとレポートをクリップボードに置きます。内容を確認し、共有するかを選べます。ベータテスト中は、AppleのTestFlightから開発者にインストール状況、機種、利用状況、クラッシュ情報が共有されます。フィードバックを送ると、入力したコメントや添付したスクリーンショットも開発者に届きます。メール招待では、招待先のメールアドレスが開発者に表示されます。詳しくはAppleの[TestFlightとプライバシー](https://www.apple.com/jp/legal/privacy/data/ja/test-flight/)をご覧ください。

データに関するお問い合わせやご依頼は、開発者の info@8796.jp へお送りください。

### お問い合わせ

8796n <info@8796.jp> —
https://github.com/8796n/nyan-real-support/issues
