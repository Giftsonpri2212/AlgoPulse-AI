/**
 * cacheService.js
 * Redis cache with graceful fallback (no-op if Redis is unavailable).
 */

let client = null;
let connected = false;

async function init() {
  try {
    const Redis = require('ioredis');
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    client = new Redis(redisUrl, { lazyConnect: true, connectTimeout: 3000, maxRetriesPerRequest: 1 });

    client.on('connect', () => { connected = true; console.log('✅ Redis connected'); });
    client.on('error', () => { connected = false; });

    await client.connect().catch(() => { connected = false; });
  } catch {
    connected = false;
    console.warn('⚠️  Redis unavailable — caching disabled');
  }
}

async function get(key) {
  if (!connected || !client) return null;
  try {
    const val = await client.get(key);
    return val ? JSON.parse(val) : null;
  } catch { return null; }
}

async function set(key, value, ttlSeconds = 300) {
  if (!connected || !client) return;
  try { await client.setex(key, ttlSeconds, JSON.stringify(value)); } catch {}
}

async function del(key) {
  if (!connected || !client) return;
  try { await client.del(key); } catch {}
}

module.exports = { init, get, set, del };
