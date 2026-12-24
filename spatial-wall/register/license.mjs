// SPDX-License-Identifier: MIT
import {takeInvitation, normalizeLicense, sendLicense} from './transport.mjs';

const words = {
  en: {
    title:'Register your PC license', target:'Destination PC',
    verify:'Use only a QR code you opened on your own PC. Check that this address matches the one on your PC.',
    source:'Use the QR code or text from your purchase message.',
    pick:'Choose QR image (PNG)', scan:'Scan with the camera', enter:'Paste license text',
    aim:'Point the camera at the QR code in your purchase message.',
    paste:'Paste the license string from your purchase message.',
    send:'Send license to PC', back:'Back', stop:'Stop scanning', notice:'QR reader license',
    link:'On your PC, open license registration and scan the QR code with your phone.',
    reading:'Reading the image…', ready:'License QR code read. Check the PC address above.',
    badImage:'Choose the original PNG attached to your purchase message, or paste the license text.',
    noDecoder:'The QR reader is unavailable. Paste the license text from your purchase message.',
    badLicense:'Check the QR code or copy the full license string from your purchase message.',
    noCamera:'Could not use the camera. Choose the saved PNG or paste the license text.',
    sending:'Sending… Allow local network access if asked.',
    received:'Your PC received the license. Check the serial number on your PC and select Register.',
    invalid:'The PC could not verify this license. Check your purchase message and try again.',
    revoked:'This license has been revoked. Choose a different license.',
    expired:'Open a new registration QR code on your PC and scan it again.',
    unsupported:'This browser cannot connect. Scan a new QR code using Safari 26.4 or later on iPhone or Chrome 116 or later on Android. You can also register directly on your PC.',
    failed:'Check your PC for the result. If needed, connect both devices to the same network and scan a new QR code on your PC.',
  },
  ja: {
    title:'PC版のライセンス登録', target:'送信先のPC',
    verify:'ご自身のPCで開いた登録用QRコードだけを使い、PCの表示と上のアドレスが一致することをご確認ください。',
    source:'購入時のメッセージにあるQRコードかライセンス文字列を使います。',
    pick:'QR画像（PNG）を選ぶ', scan:'カメラで読み取る', enter:'ライセンス文字列を貼り付ける',
    aim:'購入時のメッセージにあるQRコードにカメラを向けてください。',
    paste:'購入時のメッセージからライセンス文字列を貼り付けてください。',
    send:'PCにライセンスを送る', back:'戻る', stop:'読み取りをやめる', notice:'QR読み取り機能のライセンス',
    link:'PCのライセンス登録画面にあるQRコードを、このスマホで読み取ってください。',
    reading:'画像を読み取っています…', ready:'ライセンスのQRコードを読み取りました。送信先のPCをご確認ください。',
    badImage:'購入時のメッセージに添付された元のPNGを選ぶか、ライセンス文字列を貼り付けてください。',
    noDecoder:'QRコードの読み取り機能を使えません。購入時のメッセージからライセンス文字列を貼り付けてください。',
    badLicense:'購入時のQRコードを確認するか、ライセンス文字列をすべてコピーしてください。',
    noCamera:'カメラを使えません。保存したPNGを選ぶか、ライセンス文字列を貼り付けてください。',
    sending:'送信中です。ローカルネットワークへのアクセスを求められたら許可してください。',
    received:'PCにライセンスが届きました。PCで発行番号を確認し、［登録］を押してください。',
    invalid:'PCでライセンスを確認できませんでした。購入時のメッセージを確認して、もう一度お試しください。',
    revoked:'このライセンスは失効しています。別のライセンスを選んでください。',
    expired:'PCの登録用QRコードを新しく表示して、もう一度読み取ってください。',
    unsupported:'このブラウザでは接続できません。iPhoneではSafari 26.4以降、AndroidではChrome 116以降で新しいQRコードを読み取ってください。PCだけでも登録できます。',
    failed:'PCで送信結果をご確認ください。届いていないときはスマホとPCを同じネットワークにつなぎ、PCに表示した新しいQRコードを読み取ってください。',
  },
};

const $ = id => document.getElementById(id);
const preview = $('preview'), input = $('license'), file = $('file');
const session = new AbortController();
let invitation, mode, message, selected = '', revision = 0, frameRequest;
$('language').value = /^ja\b/i.test(navigator.language) ? 'ja' : 'en';

function translate() {
  const language = $('language').value, text = words[language];
  document.documentElement.lang = language;
  document.title = text.title + ' · Spatial Wall';
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = text[el.dataset.text];
  $('status').textContent = message ? text[message] : '';
}
$('language').onchange = translate;

function show(next, note = '', license = '') {
  // Invalidate any pending photo, camera permission, or decode before switching views.
  revision++;
  if (frameRequest !== undefined) {
    preview.cancelVideoFrameCallback(frameRequest);
    frameRequest = undefined;
  }
  for (const track of preview.srcObject?.getTracks() ?? []) track.stop();
  preview.srcObject = null;
  input.value = file.value = '';
  selected = license;
  mode = next;
  message = note;
  for (const id of ['choose', 'camera', 'paste']) $(id).hidden = mode !== id;
  $('target').hidden = !invitation && mode !== 'received';
  $('verify').hidden = mode === 'received' || mode === 'sending';
  $('back').hidden = !['camera', 'paste', 'review', 'file'].includes(mode);
  $('back').dataset.text = mode === 'camera' ? 'stop' : 'back';
  $('send').hidden = mode !== 'paste' && mode !== 'review';
  $('send').disabled = mode !== 'review';
  $('status').className = mode === 'received' || mode === 'review' ? 'good' :
    ['closed', 'choose'].includes(mode) && note && note !== 'link' ? 'error' : '';
  translate();
}

function closeSession(result) {
  session.abort();
  invitation?.invite.fill(0);
  invitation?.cert.fill(0);
  invitation = null;
  if (result !== 'received') $('host').textContent = '';
  show(result === 'received' ? 'received' : 'closed', result);
}
addEventListener('pagehide', () => closeSession('link'));
// Opening another invitation in this tab may change only the fragment. Discard
// the old destination, license and CSP before entry.js reads the new link.
let reloading = false;
function changeInvitation() {
  if (reloading) return;
  reloading = true;
  closeSession('link');
  location.reload();
}
addEventListener('hashchange', changeInvitation);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'camera') show('choose');
});

// Match the desktop PNG reader's bounds before decoding, including the original dimensions.
async function readPNG(file) {
  if (file.size < 24 || file.size > 8 * 1024 * 1024) throw Error();
  const header = new DataView(await file.slice(0, 24).arrayBuffer());
  if (header.getUint32(0) !== 0x89504e47 || header.getUint32(4) !== 0x0d0a1a0a ||
      header.getUint32(8) !== 13 || header.getUint32(12) !== 0x49484452) throw Error();
  const width = header.getUint32(16), height = header.getUint32(20);
  if (!width || !height || width > 2048 || height > 2048) throw Error();
  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width !== width || bitmap.height !== height) throw Error();
    return frame(bitmap, width, height);
  } finally {
    bitmap.close();
  }
}

function frame(source, width, height, canvas = document.createElement('canvas')) {
  const scale = Math.min(1, 768 / Math.max(width, height));
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

async function decode(pixels, id) {
  try {
    const {readQR} = await import('./qr.mjs');
    if (id === revision) return await readQR(pixels);
  } catch {
    if (id === revision) show('choose', 'noDecoder');
  } finally {
    pixels.data.fill(0);
  }
}

function review(text) {
  const license = normalizeLicense(text);
  if (license) show('review', 'ready', license);
  else show('choose', text ? 'badLicense' : 'badImage');
}

$('pick').onclick = () => file.click();
file.onchange = async () => {
  const png = file.files[0];
  if (!png || mode !== 'choose') return;
  show('file', 'reading');
  const id = revision;
  try {
    const result = await decode(await readPNG(png), id);
    if (revision === id) review(result);
  } catch {
    if (revision === id) show('choose', 'badImage');
  }
};

$('scan').onclick = async () => {
  show('camera');
  const id = revision;
  const failed = () => { if (revision === id) show('choose', 'noCamera'); };
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio:false, video:{facingMode:'environment', width:{ideal:1280}, height:{ideal:720}},
    });
    if (revision !== id) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    preview.srcObject = stream;
    stream.getVideoTracks()[0].onended = failed;
    await preview.play();
    const canvas = document.createElement('canvas');
    // Request the next frame only after the previous decode has finished.
    const scan = async () => {
      if (id !== revision) return;
      frameRequest = undefined;
      try {
        const result = await decode(frame(preview, preview.videoWidth, preview.videoHeight, canvas), id);
        if (id !== revision) return;
        if (result) review(result);
        else frameRequest = preview.requestVideoFrameCallback(scan);
      } catch { failed(); }
    };
    if (id === revision) frameRequest = preview.requestVideoFrameCallback(scan);
  } catch { failed(); }
};

$('back').onclick = () => show('choose');
$('enter').onclick = () => { show('paste'); input.focus(); };
input.oninput = () => {
  $('send').disabled = !input.value.trim();
  $('status').textContent = message = '';
};
$('send').onclick = async () => {
  if (!invitation || (mode !== 'review' && mode !== 'paste')) return;
  if (location.hash) return changeInvitation();
  const license = mode === 'paste' ? normalizeLicense(input.value) : selected;
  if (!license) {
    message = 'badLicense';
    $('status').className = 'error';
    translate();
    input.focus();
    return;
  }
  show('sending', 'sending');
  try {
    const result = await sendLicense(invitation, license, {signal:session.signal});
    if (session.signal.aborted) return;
    if (result === 'invalid' || result === 'revoked') show('choose', result);
    else closeSession(result);
  } catch {
    if (!session.signal.aborted) closeSession('failed');
  }
};

try { invitation = takeInvitation(); } catch { invitation = null; }
if (!invitation || window.top !== window) closeSession('link');
else if (typeof WebTransport !== 'function') closeSession('unsupported');
else {
  $('host').textContent = invitation.host;
  show('choose');
}
