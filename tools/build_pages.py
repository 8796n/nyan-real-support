#!/usr/bin/env python3
"""src/pages/ と Spatial Wall の同期原稿から公開 HTML を生成する。

    python tools/build_pages.py          # 生成する
    python tools/build_pages.py --check  # 生成物と、公開するリモコン入口が現行版だけかを確認する

src/pages/<出力パス> が <出力パス> になる。ページの先頭に `キー: 値` を並べ、`---` の行の
後ろへ <main> 要素を書く。head・ナビ・言語切替・フッター・CSSのキャッシュ版数は生成器が作る。
本文中の <!-- product-cards --> はトップの製品カードに置き換わる。

製品を足すときは src/products.json にグループとアイコンを含めて1件足し、src/pages/<key>/index.html と
src/pages/<key>/en/index.html を作る。ナビ・トップの製品カード・フッターは全ページへ反映される。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from html import escape, unescape
from pathlib import Path

import wall_pages
from site_layout import ROOT, SRC, SITE_URL, hub, link, product_url, render_page
from wall_icons import icon

REQUIRED = {"title", "description", "alt"}
OPTIONAL = {"og_title", "og_description", "og_image"}
GROUPS = {
	"apps": {"ja": "アプリ", "en": "Apps"},
	"web": {"ja": "Webツール", "en": "Web tools"},
	"tools": {"ja": "関連ツール", "en": "Related tools"},
}


def read_page(path: Path) -> tuple[dict[str, str], str]:
	text = path.read_text(encoding="utf-8").replace("\r\n", "\n")
	header, sep, content = text.partition("\n---\n")
	if not sep:
		raise SystemExit(f"`---` の区切りがありません: {path.relative_to(ROOT)}")
	meta = {}
	for line in header.splitlines():
		key, _, value = line.partition(":")
		meta[key.strip()] = value.strip()
	unknown = meta.keys() - REQUIRED - OPTIONAL
	missing = REQUIRED - meta.keys()
	if unknown or missing:
		raise SystemExit(f"{path.relative_to(ROOT)}: 不明なキー {sorted(unknown)} / 不足 {sorted(missing)}")
	return meta, content.strip("\n")


def product_cards(products: list[dict], lang: str) -> str:
	groups = {key: [] for key in GROUPS}
	for item in products:
		key = item["key"]
		groups[item["group"]].append(
			f'<a class="product-card" href="{product_url(item, lang)}">'
			f'<span class="symbol {key}">{icon(item["icon"], 27)}</span>'
			f'<div><h3>{escape(item["title"])}</h3><div class="tag">{escape(item["tag"][lang])}</div></div>'
			f'{icon("arrow")}<p>{escape(item["summary"][lang])}</p></a>'
		)
	return "\n".join(
		f'<section class="{key}"><h2>{GROUPS[key][lang]}</h2><div class="cards">{"".join(cards)}</div></section>'
		for key, cards in groups.items() if cards
	)


def render(source: Path, products: list[dict]) -> str:
	out = source.relative_to(SRC / "pages")
	lang = "en" if "en" in out.parts[:-1] else "ja"
	path = "/" + out.as_posix().removesuffix("index.html")
	meta, content = read_page(source)
	other = "ja" if lang == "en" else "en"
	if path == hub(lang):
		alternate = hub(other)
		content = content.replace("<!-- product-cards -->", product_cards(products, lang))
		content = content.replace("<!-- illustration -->", (SRC / "hub.svg").read_text(encoding="utf-8"))
		links = [(product_url(p, lang), p["nav"]) for p in products]
	else:
		product = next(p for p in products if p["key"] == out.parts[0])
		alternate = product_url(product, other)
		links = [(hub(lang), "すべての製品" if lang == "ja" else "All products")]
		links += [(url, name) for name, url in product.get("footer", {}).get(lang, [])]
		if product.get("repo"):
			links.append((product["repo"], product["nav"] + " · GitHub"))
		if "<!-- contents -->" in content:
			headings = re.findall(r'<h2 id="([a-z0-9-]+)">([^<]+)</h2>', content)
			title = "目的から探す" if lang == "ja" else "Browse by task"
			items = "".join(link("#" + anchor, unescape(text)) for anchor, text in headings)
			nav = f'<nav class="contents" aria-label="{title}"><h2>{title}</h2>{items}</nav>'
			content = content.replace("<!-- contents -->", nav)

	if alternate != "/" + meta["alt"]:
		raise SystemExit(f"{out}: 言語の切り替え先は {alternate} です。")
	return render_page(
		lang=lang, path=path, alternate=alternate, title=meta["title"],
		description=meta["description"], products=products, main=content.strip(), links=links,
		stylesheet="products.css", meta=meta,
	)


def steamvr_redirect(lang: str) -> str:
	"""Keep old bookmarks working on GitHub Pages, including without JavaScript."""
	dest = wall_pages.route(lang, "manual#steamvr")
	title = "Spatial Wall で SteamVR を使う" if lang == "ja" else "Use SteamVR with Spatial Wall"
	return f"""<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <link rel="canonical" href="{SITE_URL}{dest}">
  <meta http-equiv="refresh" content="0; url={dest}">
  <title>{title}</title>
</head>
<body><main><a href="{dest}">{title}</a></main></body>
</html>
"""


def main() -> int:
	sys.stdout.reconfigure(encoding="utf-8", errors="replace")
	parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
	parser.add_argument("--check", action="store_true", help="差分を報告するだけで書き込まない")
	parser.add_argument("--spatial-wall-only", action="store_true", help="本体から同期した記事と検索索引だけを処理する")
	args = parser.parse_args()

	products = json.loads((SRC / "products.json").read_text(encoding="utf-8"))

	# The fixed set of Wall URLs and search indexes belongs exclusively to wall_pages.
	output = wall_pages.generated(products)
	if (SRC / "pages/spatial-wall").exists() and any((SRC / "pages/spatial-wall").rglob("*.html")):
		raise SystemExit("Spatial Wall の記事は src/spatial-wall/ から生成します。旧原稿が残っています。")
	if not args.spatial_wall_only:
		output["vr-bridge/index.html"] = steamvr_redirect("ja")
		output["vr-bridge/en/index.html"] = steamvr_redirect("en")
		for source in sorted((SRC / "pages").rglob("*.html")):
			path = source.relative_to(SRC / "pages").as_posix()
			if path in output or not path.endswith("index.html"):
				raise SystemExit(f"出力先が不正です: {path}")
			output[path] = render(source, products)
		for lang in ("ja", "en"):
			for url in [hub(lang), *(product_url(p, lang) for p in products)]:
				if url.lstrip("/") + "index.html" not in output:
					raise SystemExit(f"製品メニューに対応するページがありません: {url}")
	stale = []
	for path, html in output.items():
		target = ROOT / path
		if target.resolve() != target:
			raise SystemExit(f"リンクを経由した書き込み先です: {path}")
		current = target.read_text(encoding="utf-8").replace("\r\n", "\n") if target.is_file() else None
		if current == html:
			continue
		stale.append(target)
		if not args.check:
			target.parent.mkdir(parents=True, exist_ok=True)
			target.write_bytes(html.encode("utf-8"))
			print(f"生成: {target.relative_to(ROOT).as_posix()}")

	if args.check:
		for target in stale:
			print(f"NG: {target.relative_to(ROOT).as_posix()} が src/ と一致しません。python tools/build_pages.py を実行してください。")
		if stale:
			return 1
		if args.spatial_wall_only:
			print("OK: Spatial Wall の生成物は最新です。")
			return 0
		remote = ROOT / "spatial-wall/remote"
		release = json.loads((remote / "loader-manifest.json").read_text(encoding="utf-8"))["release"]
		assets = list((remote / "assets").iterdir())
		if len(assets) != 1 or assets[0].name != release or not assets[0].is_dir():
			print(f"NG: spatial-wall/remote/assets/ には現行版 {release} のディレクトリだけを配置してください。")
			return 1
		print("OK: 生成物は最新です。")
	elif not stale:
		print("最新: 生成物に変更はありません。")
	return 0


if __name__ == "__main__":
	raise SystemExit(main())
