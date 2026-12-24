// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>

// PNGs and video frames use the same bounded, opaque image for the local decoder.
export function captureQrFrame(source, width, height, canvas = document.createElement('canvas')) {
  const scale = Math.min(1, 768 / Math.max(width, height));
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, height);
  try {
    ctx.drawImage(source, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height);
  } finally {
    ctx.clearRect(0, 0, width, height);
  }
}

export async function decodeQrFrame(pixels, isCurrent) {
  try {
    const {readQR} = await import('./qr.mjs');
    if (isCurrent()) return await readQR(pixels);
  } finally {
    pixels.data.fill(0);
  }
}

// Start directly on a user gesture. The owner calls stop on cancellation or
// when leaving the page. Only the owner knows which QR contents are valid.
export function startQrCamera(preview, {onResult, onError}) {
  let stopped = false, stream, canvas, frameRequest, pixels;
  function stop() {
    if (stopped) return;
    stopped = true;
    if (frameRequest !== undefined) preview.cancelVideoFrameCallback(frameRequest);
    pixels?.data.fill(0);
    if (stream) {
      for (const track of stream.getTracks()) {
        track.onended = null;
        track.stop();
      }
      if (preview.srcObject === stream) preview.srcObject = null;
    }
  }
  function fail(key) {
    if (stopped) return;
    stop();
    onError(key);
  }

  // Request a new frame only after the previous decode completes.
  async function scan() {
    if (stopped) return;
    frameRequest = undefined;
    let result;
    try {
      pixels = captureQrFrame(preview, preview.videoWidth, preview.videoHeight, canvas);
      result = await decodeQrFrame(pixels, () => !stopped);
      pixels = undefined;
      if (stopped) return;
      if (!result) {
        frameRequest = preview.requestVideoFrameCallback(scan);
        return;
      }
    } catch {
      fail(pixels ? 'noDecoder' : 'noCamera');
      return;
    }
    stop();
    onResult(result);
  }

  async function open() {
    stream = await navigator.mediaDevices.getUserMedia({
      audio:false, video:{facingMode:'environment', width:{ideal:1280}, height:{ideal:720}},
    });
    if (stopped) {
      // The user left before granting permission. The preview may now belong to a new scan.
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    preview.srcObject = stream;
    stream.getVideoTracks()[0].onended = () => fail('noCamera');
    await preview.play();
    if (stopped) return;
    canvas = document.createElement('canvas');
    frameRequest = preview.requestVideoFrameCallback(scan);
  }
  open().catch(() => fail('noCamera'));
  return stop;
}
