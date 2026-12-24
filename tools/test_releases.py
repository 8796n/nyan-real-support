"""Local fixtures only. No release, tag or GitHub access is required."""
from copy import deepcopy
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import release_catalog as cli
import wall_pages
import wall_releases as releases


def package(version, target):
    base = f"nyan-real-spatial-wall-{version}"
    labels = {
        "windows": [(f"{base}-windows-x64-installer.exe", "signed"), (f"{base}-portable-x64.zip", "unsigned")],
        "macos-arm64": [(f"{base}-macos-arm64.dmg", "notarized")],
        "macos-x86_64": [(f"{base}-macos-x86_64.dmg", "notarized")],
        "gnome-amd64": [(f"spatial-wall_{version}-1gnome1_amd64.deb", "none")],
    }
    files = [{"name": name, "size": len(name), "signing": signing,
              "sha256": sha256(name.encode()).hexdigest()} for name, signing in labels[target]]
    return {"version": version, "target": target, "assets": files}


def candidate(version="1.0.0", targets=releases.TARGETS):
    return cli.assemble(version, [{"ja": "画面の配置を改善しました。", "en": "Improved display layout."}],
                        [package(version, t) for t in targets])


def published(*args):
    return dict(candidate(*args), date="2026-01-02", withdrawn={})


def response(entry, draft=False):
    data = {a["name"]: a["name"].encode() for a in cli.assets(entry)}
    data[cli.sums_name(entry)] = cli.checksum_file(entry)
    metadata = {"tag_name": entry["tag"], "draft": draft, "prerelease": False,
                "published_at": "2026-01-02T13:00:00Z", "body": cli.notes(entry), "assets": [
                    {"name": k, "size": len(v), "state": "uploaded", "digest": "sha256:" + sha256(v).hexdigest()}
                    for k, v in data.items()]}
    return metadata, data


class ReleaseTest(unittest.TestCase):
    def test_another_product_cannot_change_wall_downloads_or_notes(self):
        products = cli.read(wall_pages.SRC / "products.json")
        entry = published("1.2.3")
        catalog = {"spatial-wall": [entry]}
        with patch.object(wall_pages, "load_catalog", return_value=catalog):
            before = wall_pages.generated(products)
            catalog["other"] = [{"version": "99.0.0", "tag": "other-v99.0.0"}]
            after = wall_pages.generated([{"key": "other", "title": "Other"}, *products])
        for path, html in before.items():
            if path.endswith("download/index.html"):
                self.assertIn('href="/other/', after[path])
                self.assertEqual(html.split("<main", 1)[1], after[path].split("<main", 1)[1])
            elif path.endswith(".js"):
                self.assertEqual(html, after[path])

    def render(self, entries):
        products = cli.read(wall_pages.SRC / "products.json")
        with patch.object(wall_pages, "load_catalog", return_value={"spatial-wall": entries, "other": [{}]}):
            return wall_pages.generated(products)

    def test_empty_catalog_and_pi_hold(self):
        pages = self.render([])
        for path, html in pages.items():
            self.assertNotIn("/releases/download/", html)
            if path.endswith("download/index.html"):
                en = "/en/" in path
                self.assertIn("No desktop packages" if en else "初回リリースの準備中", html)
                self.assertIn("on hold" if en else "配布を保留", html)
                self.assertIn("https://github.com/8796n/nyan-real-labwc", html)
                self.assertIn('id="updates"', html)

    def test_only_the_online_purchase_section_tracks_sales(self):
        # A published download need not coincide with opening the shop.
        before = {"ja": "販売準備中", "en": "Not available yet"}
        after = {"ja": '<a href="https://example.invalid/">販売中</a>',
                 "en": '<a href="https://example.invalid/">Buy now</a>'}
        for entries in ([], [published()]):
            with patch.dict(wall_pages.PURCHASE_NOTICE, before):
                pending = self.render(entries)
            with patch.dict(wall_pages.PURCHASE_NOTICE, after):
                selling = self.render(entries)
            for lang, prefix in [("ja", ""), ("en", "en/")]:
                trial = f"spatial-wall/{prefix}trial/index.html"
                search = f"assets/spatial-wall-search-{lang}.js"
                for pages, notice in [(pending, before[lang]), (selling, after[lang])]:
                    section = pages[trial].split('<h2 id="purchase">')[1].split('<h2 id="register">')[0]
                    self.assertIn(notice, section)
                    self.assertIn(f'href="/spatial-wall/{prefix}contact/#orders"', section)
                    self.assertIn('"trial#purchase":', pages[search])
                    self.assertNotIn(notice, pages[f"spatial-wall/manual/{lang}/index.html"])
                self.assertNotIn(before[lang], selling[trial])
                self.assertNotIn(before[lang], selling[search])
                self.assertIn(before[lang], pending[search])

    def test_downloads_and_notes_share_the_latest_verified_files(self):
        latest = published("2.0.0")
        older = published()
        older["changes"] = [{"ja": "初回版", "en": "Initial release"}]
        pages = self.render([latest, older])
        for lang, prefix in [("ja", ""), ("en", "en/")]:
            html = pages[f"spatial-wall/{prefix}download/index.html"]
            self.assertNotIn("初回リリースの準備中", html)
            self.assertNotIn("No desktop packages", html)
            self.assertNotIn("/releases/latest", html)
            self.assertNotIn("/download/spatial-wall-v1.0.0/", html)
            self.assertIn(releases.sums_name(latest), html)
            self.assertIn(older["changes"][0][lang], html)
            self.assertIn(latest["changes"][0][lang], pages[f"assets/spatial-wall-search-{lang}.js"])
            self.assertIn("Mac · Apple Silicon · DMG", html)
            self.assertIn("Mac · Intel · DMG", html)
            self.assertIn("ポータブル ZIP" if lang == "ja" else "Portable ZIP", html)
            for pack in latest["packages"]:
                os_name = releases.TARGETS[pack["target"]][0]
                visible = html.split(f'<section data-os="{os_name}">')[1].split("</section>")[0]
                for asset in pack["assets"]:
                    url = releases.asset_link(latest, asset["name"])
                    self.assertIn(url, visible)
                    self.assertIn(asset["sha256"], visible)
                    self.assertIn(str(asset["size"]) + " bytes", visible)
            self.assertNotIn("/releases/download/", html.split('<section data-os="pi">')[1].split("</section>")[0])

    def test_macos_requires_notarized_dmg_for_the_declared_cpu(self):
        for target in ("macos-arm64", "macos-x86_64"):
            other = "macos-x86_64" if target == "macos-arm64" else "macos-arm64"
            for key, bad in (("name", f"nyan-real-spatial-wall-1.0.0-{target}.zip"),
                             ("name", f"nyan-real-spatial-wall-1.0.0-{other}.dmg"),
                             ("signing", "signed")):
                manifest = package("1.0.0", target)
                manifest["assets"][0][key] = bad
                with self.subTest(target=target, bad=bad), self.assertRaises(ValueError):
                    cli.assemble("1.0.0", candidate()["changes"], [manifest])

    def test_no_fallback_after_withdrawal_or_omission(self):
        latest = published("2.0.0", ["windows", "macos-arm64"])
        latest["withdrawn"]["windows"] = {"ja": "確認中", "en": "Under review"}
        pages = self.render([latest, published()])
        html = pages["spatial-wall/en/download/index.html"]
        self.assertIn("Under review", html)
        self.assertIn("macos-arm64.dmg", html)
        for forbidden in [".exe", "portable-x64.zip", "macos-x86_64.dmg", "gnome1_amd64.deb"]:
            self.assertNotIn(forbidden, html)

    def test_assembly_and_public_checksum_format(self):
        c = candidate()
        with tempfile.TemporaryDirectory() as folder:
            out = Path(folder)
            cli.write_candidate(c, out)
            self.assertEqual(cli.read(out / "candidate.json"), c)
            self.assertEqual((out / "release-notes.md").read_text(encoding="utf-8"), cli.notes(c))
            sums = (out / cli.sums_name(c)).read_bytes()
            self.assertEqual(sums.count(b"\n"), 5)
            self.assertNotIn(b"commit", sums)
            self.assertNotIn(b"\r", sums)
            with self.assertRaises(ValueError):
                cli.write_candidate(c, out)
        with self.assertRaises(ValueError):
            cli.write_candidate(c, releases.CATALOG.parent / "draft")
        self.assertEqual(c, candidate(targets=reversed(releases.TARGETS)))

    def test_allowlist(self):
        c = candidate()
        for key, bad in (("tag", "other-v1.0.0"), ("version", "1.0.0-dev"), ("draft", False),
                         ("changes", []), ("changes", [{"ja": "片方のみ"}]),
                         ("changes", [{"ja": "確認", "en": "<script>"}]), ("packages", [])):
            with self.subTest(key=key), self.assertRaises(ValueError):
                releases.validate_release(dict(c, **{key: bad}), published=False)
        for key, bad in (("name", "spatialwall.apk"), ("name", "spatial-wall_1.0.0-1_arm64.deb"),
                         ("name", "../README.md"), ("signing", "signed"), ("sha256", "0f"), ("size", 0)):
            altered = deepcopy(c)
            altered["packages"][-1]["assets"][0][key] = bad
            with self.subTest(key=key), self.assertRaises(ValueError):
                releases.validate_release(altered, published=False)
        for t in ["pi", "macos-amd64", "android"]:
            with self.assertRaises(ValueError):
                cli.assemble("1.0.0", c["changes"], [dict(package("1.0.0", "windows"), target=t)])
        with self.assertRaises(ValueError):
            cli.assemble("1.0.0", c["changes"], [package("2.0.0", "windows")])
        with self.assertRaises(ValueError):
            candidate(targets=["windows", "windows"])

    def test_history_and_states(self):
        now, old = published("2.0.0"), published()
        for entries in [[now, now], [old, now], [candidate()], [dict(now, date="")], [dict(old, withdrawn={"pi": {}})]]:
            with self.assertRaises(ValueError):
                releases.history({"spatial-wall": entries})
        self.assertEqual(releases.history({"spatial-wall": [now, old], "other": [{}]}), [now, old])

    def test_draft_is_not_a_public_release(self):
        entry = candidate()
        meta, _ = response(entry, draft=True)
        cli.check_metadata(entry, meta, True)
        for bad in [dict(meta, prerelease=True), dict(meta, body="stale"), dict(meta, assets=meta["assets"][:-1]),
                    dict(meta, assets=meta["assets"] * 2), dict(meta, tag_name="other-v1.0.0")]:
            with self.assertRaises(ValueError):
                cli.check_metadata(entry, bad, True)
        with self.assertRaises(ValueError):
            cli.check_metadata(entry, meta, False)
        meta["assets"][0]["digest"] = "sha256:" + "a" * 64
        with self.assertRaises(ValueError):
            cli.check_metadata(entry, meta, True)

    def test_public_download_is_independently_checked(self):
        entry = candidate()
        metadata, data = response(entry)

        def fetch(url, timeout):
            if "api.github.com" in url:
                return BytesIO(json.dumps(metadata).encode())
            self.assertTrue(url.startswith(releases.DOWNLOAD + "/" + entry["tag"] + "/"))
            stream = BytesIO(data[url.split("/")[-1]])
            stream.geturl = lambda: url
            return stream

        with patch.object(cli, "urlopen", side_effect=fetch):
            self.assertEqual(cli.verified_entry(entry), published())
            data[cli.sums_name(entry)] = b"x" * len(data[cli.sums_name(entry)])
            with self.assertRaises(ValueError):
                cli.verified_entry(entry)


if __name__ == "__main__":
    unittest.main()
