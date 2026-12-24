"""Render the Spatial Wall pages from the approved JA/EN article bundles."""
from __future__ import annotations

from html import escape
from html.parser import HTMLParser
import json
import re

from site_layout import SITE_URL, SRC, asset_version, link, render_page, version
from wall_icons import icon
from wall_releases import download_page, history, load_catalog

WALL = "/spatial-wall/"
ART = (SRC / "wall.svg").read_text(encoding="utf-8")

# Sales open separately from downloads. Keep this notice out of the offline manual.
PURCHASE_NOTICE = {
    "ja": "<strong>ライセンスの販売はまだ始まっていません。</strong>販売開始時に、こちらで価格と BOOTH の購入先をご案内します。",
    "en": "<strong>Spatial Wall licenses aren’t available for purchase yet.</strong> "
          "When sales begin, we’ll post the price and a link to the BOOTH listing here.",
}

TASKS = {
    "compatibility": ("対応メガネ・動作要件・接続方法", "Glasses, system requirements and ports"),
    "setup": ("インストールからメガネの接続まで", "Install the app and connect your glasses"),
    "trial": ("14日間の試用とライセンス登録", "Start a 14-day trial or register a license"),
    "features": ("画面の追加・音声・スマホ操作", "Displays, sound and phone controls"),
    "troubleshoot": ("映らない・追従しない・音が出ない", "Fix display, tracking and audio issues"),
    "contact": ("使い方の質問・不具合・注文の相談", "Technical questions and order help"),
}
FAQ = {
    "no-picture": ("メガネに何も映らないときは？", "Why is there no picture in my glasses?"),
    "virtual-display": ("仮想ディスプレイを追加するには？", "How do I add a virtual display?"),
    "manual#steamvr": ("SteamVRでメガネを使うには？", "How do I use my glasses with SteamVR?"),
    "qr": ("QRコードはどこで使う？", "Which QR code should I use?"),
    "trial#register": ("購入したライセンスを登録するには？", "How do I register a purchased license?"),
    "troubleshoot#tracking": ("頭を動かしても画面がついてくるのはなぜ？", "Why does the screen move with my head?"),
}
# Synonyms supplement the visible titles. No search query is sent off the page.
ALIASES = {
    "devices": "対応メガネ 対応機種 型番 検証状況 60 Hz glasses model compatibility",
    "no-picture": "真っ黒 黒い 画面が映らない 画面が出ない 映像が出ない 何も見えない メガネが検出されない "
                  "表示する画面なし 未接続 デスクトップが消えた メガネだけ 画面が真っ暗 black screen blank screen "
                  "no picture no image only display glasses not detected",
    "virtual-display": "仮想画面 画面を増やしたい 仮想ディスプレイ 画面の追加 モニターを増やす ドライバー VDD ParsecVDisplay virtual display monitor",
    "qr": "QRコードが使えない 招待 読めない 表示されない 接続できない スマホからの操作を受け付ける スマホリモコン "
          "登録 ペアリング QR code pairing phone remote Accept remote control from a phone iPhone Android TestFlight",
    "troubleshoot#tracking": "追従しない 頭の動き 3DoF センサー 固定される センターに移動 motion head tracking recenter",
    "troubleshoot#audio": "音が出ない 音が二重 音声の出力先 無音 no sound no audio echo mute",
    "troubleshoot#cursor": "マウス カーソルが消えた 見えない mouse cursor lost missing",
    "troubleshoot#startup": "起動できない アプリが開かない 起動しない can't start won't open cannot launch",
    "compatibility": "動作環境 対応環境 USB-C HDMI Windows macOS Mac Intel Apple Silicon GNOME Wayland Linux Raspberry Pi labwc supported glasses",
    "setup": "インストール 初回起動 設定 許可 画面収録 初めて Windows macOS Linux Raspberry Pi install setup permissions screen recording",
    "trial#purchase": "購入先 販売状況 価格 料金 値段 買い切り BOOTH buy purchase availability price pricing cost",
    "trial": "試用 開始 14日 購入済みライセンスを登録する 購入登録 QR 画像 PNG register a purchased license",
    "features#displays": "配置 画面 並べ替え 距離 Display Wall layout arrange screens",
    "features#audio": "音声 音の方向 拡張機能 Chrome Edge Audio Wall extension labwc パッチ patch",
    "features#phone": "スマホ リモートデスクトップ メガネブリッジ RDP Android iPhone glasses bridge phone",
    "manual#steamvr": "VR Bridge SteamVR Steam VR VRブリッジ SteamVRで遊びたい headset Full-SBS",
    "features#controls": "ボタン 操作 ショートカット 視点ポインタ Stream Deck pointer",
    "features": "使い方 機能 how to",
    "download": "ファイル ダウンロード 更新 版 入手 インストーラー 配布 deb release installer update download",
    "download#macos": "Mac DMG Apple Silicon arm64 Intel x86_64 ディスクイメージ disk image ダウンロード download",
    "download#windows": "Windows ZIP EXE ポータブル portable ダウンロード download",
    "download#updates": "更新履歴 リリースノート 変更点 release notes changelog",
    "download#pi": "Raspberry Pi 配布保留 OS 不具合 Pi release on hold",
    "contact": "問い合わせ用情報をコピー バージョン情報 不具合 質問 購入前 報告 copy support information help GitHub Issues",
    "contact#orders": "注文 再送 ライセンスが届かない 未着 shop order BOOTH resend",
}
OS = {"all": ("すべて", "All"), "windows": ("Windows", "Windows"), "macos": ("macOS", "macOS"),
      "gnome": ("Linux · GNOME", "Linux · GNOME"), "pi": ("Raspberry Pi", "Raspberry Pi")}



PAGES = ("index", *TASKS, "devices", "download", "no-picture", "virtual-display", "qr", "manual")


def route(lang, target):
    key, _, fragment = target.partition("#")
    if key not in PAGES:
        raise ValueError(f"Unknown article: {key}")
    root = WALL + ("en/" if lang == "en" else "")
    if key == "manual":
        url = WALL + f"manual/{lang}/"
    elif key == "index":
        url = root
    else:
        url = root + ("guide" if key == "setup" else key) + "/"
    return url + ("#" + fragment if fragment else "")


class SearchText(HTMLParser):
    """Index visible text, with one destination per manual chapter."""
    def __init__(self, articles):
        super().__init__()
        self.text = {}
        for topic, page in articles.items():
            self.topic = topic
            self.chapter = self.key = topic
            self.feed(page["body"])
        self.close()

    def handle_starttag(self, tag, attrs):
        if self.topic == "manual" and tag == "h3":
            section = "manual#" + dict(attrs)["id"]
            self.key = section if section in ALIASES else self.chapter
        elif self.topic == "manual" and tag == "h2":
            self.chapter = self.key = "manual#" + dict(attrs)["id"]
        elif self.topic == "trial" and tag == "h2":
            self.key = "trial#purchase" if dict(attrs).get("id") == "purchase" else "trial"
        elif self.topic == "download" and tag == "h2" and dict(attrs).get("id") == "updates":
            self.key = "download#updates"

    def handle_data(self, data):
        self.text.setdefault(self.key, []).append(data)

    def script(self):
        data = {k: " ".join("".join(v).split()) for k, v in self.text.items()}
        return "const articleText = " + json.dumps(data, ensure_ascii=False) + ";\n"


class Site:
    def __init__(self, lang, bundle, products, releases):
        self.lang = lang
        self.other = "en" if lang == "ja" else "ja"
        self.products = products
        self.version = bundle["version"]
        self.pages = bundle["articles"]
        if bundle["format"] != 1 or bundle["language"] != lang or set(self.pages) != set(PAGES) - {"index"}:
            raise ValueError(f"Invalid Spatial Wall article bundle: {lang}")
        download = self.pages["download"]
        download["body"] = download_page(download["body"], releases, lang)
        trial = self.pages["trial"]
        trial["body"], count = re.subn(r'(<h2 id="purchase">.*?</h2>)',
                                       lambda m: f'{m[1]}\n<p>{PURCHASE_NOTICE[lang]}</p>', trial["body"])
        if count != 1:
            raise ValueError(f"Expected one purchase heading in {lang}/trial")
        self.labels = {k: v["title"] for k, v in self.pages.items()}
        for topic, a in self.pages.items():
            self.labels.update({topic + "#" + k: title for k, title in a["headings"].items()})
        index = SearchText(self.pages)
        self.script = index.script()
        self.aliases = dict(ALIASES)
        self.aliases["devices"] += " " + " ".join(self.pages["devices"]["models"])
        for key in index.text:
            self.aliases.setdefault(key, "")
        self.manual = route(lang, "manual")
        self.top = self.t("Spatial Wall サポート", "Spatial Wall Support")
        self.browse = self.t("目的から探す", "Browse by task")

    def t(self, ja, en):
        return ja if self.lang == "ja" else en

    def href(self, key):
        return route(self.lang, key)

    def body(self, key):
        def rewrite(match):
            page, fragment = match.groups()
            target = page + (fragment or "")
            if target not in self.labels:
                raise ValueError(f"{key}: link to missing article or section: {target}")
            return f'href="{self.href(target)}"'

        return re.sub(r'href="([a-z-]+)\.html(#[a-z0-9_-]+)?"', rewrite, self.pages[key]["body"])

    def search(self):
        t = self.t
        title = t("サポートを検索", "Search support")
        hint = t("症状・機種名・設定名で検索", "Search symptoms, models or settings")
        empty = t("該当する記事がありません。別の言葉で検索するか、目的から探してください。",
                  "No results. Try another term or browse by task.")
        rows = "".join(
            f'<a href="{self.href(key)}" data-topic="{escape(key)}" data-terms="{escape(terms)}">{escape(self.labels[key])}{icon("next", 16)}</a>'
            for key, terms in self.aliases.items()
        )
        return f"""<div class="search" role="search" hidden>
          <div class="field">{icon("search", 23)}
            <input type="search" placeholder="{hint}" aria-label="{title}" autocomplete="off"
                   spellcheck="false" aria-controls="matches" aria-keyshortcuts="/">
            <kbd aria-hidden="true">/</kbd>
          </div>
          <div id="matches" hidden>
            <div role="status" data-empty="{empty}"></div>
            <div class="hits">{rows}</div>
          </div>
        </div>"""

    def home(self):
        t = self.t
        cards = "".join(
            f'<a class="task" id="{("support" if key == "contact" else key)}" href="{self.href(key)}"><span>{icon(key, 26)}</span>'
            f'<h3>{escape(self.labels[key])}</h3><p>{t(*text)}</p>{icon("arrow")}</a>'
            for key, text in TASKS.items()
        )
        faq = "".join(f'<a href="{self.href(key)}"><span>Q</span>{t(*text)}{icon("next", 17)}</a>'
                      for key, text in FAQ.items())
        return f"""<div class="hero">
          <div class="wrap">
            <div class="intro">
              <h1 id="support-title">Spatial Wall</h1>
              <p>{t("何をお手伝いしましょうか？", "How can we help?")}</p>
              {self.search()}
            </div>
            {ART}
          </div>
        </div>
        <div class="wrap home">
          <section id="platforms"><h2>{self.browse}</h2><div class="tasks">{cards}</div></section>
          <section><h2>{t("よくある質問", "Frequently asked questions")}</h2><div class="faq">{faq}</div></section>
        </div>"""

    def article(self, page):
        t = self.t
        text = self.body(page)
        manual = page == "manual"
        if manual:
            text = text.replace("</h1>", f'</h1><details class="contents"><summary>{t("目次", "Contents")}</summary>'
                                + self.pages[page]["toc"] + '</details>', 1)
        else:
            text = "<h1>" + escape(self.labels[page]) + "</h1>" + text
        if page == "devices" and self.lang == "ja":
            text = '<a id="english" lang="en" href="/spatial-wall/en/devices/">Supported glasses in English →</a>' + text
        if 'data-os="' in text:
            options = "".join(f'<button type="button" data-pick="{k}">{t(*v)}</button>' for k, v in OS.items())
            switch = (f'<div id="environment" hidden role="group" aria-label="{t("お使いのOS", "Your OS")}">'
                      f'{options}</div>')
            text = text.replace('<section data-os="windows"', switch + '<section data-os="windows"', 1)
        parent = {"no-picture": "troubleshoot", "virtual-display": "features", "qr": "features", "devices": "compatibility", "download": "setup"}.get(page, page)
        menu = "".join(
            f'<a href="{self.href(key)}" {"aria-current=location" if key == parent else ""}>'
            f'{icon(key)}{escape(self.labels[key])}</a>' for key in TASKS
        )
        title = escape(self.labels[page])
        return f"""<div class="wrap article-head">
          <nav aria-label="{t("現在地", "Breadcrumbs")}">{link(self.href("index"), self.top)}
            {icon("next", 15)}<span aria-current="page">{title}</span></nav>
          {self.search()}
        </div>
        <div class="wrap columns">
          <nav class="sidenav" aria-label="{self.browse}"><h2>{self.browse}</h2>{menu}</nav>
          <article class="{'manual-body' if manual else 'topic'}">{text}
            <a class="back" href="{self.href('index')}">{icon("arrow", 18)}{self.top}</a>
          </article>
        </div>"""

    def render(self, page):
        t = self.t
        home = page == "index"
        links = [
            (self.manual, t("マニュアル", "Manual")),
            (self.href("devices"), t("対応メガネ", "Supported glasses")),
            (self.href("download#updates"), t("更新履歴", "Release notes")),
            (self.manual + "#tested-configurations-and-known-limitations", t("既知の問題", "Known issues")),
            (self.href("contact"), t("お問い合わせ", "Contact support")),
            (WALL + "legal/PRIVACY.md", t("プライバシー", "Privacy")),
            (WALL + f"legal/EULA.{self.lang}.txt", t("使用許諾契約", "License agreement")),
            (WALL + "legal/THIRD_PARTY_LICENSES.txt", t("第三者ライセンス", "Third-party licenses")),
        ]
        title = self.top if home else self.labels[page] + " · Spatial Wall"
        description = title + t("。対応環境、セットアップ、試用と購入登録、困ったときの解決方法。",
                                ". Compatibility, setup, trial and registration, and troubleshooting.")
        manual = f'<a class="manual" href="{self.manual}">{icon("book", 18)}{t("マニュアル", "Manual")}</a>'
        download = (f'<a href="{self.href("download")}" class="download">{icon("download", 17)}'
                    f'{t("ダウンロード案内", "Downloads")}</a>')
        content = self.home() if home else self.article(page)
        return render_page(
            lang=self.lang, path=self.href(page), alternate=route(self.other, page),
            title=title + " · nyan Real Support", description=description,
            meta={"og_title": title, "og_image": SITE_URL + "/assets/og.png"},
            products=self.products, main=f'<main id="main">{content}</main>', links=links,
            stylesheet="spatial-wall.css", before=manual, after=download,
            scripts=[(f"spatial-wall-search-{self.lang}.js", version(self.script)),
                     ("spatial-wall.js", asset_version("spatial-wall.js"))],
            credit=t("文書の対象版 ", "Documentation for ") + self.version,
        )


def generated(products):
    editions = {}
    releases = history(load_catalog())
    for lang in ("ja", "en"):
        source = SRC / "spatial-wall" / (lang + ".json")
        editions[lang] = Site(lang, json.loads(source.read_text(encoding="utf-8")), products, releases)
    ja, en = editions.values()
    if ja.version != en.version or ja.labels.keys() != en.labels.keys():
        raise ValueError("日英で対象版または記事・見出しIDが一致しません")
    files = {}
    for lang, edition in editions.items():
        for page in PAGES:
            files[edition.href(page).lstrip("/") + "index.html"] = edition.render(page)
        files[f"assets/spatial-wall-search-{lang}.js"] = edition.script
    return files
