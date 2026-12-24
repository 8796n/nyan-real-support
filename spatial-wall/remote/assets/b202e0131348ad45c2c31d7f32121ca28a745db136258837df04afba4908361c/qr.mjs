// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>
// quirc (ISC), see qr-LICENSE.txt. Rebuild with tools/license-web/build-qr.py.

async function loadDecoder() {
  const response = await fetch(new URL('./qr.wasm', import.meta.url), {
    mode: 'same-origin', redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer',
    integrity: 'sha256-TdE7EMDNNJfVz8mLmgLLbSrOsMlNLsgAL1eZijQBjlU=',
  });
  if (!response.ok) throw Error('QR decoder unavailable');
  const {instance} = await WebAssembly.instantiate(await response.arrayBuffer());
  return instance.exports;
}

// Return '' for an unreadable frame. Reject on decoder errors so the caller
// stops the camera instead of looking for a QR with a broken decoder.
let decoder;
export async function readQR(imageData) {
  const {width, height, data} = imageData ?? {};
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      width > 768 || height > 768 || !(data instanceof Uint8ClampedArray) ||
      data.byteLength !== width * height * 4) return '';

  const current = decoder ??= loadDecoder();
  try {
    return scan(await current, width, height, data);
  } catch {
    // A trap may leave the stack pointer unusable. A new user action can restart.
    if (decoder === current) decoder = null;
    throw Error('QR decoder unavailable');
  }
}

// All callers share a fixed workspace. No awaits while a frame is in use.
function scan(wasm, width, height, data) {
  const bytes = new Uint8Array(wasm.memory.buffer);
  const offset = wasm.frame.value;
  let size = 0;
  try {
    bytes.set(data, offset);
    size = wasm.scan(width, height);
    const payload = bytes.subarray(offset, offset + size);
    if (payload.some(byte => byte > 127)) return '';
    return String.fromCharCode(...payload);
  } finally {
    bytes.fill(0, offset, offset + Math.max(data.byteLength, size));
    bytes.fill(0, wasm.__stack_low.value, wasm.__stack_high.value);
  }
}
