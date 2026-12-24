"""Validated Spatial Wall downloads and release history. No network access during builds."""
from __future__ import annotations

from datetime import date
from html import escape
import json
from pathlib import Path
import re

CATALOG = Path(__file__).resolve().parents[1] / "src/releases.json"
REPO = "8796n/nyan-real-support"
DOWNLOAD = f"https://github.com/{REPO}/releases/download"
# Pi stays off the list until the Raspberry Pi OS display fixes are verified.
TARGETS = {
    "windows": ("windows", "Windows x64"),
    "macos-arm64": ("macos", "Mac · Apple Silicon"),
    "macos-x86_64": ("macos", "Mac · Intel"),
    "gnome-amd64": ("gnome", "GNOME · amd64"),
}
LANGS = ("ja", "en")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def tag(version):
    require(isinstance(version, str) and re.fullmatch(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}", version),
            "Expected a stable X.Y.Z version")
    return "spatial-wall-v" + version


def validate_package(version, package):
    require(isinstance(package, dict) and set(package) == {"target", "assets"}, "Invalid package")
    target = package["target"]
    require(target in TARGETS, "Unsupported platform or CPU")
    prefix = "nyan-real-spatial-wall-" + version
    if target == "windows":
        patterns = [re.escape(prefix + suffix) for suffix in ("-windows-x64-installer.exe", "-portable-x64.zip")]
        signing = {"signed", "unsigned"}
    elif target.startswith("macos-"):
        patterns = [re.escape(f"{prefix}-{target}.zip")]
        signing = {"notarized"}
    else:
        patterns = [rf"spatial-wall_{re.escape(version)}-[1-9][0-9]*gnome1_amd64\.deb"]
        signing = {"none"}
    assets = package["assets"]
    require(isinstance(assets, list) and len(assets) == len(patterns), f"Missing or extra files for {target}")
    for asset, pattern in zip(assets, patterns):
        require(isinstance(asset, dict) and set(asset) == {"name", "size", "sha256", "signing"}, "Invalid asset fields")
        require(re.fullmatch(pattern, asset["name"]), f"Unexpected asset for {target}")
        require(type(asset["size"]) is int and asset["size"] > 0, "Invalid byte count")
        require(re.fullmatch("[0-9a-f]{64}", asset["sha256"]), "Invalid SHA-256")
        require(asset["signing"] in signing, f"Invalid signing status for {target}")


def bilingual(text):
    require(isinstance(text, dict) and set(text) == set(LANGS), "Both Japanese and English are required")
    for s in text.values():
        require(isinstance(s, str) and s.strip() and not re.search(
            r"[\r\n<>]|https?://|codex:|file:|[a-zA-Z]:\\|(?:^|\s)@[a-zA-Z0-9_]|[A-Za-z0-9_-]{100,}", s),
            "Use a single line of public plain text in each language")


def validate_release(entry, *, published):
    fields = {"version", "tag", "changes", "packages"}
    if published:
        fields.update(("date", "withdrawn"))
    require(isinstance(entry, dict) and set(entry) == fields, "Unexpected or missing release fields")
    version = entry["version"]
    require(entry["tag"] == tag(version), "Version and product tag differ")
    require(isinstance(entry["changes"], list) and entry["changes"], "Missing release notes")
    for item in entry["changes"]:
        bilingual(item)
    packages = entry["packages"]
    require(isinstance(packages, list) and packages, "No packages")
    targets = set()
    for package in packages:
        validate_package(version, package)
        require(package["target"] not in targets, "Duplicate target")
        targets.add(package["target"])
    if published:
        require(date.fromisoformat(entry["date"]).isoformat() == entry["date"], "Invalid publication date")
        require(isinstance(entry["withdrawn"], dict) and entry["withdrawn"].keys() <= targets, "Unknown withdrawal")
        for reason in entry["withdrawn"].values():
            bilingual(reason)


def history(catalog):
    entries = catalog["spatial-wall"]
    require(isinstance(entries, list), "Expected a list of published Spatial Wall releases")
    previous = None
    for entry in entries:
        validate_release(entry, published=True)
        current = tuple(map(int, entry["version"].split(".")))
        if previous:
            require(current < previous[0] and entry["date"] <= previous[1], "Expected newest first, no duplicates")
        previous = current, entry["date"]
    return entries


def load_catalog():
    return json.loads(CATALOG.read_text(encoding="utf-8"))


def asset_link(entry, name):
    return f'{DOWNLOAD}/{entry["tag"]}/{name}'


def sums_name(entry):
    return entry["tag"] + "-SHA256SUMS.txt"


def package_html(entry, group, lang):
    ja = lang == "ja"
    pieces = []
    for package in entry["packages"]:
        target = package["target"]
        os_name, title = TARGETS[target]
        if group != os_name:
            continue
        if target in entry["withdrawn"]:
            reason = escape(entry["withdrawn"][target][lang])
            label = "配布停止中" if ja else "Download suspended"
            pieces.append(f'<p class="callout"><strong>{title} · {label}</strong> {reason}</p>')
            continue
        for asset in package["assets"]:
            name = asset["name"]
            if name.endswith(".exe"):
                variant = "インストーラー EXE" if ja else "Installer EXE"
            elif target == "windows":
                variant = "ポータブル ZIP" if ja else "Portable ZIP"
            else:
                variant = "ZIP" if name.endswith(".zip") else "deb"
            description = {
                "signed": ("署名あり", "Signed"), "unsigned": ("署名なし", "Unsigned"),
                "notarized": ("署名・公証済み", "Signed and notarized"), "none": ("個別署名なし", "No individual signature")
            }[asset["signing"]][0 if ja else 1]
            if target == "windows" and name.endswith(".zip"):
                description = ("同梱アプリ " if ja else "App inside ZIP · ") + description
            size = asset["size"]
            details = "ファイル名と SHA-256" if ja else "File name and SHA-256"
            pieces.append(f'<div class="package"><a href="{asset_link(entry, name)}">{title} · {variant}</a>'
                          f'<span>{size / 1048576:.1f} MiB · {description}</span>'
                          f'<details><summary>{details}</summary><code>{name}</code> ({size:,} bytes)'
                          f'<code>{asset["sha256"]}</code></details></div>')
    if not pieces:
        return "<p>" + ("この版の配布ファイルはありません。" if ja else "No package for this release.") + "</p>"
    return "".join(pieces)


def download_page(body, entries, lang):
    """Add verified links inside the existing OS sections, before search indexing."""
    ja = lang == "ja"
    notes = '<h2 id="updates">'
    require(body.count(notes) == 1, "Missing release notes heading")
    if not entries:
        lead = ("初回リリースの準備中です。現在、ダウンロードできる PC 版はありません。" if ja else
                "We’re preparing the first release. No desktop packages are available yet.")
        history_html = "<p>" + ("公開済みのバージョンはありません。" if ja else "No versions have been released yet.") + "</p>"
    else:
        latest = entries[0]
        lead = f'Spatial Wall {latest["version"]} · {latest["date"]}'
        if len(latest["withdrawn"]) < len(latest["packages"]):
            text = "SHA-256 一覧" if ja else "SHA-256 checksums"
            lead += f' · <a href="{asset_link(latest, sums_name(latest))}">{text}</a>'
        parts = []
        for entry in entries:
            targets = " · ".join(TARGETS[p["target"]][1] for p in entry["packages"])
            changes = "".join(f'<li>{escape(item[lang])}</li>' for item in entry["changes"])
            parts.append(f'<h3 id="v{entry["version"]}">{entry["version"]} · {entry["date"]}</h3>'
                         f'<p>{targets}</p><ul>{changes}</ul>')
        history_html = "".join(parts)
        for group in ("windows", "macos", "gnome"):
            pattern = rf'(<section data-os="{group}">.*?)(</section>)'
            body, n = re.subn(pattern, lambda m: m[1] + package_html(latest, group, lang) + m[2], body, flags=re.S)
            require(n == 1, f"Expected one {group} section")
    split = body.index("</h2>", body.index(notes)) + len("</h2>")
    return f'<div class="callout"><p><strong>{lead}</strong></p></div>\n' + body[:split] + history_html + body[split:]
