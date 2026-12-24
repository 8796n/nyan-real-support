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
import wall_releases as releases


def package(version, target):
    base = f"nyan-real-spatial-wall-{version}"
    labels = {
        "windows": [(f"{base}-windows-x64-installer.exe", "signed"), (f"{base}-portable-x64.zip", "unsigned")],
        "macos-arm64": [(f"{base}-macos-arm64.zip", "notarized")],
        "macos-x86_64": [(f"{base}-macos-x86_64.zip", "notarized")],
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
