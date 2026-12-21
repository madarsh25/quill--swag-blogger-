import { normalizeArticle } from "../utils/normalizeArticle.js";
import { CACHE_TTLS, getCached, getStaleCached, setCached } from "./cache.service.js";

const DEVTO_BASE = "https://dev.to/api/articles";

const DEVTO_ENDPOINTS = [
  { url: `${DEVTO_BASE}?per_page=10`, hint: "tech" },
  { url: `${DEVTO_BASE}/latest?per_page=8`, hint: "tech" },
  { url: `${DEVTO_BASE}?tag=career&per_page=8`, hint: "career" },
  { url: `${DEVTO_BASE}?tag=interview&per_page=6`, hint: "interviews" },
  { url: `${DEVTO_BASE}?tag=discuss&per_page=6`, hint: "experiences" },
];

const fetchDevtoEndpoint = async ({ url, hint }) => {
  const headers = {
    Accept: "application/vnd.forem.api-v1+json",
    "User-Agent": "swag-blogger-aggregator/1.0",
  };
  if (process.env.DEVTO_API_KEY) {
    headers["api-key"] = process.env.DEVTO_API_KEY;
  }

  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`DEV Community API returned HTTP ${res.status}`);
  }

  const items = await res.json();
  if (!Array.isArray(items)) return [];

  return items
    .filter((item) => item && item.id && item.title && item.url)
    .map((item) => {
      const tags = Array.isArray(item.tag_list)
        ? item.tag_list
        : typeof item.tags === "string"
          ? item.tags.split(",").map((t) => t.trim())
          : [];

      const authorName = item.user?.name || item.user?.username || "DEV Writer";

      return normalizeArticle({
        id: `devto_${item.id}`,
        title: item.title,
        description: item.description || "Read this article on DEV Community.",
        author: authorName,
        source: "devto",
        categoryHint: hint,
        tags,
        image: item.cover_image || item.social_image || null,
        url: item.url,
        publishedAt: item.published_at || item.created_at || Date.now(),
        score: item.positive_reactions_count || 0,
        meta: {
          username: item.user?.username || null,
          readingTimeMinutes: item.reading_time_minutes || null,
          reactionsCount: item.positive_reactions_count ?? 0,
        },
      });
    });
};

export const fetchDevtoArticles = async () => {
  const cacheKey = "provider:devto";
  const cached = getCached(cacheKey);
  if (cached) {
    return { articles: cached, fromCache: true };
  }

  try {
    const results = await Promise.allSettled(DEVTO_ENDPOINTS.map(fetchDevtoEndpoint));
    const articles = results
      .filter((r) => r.status === "fulfilled")
      .flatMap((r) => r.value);

    if (articles.length === 0) {
      const firstErr = results.find((r) => r.status === "rejected")?.reason;
      throw firstErr || new Error("No DEV Community articles retrieved");
    }

    setCached(cacheKey, articles, CACHE_TTLS.devto);
    return { articles, fromCache: false };
  } catch (error) {
    const stale = getStaleCached(cacheKey);
    if (stale) {
      return { articles: stale, fromCache: true, stale: true, error: error.message };
    }
    throw error;
  }
};
