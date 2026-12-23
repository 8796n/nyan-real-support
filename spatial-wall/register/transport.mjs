// SPDX-License-Identifier: MIT
const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');

function decode(text) {
  const bytes = Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0));
  if (encode(bytes) !== text || !bytes.some(Boolean)) throw Error('Invalid encoding');
  return bytes;
}

function privateAddress(host) {
  const parts = host.split('.');
  if (parts.length !== 4 || parts.some(p => !/^(0|[1-9][0-9]{0,2})$/.test(p) || Number(p) > 255)) return false;
  const [a,b] = parts.map(Number);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254);
}

export function takeInvitation() {
  try {
    const link = globalThis.takeLicenseLink?.();
    if (!link || link.length > 180) return null;
    const fields = /^#v=1&host=([.0-9]{7,15})&port=([1-9][0-9]{0,4})&cert=([\w-]{43})&invite=([\w-]{43})$/.exec(link);
    if (!fields || !privateAddress(fields[1]) || Number(fields[2]) > 65535) return null;
    const host = fields[1], port = Number(fields[2]);
    const cert = decode(fields[3]), invite = decode(fields[4]);
    const policy = document.createElement('meta');
    policy.httpEquiv = 'Content-Security-Policy';
    policy.content = "connect-src 'self' https://" + host + ':' + port + " 'unsafe-webtransport-hashes'";
    document.head.append(policy);
    return Object.freeze({host, port, cert, invite});
  } catch { return null; }
}

// Reject unrelated QR contents locally. Only the PC verifies the signature and revocation policy.
export function normalizeLicense(text) {
  if (typeof text !== 'string' || text.length > 4096) return '';
  const value = text.replace(/[ \t\r\n]/g, '');
  if (!/^[\w-]{179}$/.test(value)) return '';
  try {
    const bytes = decode(value);
    const header = 'SpatialWall-License\0\x01\x01';
    const valid = bytes.length === 134 && bytes.subarray(0, header.length).every((b,i) => b === header.charCodeAt(i));
    bytes.fill(0);
    return valid ? value : '';
  } catch { return ''; }
}

// Require explicit hash support even on browsers that expose WebTransport
// but ignore unknown option members. Invalid URL, no network activity.
function supportsPin() {
  if (!globalThis.isSecureContext || typeof WebTransport !== 'function') return false;
  const marker = {};
  try {
    const probe = new WebTransport(':', {get serverCertificateHashes() { throw marker; }});
    probe.closed.catch(() => {});
    probe.close();
    return false;
  } catch (e) { return e === marker; }
}

const inFlight = new WeakSet();
export async function sendLicense(ticket, text, {signal} = {}) {
  const value = normalizeLicense(text);
  if (!value) return 'invalid';
  if (!ticket || !ticket.invite.some(Boolean)) return 'expired';
  if (!supportsPin()) return 'unsupported';
  if (inFlight.has(ticket)) return 'failed';
  inFlight.add(ticket);
  let transport, frame, timer, cancel, finished = false;
  try {
    signal?.throwIfAborted();
    transport = new WebTransport('https://' + ticket.host + ':' + ticket.port + '/remote-v2', {
      serverCertificateHashes: [{algorithm:'sha-256', value:ticket.cert.slice()}]
    });
    transport.closed.catch(() => {});
    // One outer deadline allows the browser's local network permission prompt.
    const stop = new Promise((_, reject) => {
      cancel = () => reject(new DOMException('Cancelled','AbortError'));
      signal?.addEventListener('abort', cancel, {once:true});
      timer = setTimeout(() => reject(Error('Deadline')), 45000);
    });
    const exchange = async () => {
      await transport.ready;
      if (finished) return 'failed';
      const stream = await transport.createBidirectionalStream();
      if (finished) return 'failed';
      signal?.throwIfAborted();
      // The opening frame is the only request. Keep the send half open until
      // the reply arrives; the transport treats early EOF as cancellation.
      const message = '/license-v1\nLicense ' + encode(ticket.invite) + ' ' + value;
      frame = new Uint8Array(5 + message.length);
      new DataView(frame.buffer).setUint32(0, message.length + 1);
      frame[4] = 1;
      new TextEncoder().encodeInto(message, frame.subarray(5));
      const writer = stream.writable.getWriter();
      await writer.write(frame);
      const reader = stream.readable.getReader();
      const reply = new Uint8Array(6);
      let length = 0;
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) break;
        if (chunk.value.length > reply.length - length) return 'failed';
        reply.set(chunk.value, length);
        length += chunk.value.length;
      }
      if (length !== reply.length || new DataView(reply.buffer).getUint32(0) !== 2 || reply[4] !== 2) return 'failed';
      return [null,'received','invalid','revoked','expired'][reply[5]] || 'failed';
    };
    const status = await Promise.race([exchange(), stop]);
    if (status === 'received' || status === 'expired') ticket.invite.fill(0);
    return status;
  } catch {
    if (signal?.aborted) throw new DOMException('Cancelled','AbortError');
    return 'failed';
  } finally {
    finished = true;
    clearTimeout(timer);
    if (cancel) signal?.removeEventListener('abort', cancel);
    frame?.fill(0);
    try { transport?.close(); } catch {}
    inFlight.delete(ticket);
  }
}
