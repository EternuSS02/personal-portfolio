// Where the server keeps its data.
// On Vercel (or anywhere REDIS_URL is set) it uses Redis, because functions can't write files.
// Everywhere else (your PC, Docker, CI) it uses server/data/store.json, so it works with no setup.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from 'redis';

// REDIS_URL comes from Vercel's Redis integration (KV_URL is the name some other integrations use)
const url = process.env.REDIS_URL || process.env.KV_URL;

// One connection per running function, opened on first use and reused after that
let ready = null;
const redis = () =>
  (ready ??= (() => {
    const client = createClient({
      url,
      // give up after a few quick retries, so a request fails fast instead of hanging
      socket: { connectTimeout: 5000, reconnectStrategy: (retries) => (retries > 2 ? new Error('Redis unreachable') : 200) },
    });
    client.on('error', (err) => console.error('redis:', err.message)); // log it, don't crash the function
    client.on('end', () => (ready = null)); // connection gone for good: open a new one next time
    return client.connect().catch((err) => {
      ready = null; // try again on the next request
      throw err;
    });
  })());

// Redis stores text, so objects (like the WakaTime token) go in as JSON
const parse = (v) => {
  if (v == null) return null;
  try { return JSON.parse(v); } catch { return v; }
};

// File version: everything in one JSON file, loaded once and written back after each change.
// On Vercel without Redis it falls back to /tmp, the only writable folder there (wiped often).
const dir = process.env.VERCEL ? os.tmpdir() : path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');
const FILE = path.join(dir, 'store.json');
let data = null;
const load = async () => (data ??= JSON.parse(await fs.readFile(FILE, 'utf8').catch(() => '{}')));
const save = async () => {
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
};
const onceMemory = new Map();

export const store = {
  kind: url ? 'redis' : 'file',

  async get(key) {
    if (url) return parse(await (await redis()).get(key));
    return (await load())[key] ?? null;
  },

  async set(key, value) {
    if (url) return (await redis()).set(key, JSON.stringify(value));
    (await load())[key] = value;
    await save();
  },

  // +1 and return the new number (the view counter)
  async incr(key) {
    if (url) return (await redis()).incr(key);
    const d = await load();
    d[key] = (d[key] || 0) + 1;
    await save();
    return d[key];
  },

  // add to the front of a list (the contact-form inbox)
  async push(key, value) {
    if (url) return (await redis()).lPush(key, JSON.stringify(value));
    const d = await load();
    (d[key] ||= []).unshift(value);
    await save();
  },

  // true the first time a key is seen, false again until `seconds` have passed
  async once(key, seconds) {
    if (url) return (await (await redis()).sendCommand(['SET', key, '1', 'NX', 'EX', String(seconds)])) === 'OK';
    const now = Date.now(), seen = onceMemory.get(key);
    if (seen && now - seen < seconds * 1000) return false;
    onceMemory.set(key, now);
    return true;
  },
};
