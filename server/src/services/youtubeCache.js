const cache = new Map();
let quotaBlockedUntil = 0;
const TTL_MS = 6 * 60 * 60 * 1000;
const QUOTA_COOLDOWN_MS = 30 * 60 * 1000;

const keyFor = (query) => String(query || '').trim().toLowerCase().replace(/\s+/g, ' ');

export function getYouTubeCache(query) {
  const key = keyFor(query);
  const hit = cache.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }
  return hit.value.map(item => ({ ...item, metadata: { ...(item.metadata || {}), cached: true } }));
}

export function setYouTubeCache(query, value) {
  if (!Array.isArray(value) || !value.length) return;
  cache.set(keyFor(query), { value, expiresAt: Date.now() + TTL_MS });
}

export function isYouTubeQuotaBlocked() {
  return quotaBlockedUntil > Date.now();
}

export function blockYouTubeQuota() {
  quotaBlockedUntil = Date.now() + QUOTA_COOLDOWN_MS;
}

export function youtubeCacheStats() {
  return { entries: cache.size, quotaBlocked: isYouTubeQuotaBlocked() };
}
