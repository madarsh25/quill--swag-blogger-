const store = new Map();

export const CACHE_TTLS = {
  hackernews: Number(process.env.HN_CACHE_TTL_MS) || 12 * 60 * 1000,          // 12 minutes
  medium: Number(process.env.MEDIUM_CACHE_TTL_MS) || 45 * 60 * 1000,          // 45 minutes
  devto: Number(process.env.DEVTO_CACHE_TTL_MS) || 20 * 60 * 1000,            // 20 minutes
  stackexchange: Number(process.env.STACKEXCHANGE_CACHE_TTL_MS) || 15 * 60 * 1000, // 15 minutes
};

export const getCached = (key) => {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    return null;
  }
  return entry.data;
};

export const getStaleCached = (key) => {
  const entry = store.get(key);
  return entry ? entry.data : null;
};

export const setCached = (key, data, ttlMs) => {
  store.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
    updatedAt: Date.now(),
  });
};

export const clearCache = (key) => {
  if (key) {
    store.delete(key);
  } else {
    store.clear();
  }
};
