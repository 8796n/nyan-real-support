// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>
import { parsePairingLink, androidIntent, lanServer, encodeBase64url } from './connection-data.mjs';
import { DEVICE_STORE_KEY, loadDevices, saveDevice, editDevice, withAddress, forgetDevice, forgetAllDevices } from './device-store.mjs';
import { chooseAddress, validDeviceName } from './device-connection.mjs';
import { enrollWithInvite, pairWithCode } from './pairing-client.mjs';
import { mountDeviceFrame } from './device-frame.mjs';
import { importProductKey } from './verify-ui.mjs';
import { isIOS, supportsSecureRemote, localNetworkPermission } from './browser-support.mjs';
import { watchOffline } from './offline.mjs';
const SELECTED = 'spatial-wall.selected-pc.v2';
// This phone's name in every PC's device list. Not a credential.
const PHONE_NAME = 'spatial-wall.phone-name.v1';
const WORDS = {
  en: {
    intro:'Scan the QR on your PC, or register with a six-digit code.',
    'invite-title':'Register with this PC', 'saved-title':'Saved PCs',
    'pair-title':'Register with a code', 'label-title':'This device’s name on the PC', 'host-title':'PC address', 'port-title':'Port', 'code-title':'Six-digit code',
    register:'Register and connect', 'browser-pair':'Register and connect', 'open-app':'Open in Android app',
    iosOpen:'Open in iPhone app', iosIntro:'Open the Spatial Wall app and enter the six-digit code shown on your PC.',
    'ios-testflight':'Try the iPhone beta in TestFlight',
    'ios-testflight-note':'After installing, display a new QR code on your PC and scan it with your iPhone camera.',
    iosInviteIntro:'Copy the invitation, then open Spatial Wall to register this PC.',
    iosOpening:'Opening Spatial Wall…', iosCopy:'Copy one-use invitation', iosCopied:'Open the iPhone app, then choose Paste under PC invitation.',
    iosCopyFailed:'Could not copy the invitation. Use the six-digit code in the app.',
    'app-note':'If the Android app is installed, you can register it instead.',
    glassesMissing:'This registration covers remote control only. To use glasses connected to Android, turn on “Glasses bridge” for this device in the PC’s list of registered devices under Remote.',
    lastConnected:'last connected {0}',
    'android-title':'Android app', 'android-menu-button':'Android app', 'download-app':'Get app from PC', 'save-apk':'Save APK',
    'download-note':'To install or update the app, connect to your PC and open the Android app menu. Android 11 or later, 64-bit ARM.',
    apkLoading:'Getting the app from your PC and checking its signature…',
    apkReady:'Open the saved APK to install it, then come back and choose Hand off to app.',
    'handoff-app':'Hand off to app', handoffLoading:'Preparing…',
    handoffReady:'Within a minute, choose Open in Android app and confirm the PC in the app.',
    handoffFailed:'Could not prepare the handoff. Update Spatial Wall on the PC and try again.',
    apkFailed:'Could not verify or download the app. Update Spatial Wall on the PC and try again.',
    'entry-source':'Source', 'entry-license':'MIT license',
    'local-note':'Registrations are stored in this browser only. Removing them here does not remove this device from the PC.',
    'remove-all':'Remove all from this browser', cancel:'Cancel', disconnect:'Disconnect', 'change-pc':'Choose another PC',
    connect:'Connect', forget:'Remove', label:'Phone browser', loading:'Loading…', ready:'',
    unsupported:'Open this page in Chrome 156 or later on Android or a PC.',
    networkPrompt:'Select Connect and allow access to your local network.',
    networkDenied:'Allow local network access for this site in browser settings, then select Connect.',
    offlineUpdate:'An update is ready. Close every remote tab and home-screen window, then reopen.',
    offlineUnavailable:'Offline files are not confirmed. Go online and reopen this page.',
    runtimeNotice:'Wasm licenses', boringNotice:'BoringSSL licenses',
    invalidLink:'This QR link is invalid. Show a new QR on your PC.',
    storeError:'Saved registrations cannot be read. Choose Remove all from this browser, then register again.',
    toolsError:'Could not load. Go online and reopen this page.',
    registering:'Registering…', connecting:'Connecting…', connected:'Connected.', cancelled:'Cancelled.',
    failed:'Could not connect. Check the PC and network. If the PC removed this device, register again.',
    saveError:'Registration could not be saved. Check browser storage and register again.',
    removed:'Removed from this browser.', changed:'Registrations changed in another tab, so the connection was closed.',
    invalidInput:'Check the PC address (for example 192.168.1.7), the port and the six-digit code.',
    disconnected:'Disconnected.', app:'Opening the Android app…', selectionError:'The PC selection could not be saved for reloading.',
    remote:'Remote', glasses:'Glasses bridge', embedded:'Open this page directly to connect.',
  },
  ja: {
    intro:'PCに表示されたQRを読み取るか、6桁コードで登録します。',
    'invite-title':'このPCに登録', 'saved-title':'登録済みのPC',
    'pair-title':'コードで登録', 'label-title':'PCの一覧に出すこの端末の名前', 'host-title':'PCのアドレス', 'port-title':'ポート', 'code-title':'6桁コード',
    register:'登録して接続', 'browser-pair':'登録して接続', 'open-app':'Androidアプリで開く',
    iosOpen:'iPhoneアプリで開く', iosIntro:'Spatial Wallアプリを開き、PCに表示されている6桁コードで登録します。',
    'ios-testflight':'TestFlightでiPhone版を試す',
    'ios-testflight-note':'インストールしたら、PCに新しいQRコードを表示し、iPhoneのカメラで読み取ってください。',
    iosInviteIntro:'招待リンクをコピーしてからSpatial Wallアプリを開くと、このPCを登録できます。',
    iosOpening:'Spatial Wallを開いています…', iosCopy:'使い切りの招待リンクをコピー', iosCopied:'iPhoneアプリを開き、「PCからの招待」の「ペースト」を選んでください。',
    iosCopyFailed:'招待リンクをコピーできませんでした。アプリでPCの6桁コードを入力してください。',
    'app-note':'Androidアプリを入れている場合は、アプリで登録することもできます。',
    glassesMissing:'この登録で使えるのはリモコン操作だけです。Androidにつないだメガネも使うには、PCの「リモコン操作」の登録済み端末の一覧で、この端末の「メガネブリッジ」をオンにしてください。',
    lastConnected:'最後に接続 {0}',
    'android-title':'Androidアプリ', 'android-menu-button':'Androidアプリ', 'download-app':'PCからアプリを取得', 'save-apk':'APKを保存',
    'download-note':'アプリのインストールと更新は、PCに接続してから「Androidアプリ」メニューで行います。Android 11以降・64ビットARM。',
    apkLoading:'PCからアプリを取得し、署名を確認しています…',
    apkReady:'保存したAPKを開いてインストールし、ここに戻って「アプリに引き継ぐ」を選んでください。',
    'handoff-app':'アプリに引き継ぐ', handoffLoading:'準備しています…',
    handoffReady:'1分以内に「Androidアプリで開く」を選び、アプリで接続先のPCを確認してください。',
    handoffFailed:'引き継げませんでした。PCのSpatial Wallを最新にして、もう一度お試しください。',
    apkFailed:'アプリを取得・検証できませんでした。PCのSpatial Wallを最新にして、もう一度お試しください。',
    'entry-source':'ソース', 'entry-license':'MITライセンス',
    'local-note':'登録はこのブラウザにだけ保存されます。ここで削除してもPC側の登録は残ります。',
    'remove-all':'このブラウザの登録をすべて削除', cancel:'キャンセル', disconnect:'切断', 'change-pc':'別のPCを選ぶ',
    connect:'接続', forget:'削除', label:'スマホのブラウザ', loading:'読み込んでいます…', ready:'',
    unsupported:'AndroidまたはPCのChrome 156以降で開いてください。',
    networkPrompt:'「接続」を押して、LAN内のPCへのアクセスを許可してください。',
    networkDenied:'ブラウザのサイト設定でローカルネットワークへのアクセスを許可してから、「接続」を押してください。',
    offlineUpdate:'更新があります。リモコンのタブとホーム画面から開いたリモコンをすべて閉じて、開き直してください。',
    offlineUnavailable:'オフライン用ファイルの保存を確認できません。インターネットにつないで開き直してください。',
    runtimeNotice:'Wasmのライセンス', boringNotice:'BoringSSLのライセンス',
    invalidLink:'このQRのリンクは無効です。PCで新しいQRを表示してください。',
    storeError:'登録を読み込めません。「このブラウザの登録をすべて削除」を押してから登録し直してください。',
    toolsError:'読み込めませんでした。インターネットに接続して開き直してください。',
    registering:'登録しています…', connecting:'接続しています…', connected:'接続しました。', cancelled:'キャンセルしました。',
    failed:'接続できませんでした。PCとネットワークを確認してください。PC側で削除された場合は登録し直してください。',
    saveError:'登録を保存できませんでした。ブラウザの保存領域を確認して、登録し直してください。',
    removed:'このブラウザから削除しました。', changed:'別のタブで登録が変わったため、接続を閉じました。',
    invalidInput:'PCのアドレス（例: 192.168.1.7）、ポート、6桁コードを確認してください。',
    disconnected:'切断しました。', app:'Androidアプリを開いています…', selectionError:'再読み込み用のPC選択を保存できませんでした。',
    remote:'リモコン', glasses:'メガネブリッジ', embedded:'接続するには、このページを直接開いてください。',
  },
};
const defaults = { loadDevices, saveDevice, editDevice, forgetDevice, forgetAllDevices, parsePairingLink, watchOffline, chooseAddress,
  enrollWithInvite, pairWithCode, mountDeviceFrame,
  testFlightPublicLink: '', // Set to the external group's public link when enrollment opens.
  async loadKey() {
    const response = await fetch(new URL('./product-key.pem', import.meta.url), { credentials:'omit', redirect:'error', referrerPolicy:'no-referrer' });
    if (!response.ok) throw Error('Product key unavailable');
    return importProductKey(await response.text());
  },
  async loadModule() { const { default: createModule } = await import('./pairing-core.mjs'); return createModule(); },
};

// Dependencies can be supplied by local tests; the product entry always uses the
// fixed official modules above, never code or import URLs received from a PC.
export async function startLauncher(win = globalThis, dependencies = {}) {
  const api = { ...defaults, ...dependencies }, doc = win.document, $ = id => doc.getElementById(id);
  let language = /^ja\b/i.test(win.navigator.language) ? 'ja' : 'en', message = 'loading';
  let devices = [], invitation = null, active = null, frame = null, disposed = false, constrained = null;
  let blocked = false, productKey, module, revision = 0;
  let offlineStatus = 'offlineUnavailable', stopOffline;
  const listeners = [], supported = supportsSecureRemote(win);
  const ios = isIOS(win.navigator), android = /Android/i.test(win.navigator.userAgent);
  // The remote's preferences, kept here; when it saves its theme, this page follows at once.
  const settingsStorage = Object.freeze({
    getItem: key => win.localStorage.getItem(key),
    setItem(key, value) {
      win.localStorage.setItem(key, value);
      if (key === 'nyanRemoteTheme') win.SpatialRemoteEntryTheme?.apply(value);
    },
  });
  let iosEndpoint = null, iosInvite = null, iosInviteTimer;
  function clearIOSInvite() { iosInvite = null; clearTimeout(iosInviteTimer); }
  const text = key => WORDS[language][key];
  const wipe = values => { for (const device of values) device.secret.fill(0); };
  function listen(target, name, callback) { target.addEventListener(name, callback); listeners.push(() => target.removeEventListener(name, callback)); }
  function status(key) { if (!disposed) { message = key; $('status').textContent = text(key); } }
  function current(op) { return !disposed && active === op && !op.abort.signal.aborted; }
  function clearInvitation() { invitation?.invite.fill(0); invitation = null; }
  const sameKey = (a, b) => encodeBase64url(a) === encodeBase64url(b);
  const knownPc = () => invitation ? devices.find(d => sameKey(d.spki, invitation.spki)) : null;
  const when = ms => new Date(ms).toLocaleString(language === 'ja' ? 'ja-JP' : 'en-US',
    { month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit' });
  function savedPhoneName() {
    try { const name = win.localStorage.getItem(PHONE_NAME); return validDeviceName(name) ? name : ''; } catch { return ''; }
  }
  // One edit at a time: each reads the saved record again, so a second concurrent edit would be refused.
  let edits = Promise.resolve();
  const queueEdit = run => (edits = edits.then(run).then(() => refresh(), () => {}));
  const phoneName = () => { const name = $('label').value.trim(); return validDeviceName(name) ? name : ''; };
  function render() {
    if (disposed) return;
    doc.documentElement.lang = language; $('language').value = language;
    for (const key of ['intro','invite-title','saved-title','pair-title','label-title','host-title','port-title','code-title',
      'register','browser-pair','open-app','local-note','remove-all','cancel','disconnect','change-pc',
      'android-title','android-menu-button','download-app','download-note','entry-source','entry-license',
      'ios-testflight','ios-testflight-note']) $(key).textContent = text(key);
    $('ios-app').hidden = !ios;
    if (ios) {
      const canCopy = !!iosInvite && typeof win.navigator.clipboard?.writeText === 'function';
      $('intro').textContent = text(canCopy || message === 'iosCopied' ? 'iosInviteIntro' : 'iosIntro');
      $('ios-open').textContent = text('iosOpen'); $('ios-copy').textContent = text('iosCopy'); $('ios-copy').hidden = !canCopy;
      $('ios-pc').hidden = !iosEndpoint; $('ios-pc').textContent = iosEndpoint ? iosEndpoint.host + ':' + iosEndpoint.port : '';
      $('pair-box').hidden = $('phone-name').hidden = $('local-note').hidden = $('remove-all').hidden = true;
    }
    $('status').textContent = text(message);
    // Offline caching is silent unless the user has to act on it: an update, or a cache that failed.
    $('offline-status').textContent = ios ? '' : text(offlineStatus) || '';
    $('runtime-notice').textContent = text('runtimeNotice'); $('boring-notice').textContent = text('boringNotice');
    $('invite').hidden = !invitation;
    if (invitation) {
      $('invite-host').textContent = invitation.host + ':' + invitation.port;
      $('invite-grants').textContent = [[1,'remote'],[2,'glasses']].filter(([bit]) => invitation.grants & bit).map(([,key]) => text(key)).join(' / ');
      $('app-note').textContent = text(invitation.grants & 2 ? 'app-note' : 'glassesMissing');
    }
    $('browser-pair').textContent = text(knownPc() ? 'connect' : 'browser-pair');
    $('browser-pair').disabled = !!active || blocked || !supported || !productKey || !invitation || !(invitation.grants & 1);
    $('open-app').hidden = $('app-note').hidden = $('android-app').hidden = !android;
    $('open-app').disabled = !android || !!active || !invitation;
    $('register').disabled = !!active || blocked || !supported || !module || !productKey;
    $('remove-all').disabled = !!active;
    $('host').readOnly = $('port').readOnly = !!constrained;
    $('change-pc').hidden = !constrained; $('change-pc').disabled = !!active;
    $('cancel').hidden = !active; $('panel').hidden = !!active?.ready; $('remote').hidden = !active?.ready;
    $('remote-pc').textContent = active?.label || ''; $('android-menu-button').hidden = !android;
    $('download-app').disabled = !android || !frame || !active?.controlOpen || active.apkStatus === 'apkLoading';
    $('download-app').hidden = !android || !!active?.apkUrl;
    $('handoff-app').hidden = !android;
    $('handoff-app').disabled = !frame || !active?.ready || active.handoffStatus === 'handoffLoading';
    $('handoff-app').textContent = text(active?.appUrl ? 'open-app' : 'handoff-app');
    $('handoff-status').hidden = !active?.handoffStatus;
    $('handoff-status').textContent = active?.handoffStatus ? text(active.handoffStatus) : '';
    if (active?.handoffStatus === 'handoffReady' && !active.appGlasses)
      $('handoff-status').textContent += ' ' + text('glassesMissing');
    $('save-apk').hidden = !android || !active?.apkUrl;
    if (active?.apkUrl) {
      $('save-apk').href = active.apkUrl;
      $('save-apk').textContent = text('save-apk') + ' (' + active.apkVersion + ')';
    } else {
      $('save-apk').removeAttribute('href');
    }
    $('apk-status').hidden = !active?.apkStatus;
    $('apk-status').textContent = active?.apkStatus ? text(active.apkStatus) : '';
    $('saved-section').hidden = devices.length === 0; $('saved').replaceChildren();
    for (const device of devices) {
      const row = doc.createElement('div'), name = doc.createElement('span'), connect = doc.createElement('button'), remove = doc.createElement('button');
      const first = device.addresses[0];
      row.className = 'saved-pc'; name.textContent = device.name || first.host + ':' + first.port;
      connect.type = remove.type = 'button'; connect.textContent = text('connect'); remove.textContent = text('forget');
      connect.className = 'primary'; remove.className = 'text danger';
      connect.disabled = !!active || blocked || !supported || !productKey; remove.disabled = !!active;
      connect.addEventListener('click', () => select(device));
      remove.addEventListener('click', () => { void removeSaved(device); });
      row.append(name, connect, remove); $('saved').append(row);
      // Addresses that worked, newest first. The last one stays; removing the PC is the way to drop it.
      for (const address of device.addresses) {
        const line = doc.createElement('div'), where = doc.createElement('span'), drop = doc.createElement('button');
        line.className = 'saved-address'; drop.type = 'button'; drop.className = 'text danger';
        where.textContent = address.host + ':' + address.port + ' · ' + text('lastConnected').replace('{0}', when(address.last));
        drop.textContent = text('forget'); drop.hidden = device.addresses.length === 1; drop.disabled = !!active;
        drop.addEventListener('click', () => { void removeAddress(device, address); });
        line.append(where, drop); $('saved').append(line);
      }
    }
  }
  async function refresh() {
    const generation = ++revision;
    let saved;
    try { saved = await api.loadDevices(win.localStorage); }
    catch { if (!disposed && revision === generation) { blocked = true; status('storeError'); } return false; }
    if (disposed || revision !== generation) { wipe(saved); return false; }
    wipe(devices); devices = saved; blocked = false;
    if (!devices.length) $('pair-box').open = true; // nothing saved: the code form is the way in
    render(); return true;
  }
  function cancel(key = 'cancelled') {
    const old = active; active = null; old?.abort.abort(); frame?.close(); frame = null;
    clearTimeout(old?.appTimer); if (old) old.appUrl = null;
    if (old?.apkUrl) win.URL.revokeObjectURL(old.apkUrl);
    $('android-menu').hidePopover?.();
    $('code').value = ''; status(key); render();
  }
  function reload(selection) {
    try { win.sessionStorage.setItem(SELECTED, selection); }
    catch { status('selectionError'); return; }
    cancel(); clearInvitation(); win.location.reload();
  }
  function constrain(addresses) {
    const servers = addresses.map(a => lanServer(a.host, a.port));
    if (constrained) return servers.every(server => constrained.has(server));
    const origins = addresses.flatMap(({ host, port }) => {
      const http = new URL(lanServer(host, port)), https = new URL(http); https.protocol = 'https:'; https.port = String(port);
      return [http.origin, https.origin];
    });
    const policy = doc.createElement('meta'); policy.httpEquiv = 'Content-Security-Policy';
    policy.content = `connect-src 'self' ${[...new Set(origins)].join(' ')} 'unsafe-webtransport-hashes'`;
    doc.head.append(policy); constrained = new Set(servers);
    $('host').value = addresses[0].host; $('port').value = String(addresses[0].port); render(); return true;
  }
  function begin(key) {
    if (disposed || active || blocked || !supported || !productKey) return null;
    const op = { abort:new AbortController(), ready:false }; active = op; status(key); render(); return op;
  }
  // extra: an address not saved yet (a QR for a saved PC); it is saved once it worked.
  async function connect(op, device, extra = []) {
    if (!current(op)) return;
    status('connecting');
    const spki = new Uint8Array(device.spki);
    const address = await api.chooseAddress({ ...device, addresses: [...extra, ...device.addresses] }, { signal: op.abort.signal });
    if (!current(op)) return;
    op.reached = true; op.label = device.name || address.host + ':' + address.port;
    let grants = device.grants, name = device.name;
    const edit = change => queueEdit(() => api.editDevice(win.localStorage, spki, change));
    op.mounting = true;
    let mounted;
    try {
      mounted = await api.mountDeviceFrame({ device:{ ...device, ...address }, phoneName:phoneName(),
        container:$('viewport'), storage:settingsStorage, productKey, signal:op.abort.signal,
        onReady() { if (current(op)) { op.ready = true; status('connected'); render(); } },
        onControlChange(open) {
          if (current(op)) { op.controlOpen = open; render(); }
          if (open) void edit(d => { d.addresses = withAddress(d.addresses, address.host, address.port, Date.now()); });
        },
        onRegistration(value) { if (value !== grants) { grants = value; void edit(d => { d.grants = value; }); } },
        onPcName(value) { if (value && value !== name) { name = value; void edit(d => { d.name = value; }); } },
        // A failed mount is reported by the throw below, so the caller can still register again.
        onClose() { if (current(op) && !op.mounting) cancel(op.ready ? 'disconnected' : 'failed'); },
      });
    } finally { op.mounting = false; }
    if (!current(op)) { mounted.close(); return; }
    frame = mounted; render();
  }
  async function prepareApk() {
    const op = active;
    if (!android || !frame || !op?.controlOpen || op.apkUrl || op.apkStatus === 'apkLoading') return;
    op.apkStatus = 'apkLoading'; render();
    try {
      const { blob, version } = await frame.downloadApk();
      if (!current(op)) return;
      op.apkUrl = win.URL.createObjectURL(blob); op.apkVersion = version; op.apkStatus = 'apkReady';
    } catch { if (current(op)) op.apkStatus = 'apkFailed'; }
    render();
  }
  async function handoffApp() {
    const op = active;
    if ($('handoff-app').disabled || $('handoff-app').hidden) return;
    if (op.appUrl && performance.now() < op.appExpiry) {
      const url = op.appUrl; op.appUrl = null; clearTimeout(op.appTimer);
      op.handoffStatus = null; render(); win.location.assign(url); return;
    }
    op.appUrl = null; op.handoffStatus = 'handoffLoading'; render();
    op.appExpiry = performance.now() + 55000;
    let invitation;
    try {
      invitation = await frame.appInvitation();
      if (!current(op)) return;
      if (performance.now() >= op.appExpiry) throw Error('App invitation expired');
      op.appGlasses = !!(invitation.grants & 2);
      op.appUrl = androidIntent(invitation); op.handoffStatus = 'handoffReady';
      // Keep app launch on a separate user tap, independent of network latency.
      op.appTimer = setTimeout(() => {
        op.appUrl = null; op.handoffStatus = null; if (current(op)) render();
      }, op.appExpiry - performance.now());
    } catch { if (current(op)) op.handoffStatus = 'handoffFailed'; }
    finally { invitation?.invite.fill(0); }
    render();
  }
  function select(device) {
    if (active) return;
    if (!constrain(device.addresses)) { reload(encodeBase64url(device.spki)); return; }
    const op = begin('connecting'); if (!op) return;
    void connect(op, device).catch(() => { if (current(op)) cancel('failed'); });
  }
  async function register(qr) {
    let password, result, endpoint, op;
    try {
      const host = qr ? invitation.host : $('host').value, portText = qr ? String(invitation.port) : $('port').value;
      if (!/^[1-9][0-9]{0,4}$/.test(portText) || String(Number(portText)) !== portText) throw Error();
      endpoint = { host, port:Number(portText) }; lanServer(host, endpoint.port);
      if (!qr) {
        const value = $('code').value; $('code').value = '';
        if (value.length !== 6 || !/^[0-9]{6}$/.test(value) || !module) throw Error();
        password = new TextEncoder().encode(value);
      }
      const known = qr ? knownPc() : null;
      if (!constrain(known ? [endpoint, ...known.addresses] : [endpoint])) { reload('choose'); return; }
      if (known) {
        // The same PC at a new address: no new registration while the saved one still works.
        // Only when the PC was reached but refused it (removed on the PC) register again.
        op = begin('connecting'); if (!op) return;
        try { await connect(op, known, [{ ...endpoint, last:0 }]); clearInvitation(); render(); return; }
        catch { if (!current(op)) return; if (!op.reached) { cancel('failed'); return; } }
        status('registering');
      } else { op = begin('registering'); if (!op) return; }
      const options = { server:lanServer(host,endpoint.port), label:phoneName() || text('label'), signal:op.abort.signal };
      result = qr ? await api.enrollWithInvite({ ...options, ...invitation }) : await api.pairWithCode({ ...options, module, code:password });
      if (!current(op)) return;
      if (!(result.grants & 1)) throw Error();
      if (qr) clearInvitation();
      try { await api.saveDevice(win.localStorage, { ...endpoint, ...result }); }
      catch { if (current(op)) cancel('saveError'); return; }
      if (!await refresh()) { if (current(op)) cancel('storeError'); return; }
      const saved = devices.find(d => sameKey(d.spki, result.spki));
      if (current(op)) await connect(op, saved);
    } catch { if (op ? current(op) : !disposed) { if (op) cancel('failed'); else status('invalidInput'); } }
    finally { password?.fill(0); result?.secret.fill(0); render(); }
  }
  async function removeAddress(device, address) {
    if (active) return;
    await edits; // A connection's last edits finish first.
    try {
      await api.editDevice(win.localStorage, device.spki, d => {
        if (d.addresses.length > 1) d.addresses = d.addresses.filter(a => a.host !== address.host || a.port !== address.port);
      });
      if (await refresh()) status('removed');
    } catch { blocked = true; status('storeError'); }
    render();
  }
  async function removeSaved(device) {
    if (active) return;
    try { await api.forgetDevice(win.localStorage, device.spki); if (await refresh()) status('removed'); }
    catch { blocked = true; status('storeError'); }
    render();
  }
  function dispose() {
    if (disposed) return;
    cancel(); disposed = true; ++revision; clearInvitation(); clearIOSInvite(); wipe(devices); devices = [];
    stopOffline?.();
    for (const remove of listeners) remove();
  }
  if (win.top !== win) { win.SpatialRemoteEntryLink?.(); status('embedded'); return { dispose }; }
  const showTestFlight = /\biPhone\b/i.test(win.navigator.userAgent) && !!api.testFlightPublicLink;
  $('ios-beta').hidden = !showTestFlight;
  if (showTestFlight) $('ios-testflight').href = api.testFlightPublicLink;
  listen($('language'),'change',() => {
    language = $('language').value === 'ja' ? 'ja' : 'en';
    if (!savedPhoneName()) $('label').value = text('label');
    render();
  });
  listen($('label'),'change',() => {
    const name = $('label').value.trim();
    if (!validDeviceName(name)) { $('label').value = savedPhoneName() || text('label'); return; }
    $('label').value = name;
    try { win.localStorage.setItem(PHONE_NAME, name); } catch {}
  });
  listen($('pair-form'),'submit',event => { event.preventDefault(); if (!$('register').disabled) void register(false); });
  listen($('browser-pair'),'click',() => { if (!$('browser-pair').disabled) void register(true); });
  listen($('cancel'),'click',() => cancel()); listen($('disconnect'),'click',() => cancel('disconnected'));
  listen($('download-app'),'click',() => { void prepareApk(); });
  listen($('handoff-app'),'click',() => { void handoffApp(); });
  listen($('change-pc'),'click',() => reload('choose'));
  listen($('remove-all'),'click',() => {
    if (active) return;
    try { api.forgetAllDevices(win.localStorage); void refresh().then(ok => { if (ok) status('removed'); render(); }); }
    catch { blocked = true; status('storeError'); render(); }
  });
  listen($('ios-copy'),'click',async () => {
    if (!ios || !iosInvite || disposed || $('ios-copy').hidden) return;
    try {
      await win.navigator.clipboard.writeText(iosInvite);
      clearIOSInvite(); status('iosCopied'); render();
    } catch { status('iosCopyFailed'); }
  });
  listen($('ios-open'),'click',() => {
    if (!ios || disposed) return;
    // iOS custom schemes have no package binding. Only the public endpoint may travel here.
    const url = iosEndpoint ? `nyanreal://connect?host=${iosEndpoint.host}&port=${iosEndpoint.port}` : 'nyanreal://connect';
    clearIOSInvite(); status('iosOpening'); render(); win.location.assign(url);
  });
  listen($('open-app'),'click',() => {
    if ($('open-app').disabled) return;
    const url = androidIntent(invitation); clearInvitation(); cancel('app'); win.location.assign(url);
  });
  listen(win,'storage',event => {
    if (ios || event.storageArea !== win.localStorage || event.key !== null && event.key !== DEVICE_STORE_KEY) return;
    cancel('changed'); void refresh();
  });
  listen(win,'pagehide',dispose);
  // A BFCache document must not revive its already closed credential owner.
  win.addEventListener('pageshow', event => { if (event.persisted) win.location.reload(); });
  $('label').value = savedPhoneName() || text('label'); render();
  let hadLink = false, selection = null;
  try {
    const value = win.SpatialRemoteEntryLink(); hadLink = value !== null;
    if (hadLink) {
      const parsed = await api.parsePairingLink(value);
      if (ios && !disposed) {
        iosEndpoint = { host:parsed.host, port:parsed.port };
        iosInvite = value; // The validated official HTTPS link stays in this closure until an explicit copy.
        iosInviteTimer = setTimeout(() => { clearIOSInvite(); render(); }, 60000);
      }
      if (disposed || ios) parsed.invite.fill(0); else invitation = parsed;
    }
  } catch { hadLink = true; status('invalidLink'); }
  // Native registration uses its own Keychain. Skip browser credentials, Wasm and LAN access.
  if (ios) {
    if (message === 'loading') status('ready');
    render(); return { dispose };
  }
  try { selection = win.sessionStorage.getItem(SELECTED); win.sessionStorage.removeItem(SELECTED); } catch {}
  if (selection === 'choose') $('pair-box').open = true;
  await refresh();
  if (disposed) return { dispose };
  if (!hadLink && !blocked) status(supported ? 'loading' : 'unsupported');
  if (!supported && !blocked) status('unsupported');
  render();
  if (supported) {
    stopOffline = api.watchOffline(win, key => { if (!disposed) { offlineStatus = key; render(); } });
    void api.loadModule().then(value => { if (!disposed) { module = value; render(); } }, () => { if (!disposed) { status('toolsError'); render(); } });
    try { productKey = await api.loadKey(); }
    catch { if (!disposed) { status('toolsError'); render(); } return { dispose }; }
    if (!disposed) {
      if (!blocked && message === 'loading') status('ready'); render();
      if (!hadLink && !blocked) {
        const selected = selection ? devices.find(d => encodeBase64url(d.spki) === selection) : devices.length === 1 ? devices[0] : null;
        if (selected) {
          const generation = revision;
          const permission = await localNetworkPermission(win);
          if (!disposed && !active && !blocked && revision === generation && devices.includes(selected)) {
            if (permission === 'granted') select(selected);
            else { status(permission === 'denied' ? 'networkDenied' : 'networkPrompt'); render(); }
          }
        }
      }
    }
  }
  return { dispose };
}

if (globalThis.document) void startLauncher().catch(() => {
  document.getElementById('status').textContent = 'Unable to start secure remote. / 安全なリモコンを開始できませんでした。';
});
