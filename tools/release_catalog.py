#!/usr/bin/env python3
"""Combine local package manifests and verify GitHub assets. Never upload or publish."""
from __future__ import annotations

import argparse
from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from urllib.request import urlopen

from wall_releases import (CATALOG, REPO, TARGETS, asset_link, history, load_catalog, require,
                           sums_name, tag, validate_release)


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def encode(data):
    return (json.dumps(data, indent=2, ensure_ascii=False) + "\n").encode("utf-8")


def assets(entry):
    return [a for p in entry["packages"] for a in p["assets"]]


def checksum_file(entry):
    return "".join(f'{a["sha256"]}  {a["name"]}\n' for a in assets(entry)).encode("ascii")


def notes(entry):
    lines = []
    for lang, heading, url in (("ja", "更新内容", "download/"), ("en", "Release notes", "en/download/")):
        lines += ["## " + heading, ""]
        lines.extend("- " + change[lang] for change in entry["changes"])
        link = "導入手順・対応環境・SHA-256" if lang == "ja" else "Setup, compatibility and SHA-256"
        lines += ["", f"[{link}](https://support.nyanreal.jp/spatial-wall/{url})", ""]
    return "\n".join(lines)


def assemble(version, changes, manifests):
    entry = {"version": version, "tag": tag(version), "changes": changes, "packages": []}
    for manifest in manifests:
        require(set(manifest) == {"version", "target", "assets"} and manifest["version"] == version,
                "Unexpected manifest or mixed versions")
        entry["packages"].append({"target": manifest["target"], "assets": manifest["assets"]})
    validate_release(entry, published=False)
    entry["packages"].sort(key=lambda p: list(TARGETS).index(p["target"]))
    return entry


def write_candidate(entry, out):
    require(not out.resolve().is_relative_to(CATALOG.parents[1]), "Keep draft files outside the public repository")
    out.mkdir(parents=True, exist_ok=True)
    require(not any(out.iterdir()), "Use an empty output directory")
    (out / sums_name(entry)).write_bytes(checksum_file(entry))
    (out / "release-notes.md").write_bytes(notes(entry).encode("utf-8"))
    (out / "candidate.json").write_bytes(encode(entry))


def check_metadata(entry, remote, draft):
    require(remote["draft"] is draft and remote["prerelease"] is False and remote["tag_name"] == entry["tag"],
            "Wrong publication state or tag")
    require((remote["body"] or "").replace("\r\n", "\n").strip() == notes(entry).strip(), "Release notes differ")
    checksums = checksum_file(entry)
    files = assets(entry) + [{"name": sums_name(entry), "size": len(checksums), "sha256": sha256(checksums).hexdigest()}]
    uploaded = remote["assets"]
    by_name = {row["name"]: row for row in uploaded}
    require(len(uploaded) == len(files) and by_name.keys() == {row["name"] for row in files},
            "Missing, duplicate or unexpected release assets")
    for file in files:
        row = by_name[file["name"]]
        require(row["state"] == "uploaded" and row["size"] == file["size"] and
                row["digest"] == "sha256:" + file["sha256"], "Asset mismatch: " + file["name"])
    return files


def draft_metadata(entry):
    # Resolve by tag with gh (drafts aren't publicly visible), then inspect the REST digest fields.
    rid = subprocess.check_output(["gh", "release", "view", entry["tag"], "-R", REPO,
                                   "--json", "databaseId", "--jq", ".databaseId"], text=True).strip()
    require(rid.isdecimal(), "Missing draft release ID")
    return json.loads(subprocess.check_output(["gh", "api", f"repos/{REPO}/releases/{rid}"]))


def verified_entry(entry):
    # Anonymous HTTPS requests only. A public listing or a digest alone isn't proof of downloadability.
    url = f'https://api.github.com/repos/{REPO}/releases/tags/{entry["tag"]}'
    with urlopen(url, timeout=60) as response:
        remote = json.load(response)
    files = check_metadata(entry, remote, draft=False)
    for file in files:
        h, count = sha256(), 0
        with urlopen(asset_link(entry, file["name"]), timeout=60) as response:
            require(response.geturl().startswith("https://"), "Unexpected download redirect")
            for chunk in iter(lambda: response.read(1024 * 1024), b""):
                count += len(chunk)
                require(count <= file["size"], "Unexpected download size")
                h.update(chunk)
        require(count == file["size"] and h.hexdigest() == file["sha256"], "Download mismatch: " + file["name"])
    published = datetime.fromisoformat(remote["published_at"].replace("Z", "+00:00"))
    return dict(entry, date=published.date().isoformat(), withdrawn={})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    prepare = commands.add_parser("assemble", help="Create local checksums, bilingual notes and a candidate")
    prepare.add_argument("--version", required=True)
    prepare.add_argument("--changes", required=True, type=Path)
    prepare.add_argument("--out", required=True, type=Path)
    prepare.add_argument("manifests", nargs="+", type=Path)
    commands.add_parser("check-draft", help="Read the draft with gh and check all digests").add_argument("candidate", type=Path)
    verify = commands.add_parser("verify", help="Re-download every asset without signing in")
    verify.add_argument("candidate", type=Path)
    verify.add_argument("--record", action="store_true", help="After successful verification, add the new release to src/releases.json locally")
    args = parser.parse_args()
    if args.command == "assemble":
        entry = assemble(args.version, read(args.changes), [read(path) for path in args.manifests])
        require(all(x["tag"] != entry["tag"] for x in history(load_catalog())), "Version already listed")
        write_candidate(entry, args.out)
        print("Prepared locally:", args.out)
        return
    entry = read(args.candidate)
    validate_release(entry, published=False)
    if args.command == "check-draft":
        check_metadata(entry, draft_metadata(entry), draft=True)
        print("Draft notes and assets match:", entry["tag"])
        return
    published = verified_entry(entry)
    if args.record:
        catalog = load_catalog()
        catalog["spatial-wall"].insert(0, published)
        history(catalog)
        CATALOG.write_bytes(encode(catalog))
        print("Updated local catalog:", CATALOG)
    print("Verified public downloads:", entry["tag"])


if __name__ == "__main__":
    try:
        main()
    except (ValueError, TypeError, KeyError, OSError, subprocess.CalledProcessError) as error:
        raise SystemExit(f"Release check failed: {error}") from error
