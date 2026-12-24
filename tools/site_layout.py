"""Shared navigation, theme and metadata for all nyan Real support pages."""
from __future__ import annotations

from functools import lru_cache
from hashlib import sha256
from html import escape
from pathlib import Path
from string import Template

from wall_icons import icon

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
SITE_URL = "https://support.nyanreal.jp"
LAYOUT = Template((SRC / "layout.html").read_text(encoding="utf-8"))


def version(text):
    return sha256(text.encode("utf-8")).hexdigest()[:10]


@lru_cache(maxsize=None)
def asset_version(name):
    return version((ROOT / "assets" / name).read_text(encoding="utf-8"))


def link(url, text):
    return f'<a href="{escape(url)}">{escape(text)}</a>'


def hub(lang):
    return "/en/" if lang == "en" else "/"


def product_url(product, lang):
    return "/" + product["key"] + hub(lang)


def render_page(*, lang, path, alternate, title, description, products, main, links,
                stylesheet, meta=None, scripts=(), before="", after="", credit=""):
    def t(ja, en):
        return ja if lang == "ja" else en

    meta = meta or {}
    other = t("en", "ja")
    menu = [(hub(lang), t("すべての製品", "All products"))]
    menu += [(product_url(p, lang), p["title"]) for p in products]
    assets = [("site.js", asset_version("site.js")), *scripts]
    return LAYOUT.substitute(
        lang=lang, hub=hub(lang), title=escape(title), description=escape(description),
        canonical=SITE_URL + path, other=other, alternate=alternate, switch=t("English", "日本語"),
        og_title=escape(meta.get("og_title", title)), og_description=escape(meta.get("og_description", description)),
        og_image=escape(meta.get("og_image", SITE_URL + "/assets/app-icon.png")),
        card="summary_large_image" if "og_image" in meta else "summary",
        styles="\n  ".join(f'<link rel="stylesheet" href="/assets/{name}?v={asset_version(name)}">'
                             for name in ("site.css", stylesheet)),
        scripts="\n  ".join(f'<script src="/assets/{name}?v={hash_}" defer></script>' for name, hash_ in assets),
        skip=t("本文へ移動", "Skip to content"), tools=t("サポートメニュー", "Support menu"),
        products=t("製品一覧", "Products"), down=icon("down", 15), globe=icon("globe", 17),
        menu="".join(link(url, name) for url, name in menu),
        dark=t("ダークモード", "Dark mode"), moon=icon("moon"), sun=icon("sun"),
        before="\n        " + before if before else "", after="\n        " + after if after else "",
        main=main, resources=t("関連情報", "Resources"),
        links="".join(link(url, name) for url, name in links), credit=escape(credit),
    )
