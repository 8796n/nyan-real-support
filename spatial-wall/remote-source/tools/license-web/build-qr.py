#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# Copyright (C) 2026 8796n <info@8796.jp>
"""Rebuild the self-contained QR decoder using the remote pairing SDK, offline."""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[2]
SDK = ROOT / 'deps/emsdk-spake2-probe/upstream'
QUIRC = ROOT / 'src/vendor/quirc'
SITE = ROOT / 'data/license-web'


def compile_decoder(output):
    version = json.loads((ROOT / 'tools/remote-pairing-wasm/runtime.json').read_text(encoding='utf-8'))['version']
    if (SDK / 'emscripten/emscripten-version.txt').read_text().strip().strip('"') != version:
        raise ValueError(f'Install the pinned Emscripten {version} SDK first')
    clang = SDK / 'bin' / ('clang.exe' if os.name == 'nt' else 'clang')
    # Bulk copy/fill and floating-point operations compile directly to Wasm.
    # No startup files, allocator, runtime archives or JavaScript imports.
    subprocess.run([
        clang, '--target=wasm32-unknown-unknown', f'--sysroot={SDK / "emscripten/cache/sysroot"}',
        '-std=c11', '-nostdlib', '-DNDEBUG', '-fno-math-errno', '-mbulk-memory', '-Os',
        '-I', QUIRC, Path(__file__).with_name('qr.c').resolve(),
        QUIRC / 'decode.c', QUIRC / 'identify.c', QUIRC / 'version_db.c',
        '-Wl,--no-entry,--strip-all,--export-memory,--export=scan,--export=frame,'
        '--export=__stack_low,--export=__stack_high,--initial-memory=3145728,'
        '--max-memory=3145728,-z,stack-size=131072',
        '-o', output,
    ], cwd=ROOT, check=True)
    return output.read_bytes()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify without changing the shipped files')
    args = parser.parse_args()
    work = ROOT / 'build/license-web'
    work.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=work) as tmp:
        wasm = compile_decoder(Path(tmp) / 'qr.wasm')
    digest = hashlib.sha256(wasm)
    integrity = base64.b64encode(digest.digest()).decode('ascii')
    script = SITE / 'qr.mjs'
    source, count = re.subn(r"integrity: 'sha256-[A-Za-z0-9+/]{43}='", f"integrity: 'sha256-{integrity}'",
                            script.read_text(encoding='utf-8'))
    if count != 1:
        raise ValueError('Expected a single qr.wasm integrity attribute')
    outputs = {
        SITE / 'qr.wasm': wasm,
        script: source.encode('utf-8'),
        SITE / 'qr-LICENSE.txt': (QUIRC / 'LICENSE').read_bytes(),
    }
    for target, content in outputs.items():
        if target.exists() and target.read_bytes() == content:
            continue
        if args.check:
            raise ValueError(f'Rebuild the QR decoder: {target.name} differs')
        target.write_bytes(content)
    print(f'qr.wasm: {len(wasm)} bytes, SHA-256 {digest.hexdigest()}')


if __name__ == '__main__':
    main()
