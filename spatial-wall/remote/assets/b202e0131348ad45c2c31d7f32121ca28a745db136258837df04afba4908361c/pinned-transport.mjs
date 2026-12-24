// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>

// Allow the user to answer the browser's local network prompt on first connection.
export const PERMISSION_TIMEOUT_MS = 45000;

// Probe before admitting a browser. Dictionary conversion precedes URL
// validation, so a browser that recognizes pins propagates our exception.
// The URL is invalid even if the browser silently ignores unknown members.
export function supportsPin(win = globalThis) {
  const marker = {};
  try {
    const probe = new win.WebTransport(':', { get serverCertificateHashes() { throw marker; } });
    probe.closed?.catch(() => {});
    probe.close();
    return false;
  } catch (error) { return error === marker; }
}

export function openPinnedTransport(url, certificateHash, win = globalThis) {
  const endpoint = new URL(url);
  if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.hash)
    throw TypeError('Invalid WebTransport endpoint');
  if (!(certificateHash instanceof Uint8Array) || certificateHash.length !== 32)
    throw TypeError('Invalid certificate hash');
  const pin = new Uint8Array(certificateHash);
  if (!pin.some(Boolean)) throw TypeError('Empty certificate hash');
  const transport = new win.WebTransport(endpoint.href, {
    serverCertificateHashes: [{ algorithm: 'sha-256', value: pin }]
  });
  transport.closed.catch(() => {});
  return transport;
}
