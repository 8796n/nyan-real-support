// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>
import { supportsPin } from './pinned-transport.mjs';
export const MIN_CHROMIUM_MAJOR = 116;
export const MIN_CODE_CHROMIUM_MAJOR = 156;

export function isIOS(nav) {
  return /iPad|iPhone|iPod|CriOS|FxiOS|EdgiOS/i.test(nav.userAgent || '') ||
    nav.platform === 'MacIntel' && nav.maxTouchPoints > 1;
}

// Compatibility admission only. The transport pin and signed PC identity
// are checked independently of the browser's reported version.
function supported(win, code) {
  try {
    const nav = win.navigator, ua = nav.userAgent || '';
    if (!win.isSecureContext || typeof win.WebTransport !== 'function' || !win.crypto?.subtle || !win.WebAssembly) return false;
    if (isIOS(nav)) {
      if (code || /CriOS|FxiOS|EdgiOS|OPiOS|Chrome\/|Chromium\//i.test(ua)) return false;
      const safari = /\bVersion\/([1-9]\d{0,3})\.(\d+)(?:\.\d+)* (?:Mobile\/\S+ )?Safari\/\d/.exec(ua);
      return !!safari && (+safari[1] > 26 || +safari[1] === 26 && +safari[2] >= 4) && supportsPin(win);
    }
    if (/; wv\)/.test(ua) || /Android/.test(ua) && /Version\/4\.0/.test(ua)) return false;
    let version;
    if (nav.userAgentData !== undefined) {
      const data = nav.userAgentData;
      if (!['Android','Windows','macOS','Linux','Chrome OS'].includes(data?.platform) || !Array.isArray(data.brands)) return false;
      const chromium = data.brands.filter(value => value?.brand === 'Chromium');
      if (chromium.length !== 1 || typeof chromium[0].version !== 'string') return false;
      version = chromium[0].version;
    } else {
      if (!/Android|Windows NT|Macintosh|Linux|CrOS/.test(ua)) return false;
      version = /(?:^|[ ;])(?:Chrome|Chromium|HeadlessChrome)\/([1-9][0-9]{0,3})\./.exec(ua)?.[1];
    }
    if (!version || !/^[1-9][0-9]{0,3}$/.test(version) || String(Number(version)) !== version ||
        Number(version) < (code ? MIN_CODE_CHROMIUM_MAJOR : MIN_CHROMIUM_MAJOR)) return false;
    return supportsPin(win);
  } catch { return false; }
}

export function supportsSecureRemote(win) { return supported(win, false); }
// Only this mode needs cross-origin HTTP access to local public endpoints.
export function supportsCodePairing(win) { return supported(win, true); }

export async function localNetworkPermission(win) {
  try {
    const { state } = await win.navigator.permissions.query({ name: 'local-network' });
    return ['granted','denied'].includes(state) ? state : 'prompt';
  } catch { return 'prompt'; }
}
