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
and the devices you connect to it.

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

The desktop app uses networking only on your PC, on your local network (including
devices you connect over a VPN or by similar means) or over the direct link to your glasses.

| Feature | Destination | What travels |
|---|---|---|
| PC license registration by phone | a phone browser on your local network | one-time invitation, license text and verification result |
| Phone remote | a browser or the Android or iPhone app on your local network | remote-control interface, commands, app state, the phone's name and battery level, a smaller picture of the wall (live view), and the phone's motion (travel mode and VR controller) |
| Standalone RDP access in the mobile app | a paired Android or iPhone app on your local network | trial end time or signed purchase license |
| Glasses bridge | the companion app on your Android device or iPhone, on your local network | video frames, audio, head-tracking, device-state and control messages. On Android, also the microphone's sound (only if you turn it on) |
| Guest displays | a PC that you registered, on your local network | video frames, audio and window positions, mouse and keyboard input, text and pictures on the clipboard, the names and identifiers of the PCs, the names and arrangement of the displays, the state (such as locked or asleep) of the guest PC, which is the PC whose displays are shown, and the numbers (MAC addresses) of its network adapters, the license serial number, and whether glasses are in use |
| Browser extension (tab audio) | loopback on the same PC (`ws://127.0.0.1`) | tab audio, the tab title (first 80 characters), playing state, browser name and window position |
| Local control (Stream Deck or scripts) | loopback on the same PC (`ws://127.0.0.1`) | control commands and app state |
| XREAL One-family device link | the glasses over TCP/IP through USB Ethernet | head-tracking and device-control messages |

So that registered devices find the PC again when its address changes, the app
sends and answers multicast DNS (mDNS) queries on the local network. The name
in them is made from the PC's public key, not from its host name. If a Windows
computer name contains an underscore, the app also answers to that name with
hyphens instead. The answer gives the PC's address on that network, and it does
not leave your network.

When you press "Connect" for a guest PC that may be asleep, the app sends a
signal that wakes it (Wake-on-LAN) to all devices on the local network. The
signal contains only the numbers of that PC's network adapters.

With guest displays, moving the mouse to the other PC sends the contents of the
clipboard there, even if you paste nothing. Sound and the clipboard can be turned off for each
guest PC in the settings of the PC that shows the wall.

The phone remote, the bridge and guest displays listen on your local network, so anyone already
on that network can reach them while they are enabled. Use them on a network you
trust, and turn them off when not in use. Even with these turned off, a PC on
which you registered guest PCs listens for a message that one of them is available
again. This ends when you remove all of those registrations.

Phone control, companion APK downloads, the glasses bridge, and guest displays use authenticated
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
sent to the glasses over USB/DisplayPort. It goes to other devices in these cases:

- **Glasses bridge** — the picture and sound are sent to your own Android device or iPhone.
- **Live view of the phone remote** — a smaller picture of the wall is sent to the phone
  or browser that you use as the remote.
- **Guest displays** — while a display of a guest PC is on the wall of another PC, its picture
  and the sound of the guest PC are sent to the PC that shows the wall. The sound is also sent
  while only other displays are in view and while the guest PC is locked. If the PC that shows
  the wall uses the glasses bridge, it passes them on to the phone.

**Nothing is transmitted anywhere else, and screens and sound are not written to disk unless
you make a recording (described below).** Some head movement values stay in the diagnostic log.
While you use VR Bridge on Windows, your head movement, the movement and input of your phone
and Joy-Con, the eye separation you set (Render IPD) and the model name of the glasses are
passed to SteamVR on the same PC.

The glasses' cameras (XREAL Eye and Nreal Light) are used only while "Position tracking
(6DoF)" is on. It is off by default. The app works out your head position from the images
in memory. **It does not save the images to disk or send them outside your network.** If you
add the "6DoF Debug" widget, the image also appears on the wall. When the glasses are
connected to a phone, the phone processes the images. When you connect Nreal Light, the
Android app asks for camera permission even if position tracking is off, but it does not use
the phone's own camera.

However, if you make a recording yourself to look into a problem, with a command or a
launch option, your computer saves head movement, and an Android device saves screen
pictures, sound, images from the glasses' camera or head movement, depending on what you
ask for.

The microphone is used only while you turn on "Use glasses connected to your
phone as this PC's microphone". The sound of the glasses' microphone (or of your Android device's
microphone, for glasses without one) is then sent from your Android device to
your PC over the local network and handed to VB-CABLE on the PC, so that the
apps you choose can use it as a microphone. It is processed in memory, **not
written to disk and not transmitted anywhere else** by Spatial Wall. Android
shows its microphone indicator while it is being sent.

In travel mode, the app reads the motion (rotation and acceleration) of the
phone, Joy-Con or Pro Controller that lies near you, to keep the wall in place while the
vehicle moves. A phone sends it to your PC over the local network if the glasses
are connected to the PC. A controller sends it to the PC over Bluetooth. It is
processed in memory, **not written to disk and not transmitted anywhere else**.
However, some values are saved (see below), such as what a controller's sensor reads at
rest and the times when it or the phone was moved. Travel mode does not use your location.

While "Control the wall with a controller" is on, the app reads the buttons and sticks of the
Joy-Con and Pro Controllers connected to the PC, to control the wall and the cursor. Travel mode
also uses them, to tell which controller is in your hand. On Windows, the app also reads the motion
(rotation and acceleration) of a Joy-Con, to tell which way your hand points while you use VR
Bridge. If the glasses are connected to a phone, the app sends that phone which way and how far
a stick is pushed. Which buttons you press, and the motion used for your hands, are not saved.

To play each app's sound from where its window is, and to move windows from a
screen you cannot see to one you can, the app reads the window list of the operating
system, including window titles and process names. These names are used in memory
on your computer and are not sent anywhere. The diagnostic log can
contain the names of the apps whose sound was picked up.

### Data stored on your computer

| Location | What is stored |
|---|---|
| `%APPDATA%\nyan-real\` (Windows) — the OS user config directory on Linux and macOS | your settings (the previous version is kept in `settings.json.bak`). With guest displays, the PC that shows the wall keeps an identifier of the guest PC and the names, sizes and arrangement of its displays, and the guest PC keeps an identifier and the addresses of the PC that shows the wall |
| `purchase-license.bin` in the same directory | your registered license |
| `travel_rests.json` in the same directory | what the gyro sensors of up to 8 controllers tell at rest, so that travel mode starts sooner the next time. It does not say which controllers they are |
| `xreal_calib_*.json`, `maghard_*.json` and similar in the same directory | for each pair of glasses: a copy of its factory calibration, the calibration of its sensors, its brightness and similar values. The file names contain the serial number of the glasses |
| `perf` folder in the same directory | results of "Performance test" (the latest 20): the models of the computer and the glasses and the measured values. On macOS they can also include the names of apps that were running |
| `logs` folder in the same directory | diagnostic logs; the latest 20 are kept, and older ones are deleted automatically |
| the app's protected remote-access store (on Linux, a file that only your account can read; it is not encrypted) | PC identity key and registered device labels, permissions, last connection times and credential verifiers. For each guest PC that you registered: its name, identifier, addresses, the numbers of its network adapters, and the credential to connect to it |
| the operating system's credential store (`/var/lib/spatial-wall/trial/` on Linux) | when the trial started and when the app was last used during it |

Logs record what the app and the connected glasses did — device model, firmware
version, capture, rendering and sensor diagnostics — so a problem can be investigated.
They can include the names of apps whose sound was picked up, the names of displays and
audio devices, the serial number of the glasses, an identifier of this PC and of each PC
connected for guest displays, and folder paths, which can contain your user name. They
also contain some head movement values. Turning on "Debug logging" adds more of them,
including your head position every few seconds while position tracking (6DoF) is on.
If you use travel mode, they also record when it started and ended, when the
phone or the controller was picked up and put down, and the kind of the controller and
what its gyro sensor tells at rest. When a controller connects, the logs record its kind, the time,
the number of its reports and how late those came.
On Linux, the same lines also go to the system journal (journald). Logs stay on your
computer and are shared only if you attach one to a support request yourself.

"Advanced" > "Reset settings to defaults" returns the settings to their initial
state. Everything else stays, including registered phones and PCs, the license
and the logs. You can remove the registrations in the phone remote and guest display
settings. The data in the table above also stays on your computer when you uninstall
the app.

### Connected glasses

Over USB the app reads what the glasses report — model, serial number, firmware
version, temperature, sensor data, and the factory calibration stored in the device.
This is used to render correctly. Some of it is shown in the app, and some is saved
on your computer. It is not sent outside your network.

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
app, deleting all saved connections, or losing the Keystore key requires registering
the profiles again. Connection credentials are not put into diagnostic logs or
the remote-control WebView. Delete individual profiles from RDP connections, or
use Delete all saved connections to erase all profiles and their key.

### iPhone app

Spatial Wall connects your iPhone to the computers you choose. It has no developer-operated account or relay service, advertising or analytics SDK. The developer does not receive your screen, audio, input, credentials or tracking data through these connections.

If a remote invitation opens directly in the app, pairing takes place on your local network. If it opens in Safari, the browser requests the remote page from `support.nyanreal.jp`. The site's host, GitHub Pages, receives the source IP address and browser headers. The request excludes the invitation and the PC's local address.

When you select Register on this phone in a trial reminder, the connected PC sends a one-time link to this iPhone. After you confirm, the browser loads the registration page from `support.nyanreal.jp`. The request to GitHub Pages excludes the invitation, PC address, certificate fingerprint, images and license. The browser sends your license directly to the PC over an encrypted local connection. You confirm the serial number and save the license on the PC.

For standalone Remote Desktop access, a paired PC sends your trial end time or signed purchase license to the iPhone over an encrypted local connection. The app keeps this information in the device-only Keychain.

When you pair with Spatial Wall on a PC, the iPhone connects to that PC on your local network. Your controls, including keyboard and pointer input, go to the PC. It can send desktop images and playback audio back. When you use glasses, the phone as a VR controller, or travel mode, the app can also send device status, tracking and motion data to that PC. With an optional XREAL Eye, the app processes images of your surroundings on the iPhone to estimate head position.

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
ライセンスは PC 内で検証します。画面の映像、音声、頭の動きは、PC と、
ご自身がつないだ機器の中で処理します。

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

PC 版のネットワーク通信は、PC 内、ローカルネットワーク内（VPN などでつないだ機器を含みます）、
または直接接続したメガネとの間に限られます。

| 機能 | 通信先 | 流れるもの |
|---|---|---|
| スマホからの PC 版ライセンス登録 | ローカルネットワーク上のスマホのブラウザ | 使い切りの招待、ライセンス文字列、確認結果 |
| スマホリモコン | ローカルネットワーク上のブラウザまたは Android・iPhone アプリ | リモコン画面、操作内容、アプリの状態、スマホの名前と電池残量、ウォールを縮小した画像（ライブ表示）、スマホの動き（移動モードと VRコントローラー） |
| スマホアプリの単独 RDP の利用判定 | ローカルネットワーク上の登録済み Android・iPhone アプリ | 試用の終了日時または署名済みの購入ライセンス |
| メガネブリッジ | ローカルネットワーク上の Android 端末または iPhone のアプリ | 映像フレーム、音声、頭の動き、機器の状態と操作のメッセージ。Android では、マイクの音（オンにしたときだけ）も |
| ゲスト画面 | ローカルネットワーク上の、登録した PC | 映像フレーム、音声とウィンドウ位置、マウスとキーボードの操作、クリップボードの文字と画像、PC の名前と識別情報、ディスプレイの名前と並び、ゲストPC（画面を見せる側の PC）の状態（ロック中、スリープなど）とネットワーク アダプターの番号（MAC アドレス）、ライセンスの発行番号、メガネを使っているかどうか |
| ブラウザ拡張（タブ音声） | 同じ PC 内のループバック（`ws://127.0.0.1`） | タブの音声とタイトル（先頭 80 文字）、再生状態、ブラウザ名、ウィンドウ位置 |
| ローカル操作（Stream Deck / スクリプト） | 同じ PC 内のループバック（`ws://127.0.0.1`） | 操作コマンドとアプリの状態 |
| XREAL One 系との接続 | USB Ethernet 経由の TCP/IP で直接接続したメガネ | 頭の動きと機器制御のメッセージ |

PC のアドレスが変わっても登録済みの機器から見つけられるように、本アプリは
ローカルネットワーク上で mDNS の問い合わせと応答を行います。使う名前は PC の公開鍵から
作ったもので、PC のホスト名は含みません。ただし、Windows のコンピューター名に「_」が
あるときは、それを「-」に替えた名前にも応答します。応答に含まれるのはそのネットワークでの
PC のアドレスで、ネットワークの外には出ません。

スリープ中かもしれないゲストPC の「接続」を押すと、本アプリは、その PC を起こす合図
（Wake-on-LAN）を、ローカルネットワークのすべての機器に宛てて送ります。合図に含まれるのは、
その PC のネットワーク アダプターの番号だけです。

ゲスト画面では、マウスを別の PC へ移すと、貼り付けなくても、クリップボードの中身が
その PC へ送られます。音声とクリップボードは、ウォールを出す側の PC の設定で、ゲストPC ごとにオフにできます。

スマホリモコン、ブリッジ、ゲスト画面は、有効にしている間、ローカルネットワーク上の端末から
到達できます。信頼できるネットワークでお使いいただき、使わないときは
オフにしてください。これらをオフにしても、ゲストPC を登録した PC は、ゲストPC がまた使えるようになった
知らせを待ち受けます。ゲストPC の登録をすべて解除すると止まります。

スマホの操作、連携APKの取得、メガネブリッジ、ゲスト画面には、LAN内で認証付きの暗号化を使用します。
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
メガネから頭の動きを読み取ります。これらはメモリ上で処理し、
USB / DisplayPort でメガネへ送ります。ほかの機器へ送るのは、次の場合です。

- **メガネブリッジ** — 映像と音声を、ご自身の Android 端末または iPhone へ送ります。
- **スマホリモコンのライブ表示** — ウォールを縮小した画像を、操作しているスマホやブラウザへ送ります。
- **ゲスト画面** — ゲストPC のディスプレイをウォールに出している間、その画面とゲストPC の音声を、
  ウォールを出す側の PC へ送ります。音声は、ほかの画面だけを見ている間も、ゲストPC のロック中も送ります。
  ウォールを出す側の PC がメガネブリッジを使うと、スマホへも送られます。

**これ以外のどこかへ送信することはなく、画面と音声は、後述の記録を取ったときを除き、ディスクに書き出しません。**
頭の動きは、数値の一部が診断ログに残ります。Windows 版の VR Bridge を使う間は、頭の動き、スマホと Joy-Con の
動きと操作、左右の眼の間隔の設定（描画IPD）、メガネの機種名を、同じ PC の SteamVR に渡します。

メガネのカメラ（XREAL Eye、Nreal Light）は、「位置追跡（6DoF）」をオンにしている間だけ
使います。初期値はオフです。映像から頭の位置をメモリ上で求め、**映像をディスクに
保存したり、お使いのネットワークの外へ送信したりしません。** 「6DoFデバッグ」ウィジェットを
置くと、映像がウォールにも表示されます。メガネをスマホにつないでいるときは、スマホの中で
処理します。Android アプリは、Nreal Light をつなぐと、位置追跡がオフでもカメラの許可を求めますが、
スマホ自体のカメラは使いません。

ただし、お客様ご自身が、不具合を調べるためにコマンドや起動時の指定で記録を取ると、
お使いの PC には頭の動きを、Android 端末には、指定に応じて、画面の画像、音声、メガネのカメラの映像、
頭の動きを保存します。

マイクは、「スマホにつないだメガネのマイクを、このPCのマイクにする」をオンにしている間だけ使います。そのとき、メガネの
マイク（マイクの無いメガネでは Android 端末のマイク）の音を、Android 端末からローカルネットワーク
経由でお使いのPCへ送り、PCの VB-CABLE へ渡します。選んだアプリがそれをマイクとして使えます。
音はメモリ上で処理され、Spatial Wall が**ディスクへ書き出したり、それ以外のどこかへ送信したり
することはありません。** 送っている間は、Android がマイクを使用中と表示します。

移動モードの間は、近くに置いたスマホ、Joy-Con、Proコントローラーの動き（回転と加速度）を読み取り、乗り物が動いても
ウォールの位置を保つために使います。メガネを PC につないでいるときは、スマホの動きをローカルネットワーク
経由でお使いのPCへ送ります。コントローラーの動きは、Bluetooth でPCへ届きます。動きはメモリ上で処理され、
**ディスクへ書き出したり、それ以外のどこかへ送信したりすることはありません。** ただし、止まっているコントローラーの
センサーの値と、スマホやコントローラーを動かした時刻などは保存します（後述）。移動モードは、位置情報を使いません。

「コントローラーで操作」をオンにしている間は、PC に接続した Joy-Con、Proコントローラーのボタンとスティックを読み取り、
ウォールとカーソルの操作に使います。移動モードの間は、どれを手に持っているかを見分けるためにも使います。
Windows 版では、Joy-Con の動き（回転と加速度）も読み取り、VR Bridge を使う間の左右の手の向きに使います。
メガネをスマホにつないでいるときは、スティックを倒した向きと量を、そのスマホへ送ります。
どのボタンを押したかと、手の向きに使う動きは保存しません。

アプリの音をウィンドウの位置から鳴らし、見えない画面にあるウィンドウを見える画面へ移すために、
OS のウィンドウ一覧（ウィンドウ名とプロセス名を含みます）を読み取ります。これらの名前は
メモリ上で使い、外部へ送信しません。音を取り込んだアプリの名前は、診断ログに残ることがあります。

### コンピューターに保存されるデータ

| 保存場所 | 保存内容 |
|---|---|
| `%APPDATA%\nyan-real\`（Windows。Linux / macOS では各 OS のユーザー設定ディレクトリ） | 設定（一つ前の内容も `settings.json.bak` に残ります）。ゲスト画面を使うと、ウォールを出す側の PC にはゲストPC の識別情報とディスプレイの名前・大きさ・並びが、ゲストPC にはウォールを出す側の PC の識別情報とアドレスが残ります |
| 同じディレクトリの `purchase-license.bin` | 登録したライセンス |
| 同じディレクトリの `travel_rests.json` | 移動モードで使ったコントローラーの、止まっているときのジャイロセンサーの値（8 つまで）。次に早く始めるために使います。どのコントローラーの値かは記録しません |
| 同じディレクトリの `xreal_calib_*.json`、`maghard_*.json` など | メガネごとの工場較正値の写し、センサーの較正値、明るさなどの値。ファイル名にメガネのシリアル番号を含みます |
| 同じディレクトリの `perf` フォルダー | 「性能テスト」の結果（新しい 20 件）。PC とメガネの機種と、測った値です。macOS では、動いていたアプリの名前も含むことがあります |
| 同じディレクトリの `logs` フォルダー | 診断ログ（新しい 20 回分を残し、古い物は自動で消します） |
| アプリの保護されたリモコン登録領域（Linux では、本人のアカウントだけが読めるファイルで、暗号化はしません） | PCの秘密鍵、登録端末の名前・権限・最後に接続した時刻・資格の検証用ハッシュ。登録したゲストPC ごとに、名前・識別情報・アドレス・ネットワーク アダプターの番号・接続用の資格 |
| OS の資格情報の保管場所（Linux では `/var/lib/spatial-wall/trial/`） | 試用を始めた時刻と、試用中に最後に使った時刻 |

ログには、問題を調べられるように、アプリと接続中のメガネの動作（機種、
ファームウェア版数、取り込み・描画・センサーの診断情報）が記録されます。
音を取り込んだアプリの名前、ディスプレイと音声機器の名前、メガネのシリアル番号、この PC と
ゲスト画面でつないだ PC の識別情報、フォルダーの場所（ユーザー名を含むことがあります）も
記録されることがあります。頭の動きの数値の一部も残ります。「デバッグログ」をオンにすると、
この数値が増え、位置追跡（6DoF）がオンの間は、数秒おきの頭の位置も含みます。移動モードを使うと、
その始まりと終わり、スマホやコントローラーを持ち上げた・置いた時刻、コントローラーの種類と、
止まっているときのジャイロセンサーの値も記録されます。コントローラーを接続すると、その種類と時刻、
通信の回数と遅れがログに残ります。
Linux では、同じ内容がシステムのログ（journald）にも残ります。ログはコンピューターの中に
留まり、お客様ご自身がサポート依頼に添付した場合に限り、外部へ渡ります。

「詳細」の「設定を既定値に戻す」で、設定は初期状態に戻ります。
登録したスマホと PC、ライセンス、ログなど、ほかのデータは残ります。登録は、
スマホリモコンとゲスト画面の設定で解除できます。アンインストールしても、
上の表のデータは残ります。

### 接続したメガネ

USB 経由で、メガネが報告する情報（機種、シリアル番号、ファームウェア版数、温度、
センサー値、デバイスに保存された工場較正値）を読み取ります。これらは正しく描画する
ために使用します。一部はアプリ内に表示し、一部はお使いの PC に保存します。
お使いのネットワークの外へ送信することはありません。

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

登録情報はバックアップ・端末移行されません。アプリの削除、登録情報の削除、暗号鍵の
喪失後は再登録が必要です。資格情報は診断ログやリモコンの WebView へ渡しません。
接続先は1件ずつ削除できます。「保存済み接続先をすべて削除」は、全登録情報と暗号鍵を削除します。

### iPhoneアプリ

Spatial Wallは、利用者が選んだコンピューターにiPhoneを接続します。開発者が運営するアカウントや中継サービスはなく、広告・解析用のSDKも使用しません。画面、音声、入力、認証情報、頭や端末の動きは、これらの接続を通じて開発者に送られることはありません。

リモコン用の招待をアプリで直接開くと、ローカルネットワーク内でペアリングします。Safariで開くと、ブラウザは `support.nyanreal.jp` からリモコンのページを取得します。配信元のGitHub Pagesには接続元のIPアドレスやブラウザのヘッダーが届きます。サイトへのリクエストには招待やPCのローカルアドレスは含まれません。

試用期限の通知で［このスマホで登録］を選ぶと、接続中のPCからこのiPhoneに使い捨てのリンクが届きます。確認後にブラウザが `support.nyanreal.jp` から登録ページを取得します。GitHub Pagesへのリクエストに招待、PCのアドレス、証明書の指紋、画像、ライセンスは含まれません。ブラウザは暗号化したローカル通信でPCにライセンスを直接送ります。PCで発行番号を確認し、登録を確定してください。

リモートデスクトップを単独で利用できるか確認するため、登録したPCから試用の終了日時または署名済みの購入ライセンスを暗号化したローカル接続で受け取り、このiPhone専用のキーチェーンに保存します。

Spatial WallのPCを登録すると、iPhoneはローカルネットワークでそのPCに接続します。キーボードやポインターなどの操作をPCに送り、PCから画面や再生音声を受け取ります。メガネを使う場合、iPhoneをVRコントローラーにする場合、移動モードを使う場合は、機器の状態や姿勢、動きをPCに送ることもあります。別売のXREAL Eyeを使うと、頭の位置を求めるため、周囲の映像をiPhone内で処理します。

リモートデスクトップ（RDP）では、選んだWindows PCと、設定した場合はRD Gatewayに、それぞれのログインに必要な認証情報を送ります。接続先のPCには操作が届き、画面と再生音声が返ります。Gatewayはインターネット上にある場合があります。iPhoneのマイク、カメラ、ファイル、クリップボードをリモートデスクトップに転送する機能はありません。

登録済みPCの識別情報とアクセス資格は、このiPhone専用のキーチェーンに保存します。RDPの接続先、Gateway、証明書の指紋、保存を選んだパスワードには別の端末専用キーチェーン項目を使い、Face ID、Touch IDまたは端末のパスコードで保護します。アプリが受け取るのは認証結果です。登録前に保存したアドレス、表示・入力設定、ウォール配置、メガネの較正値は端末内に保存します。不要な接続先はiPhoneの各一覧から削除できます。Spatial WallのPC側でもiPhoneの登録を取り消せます。保存したRDP接続をアプリ内でまとめて消去することもできます。

診断情報には端末・ソフトウェアの版、接続情報、最近の動作が含まれることがあります。「コピー」を選ぶとレポートをクリップボードに置きます。内容を確認し、共有するかを選べます。ベータテスト中は、AppleのTestFlightから開発者にインストール状況、機種、利用状況、クラッシュ情報が共有されます。フィードバックを送ると、入力したコメントや添付したスクリーンショットも開発者に届きます。メール招待では、招待先のメールアドレスが開発者に表示されます。詳しくはAppleの[TestFlightとプライバシー](https://www.apple.com/jp/legal/privacy/data/ja/test-flight/)をご覧ください。

データに関するお問い合わせやご依頼は、開発者の info@8796.jp へお送りください。

### お問い合わせ

8796n <info@8796.jp> —
https://github.com/8796n/nyan-real-support/issues
