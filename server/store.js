// Where the server keeps its data.
// On Vercel (or anywhere the Upstash keys are set) it uses Redis, because functions can't write files.
// Everywhere else (your PC, Docker, CI) it uses server/data/store.json, so it works with no setup.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Redis } from '@upstash/redis';

const useRedis = Boolean(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL);
const redis = useRedis ? Redis.fromEnv() : null;

// File version: everything in one JSON file, loaded once and written back after each change.
const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'store.json');
let data = null;
const load = async () => (data ??= JSON.parse(await fs.readFile(FILE, 'utf8').catch(() => '{}')));
const save = async () => {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
};
const onceMemory = new Map();

export const store = {
  kind: useRedis ? 'redis' : 'file',

  async get(key) {
    if (redis) return redis.get(key);
    return (await load())[key] ?? null;
  },

  async set(key, value) {
    if (redis) return redis.set(key, value);
    (await load())[key] = value;
    await save();
  },

  // +1 and return the new number (the view counter)
  async incr(key) {
    if (redis) return redis.incr(key);
    const d = await load();
    d[key] = (d[key] || 0) + 1;
    await save();
    return d[key];
  },

  // add to the front of a list (the contact-form inbox)
  async push(key, value) {
    if (redis) return redis.lpush(key, value);
    const d = await load();
    (d[key] ||= []).unshift(value);
    await save();
  },

  // true the first time a key is seen, false again until `seconds` have passed
  async once(key, seconds) {
    if (redis) return (await redis.set(key, 1, { nx: true, ex: seconds })) === 'OK';
    const now = Date.now(), seen = onceMemory.get(key);
    if (seen && now - seen < seconds * 1000) return false;
    onceMemory.set(key, now);
    return true;
  },
};
