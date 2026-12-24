// SPDX-License-Identifier: MIT
// Copyright (C) 2026 8796n <info@8796.jp>
import { lanServer, encodeBase64url, decodeBase64url, validateSpki, validGrants } from './connection-data.mjs';
// v3 keeps several addresses per PC. Saved v2 registrations belong to the PC's previous
// registration store, which every PC dropped with the same change, so they are not read.
export const DEVICE_STORE_KEY = 'spatial-wall.devices.v3';
export const MAX_ADDRESSES = 8;
const KEY = DEVICE_STORE_KEY, MAX_DEVICES = 16, MAX_BYTES = 32768;
// Existing v3 entries may predate caching the short-lived WebTransport certificate.
// A pin is only a route to the PC. Its long-lived SPKI remains the identity.
const FIELDS = 'addresses,grants,id,name,secret,spki';
const PINNED_FIELDS = 'addresses,certificateHash,grants,id,name,secret,spki';
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
function unhex(value, size) {
  if (typeof value !== 'string' || value.length !== size * 2 || !/^[0-9a-f]+$/.test(value)) throw Error();
  const bytes = Uint8Array.from(value.match(/../g), p => parseInt(p, 16));
  if (!bytes.some(b => b)) throw Error();
  return bytes;
}
// Newest first; each worked once from this browser. The PC is identified by its SPKI, never an address.
function addressList(addresses) {
  if (!Array.isArray(addresses) || addresses.length < 1 || addresses.length > MAX_ADDRESSES) throw Error();
  const seen = new Set();
  return addresses.map(address => {
    if (!address || Object.keys(address).sort().join(',') !== 'host,last,port' ||
        !Number.isSafeInteger(address.last) || address.last < 0) throw Error();
    lanServer(address.host, address.port);
    const key = address.host + ':' + address.port;
    if (seen.has(key)) throw Error();
    seen.add(key);
    return { host: address.host, port: address.port, last: address.last };
  });
}
// The PC's own name from its settings; empty until the first connection reports it.
function pcName(name) {
  if (typeof name !== 'string' || name.length > 96 || /[\u0000-\u001f\u007f]/.test(name)) throw Error();
  return name;
}
function snapshot(device) {
  if (!validGrants(device?.grants) ||
      !(device.id instanceof Uint8Array) || device.id.length !== 16 || !device.id.some(b => b) ||
      !(device.secret instanceof Uint8Array) || device.secret.length !== 32 || !device.secret.some(b => b)) throw Error();
  const record = { addresses: addressList(device.addresses), grants: device.grants, id: hex(device.id),
    name: pcName(device.name), secret: hex(device.secret), spki: encodeBase64url(device.spki) };
  const pin = device.certificateHash;
  if (pin !== undefined) {
    if (!(pin instanceof Uint8Array) || pin.length !== 32 || !pin.some(b => b)) throw Error();
    record.certificateHash = hex(pin);
  }
  return record;
}
async function validate(record) {
  const fields = record && Object.keys(record).sort().join(',');
  if (fields !== FIELDS && fields !== PINNED_FIELDS) throw Error();
  const secret = unhex(record.secret, 32);
  try {
    const device = { ...record, id: unhex(record.id, 16), secret, spki: decodeBase64url(record.spki, 1, 256) };
    if (fields === PINNED_FIELDS) device.certificateHash = unhex(record.certificateHash, 32);
    snapshot(device);
    await validateSpki(device.spki);
    return device;
  } catch { secret.fill(0); throw Error(); }
}
function wipe(devices) { for (const device of devices) device.secret.fill(0); }

// This is origin storage, not an OS keystore. It must never be passed to the UI frame.
async function read(storage) {
  const devices = [];
  try {
    const text = storage.getItem(KEY);
    if (text === null) return { text, devices };
    if (typeof text !== 'string' || text.length > MAX_BYTES) throw Error();
    const record = JSON.parse(text);
    if (!record || Object.keys(record).sort().join(',') !== 'devices,v' || record.v !== 3 ||
        !Array.isArray(record.devices) || record.devices.length > MAX_DEVICES) throw Error();
    const seen = new Set();
    for (const entry of record.devices) {
      if (seen.has(entry?.spki)) throw Error();
      seen.add(entry?.spki); devices.push(await validate(entry));
    }
    return { text, devices };
  } catch { wipe(devices); throw Error('Saved PC registrations are unavailable or invalid'); }
}
export async function loadDevices(storage) { return (await read(storage)).devices; }

function write(storage, before, devices) {
  const text = JSON.stringify({ v: 3, devices: devices.map(snapshot) });
  if (text.length > MAX_BYTES) throw Error();
  // Detect another tab's edits during async validation instead of losing them.
  if (storage.getItem(KEY) !== before) throw Error();
  storage.setItem(KEY, text);
  if (storage.getItem(KEY) !== text) throw Error();
}
// Adds or refreshes one address; past the limit the one used longest ago goes.
export function withAddress(addresses, host, port, now) {
  lanServer(host, port);
  return [{ host, port, last: now }, ...addresses.filter(a => a.host !== host || a.port !== port)]
    .sort((a, b) => b.last - a.last).slice(0, MAX_ADDRESSES);
}
// A new registration (host, port, id, secret, spki, grants). Registering the same PC again
// replaces its credential and keeps its name and the other addresses.
export async function saveDevice(storage, device, now = Date.now()) {
  let saved, current;
  try {
    // Snapshot caller-owned arrays before the first await.
    saved = await validate(snapshot({ ...device, name: '', addresses: [{ host: device?.host, port: device?.port, last: now }] }));
    current = await read(storage);
    const key = encodeBase64url(saved.spki);
    const index = current.devices.findIndex(d => encodeBase64url(d.spki) === key);
    if (index === -1) {
      if (current.devices.length === MAX_DEVICES) throw Error();
      current.devices.push(saved);
    } else {
      const old = current.devices[index];
      saved.name = old.name;
      saved.addresses = withAddress(old.addresses, saved.addresses[0].host, saved.addresses[0].port, now);
      old.secret.fill(0); current.devices[index] = saved;
    }
    write(storage, current.text, current.devices);
  } catch { throw Error('PC registration could not be saved'); }
  finally { saved?.secret.fill(0); if (current) wipe(current.devices); }
}
// Changes what the PC reports or what worked (grants, name, addresses, pin), never the credential.
export async function editDevice(storage, spki, edit) {
  const key = encodeBase64url(await validateSpki(spki));
  let current;
  try {
    current = await read(storage);
    const device = current.devices.find(d => encodeBase64url(d.spki) === key);
    if (!device) throw Error();
    const values = { grants: device.grants, name: device.name, addresses: device.addresses.map(a => ({ ...a })) };
    edit(values);
    Object.assign(device, { grants: values.grants, name: values.name, addresses: values.addresses });
    if (values.certificateHash !== undefined) device.certificateHash = values.certificateHash;
    write(storage, current.text, current.devices);
  } catch { throw Error('PC registration could not be updated'); }
  finally { if (current) wipe(current.devices); }
}
export async function forgetDevice(storage, spki) {
  const key = encodeBase64url(await validateSpki(spki));
  let current;
  try {
    current = await read(storage);
    write(storage, current.text, current.devices.filter(d => encodeBase64url(d.spki) !== key));
  } catch { throw Error('PC registration could not be removed'); }
  finally { if (current) wipe(current.devices); }
}
// This explicit operation also recovers corrupt data; loading never resets it.
export function forgetAllDevices(storage) {
  try { storage.removeItem(KEY); if (storage.getItem(KEY) !== null) throw Error(); }
  catch { throw Error('PC registrations could not be removed'); }
}
