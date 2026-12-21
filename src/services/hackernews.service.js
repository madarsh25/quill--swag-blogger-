import { normalizeArticle } from "../utils/normalizeArticle.js";
import { CACHE_TTLS, getCached, getStaleCached, setCached } from "./cache.service.js";

const HN_BASE = "https://hacker-news.firebaseio.com/v0";

const fetchJson = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) {
    throw new Error(`Hacker News API returned HTTP ${res.status}`);
  }
  return res.json();
};

const fetchItem = async (id) => {
  try {
    return await fetchJson(`${HN_BASE}/item/${id}.json`);
  } catch {
    return null;
  }
};

export const fetchHackerNewsArticles = async () => {
  const cacheKey = "provider:hackernews";
  const cached = getCached(cacheKey);
  if (cached) {
    return { articles: cached, fromCache: true };
  }

  try {
    const [topIds, newIds, askIds, showIds] = await Promise.all([
      fetchJson(`${HN_BASE}/topstories.json`),
      fetchJson(`${HN_BASE}/newstories.json`),
      fetchJson(`${HN_BASE}/askstories.json`),
      fetchJson(`${HN_BASE}/showstories.json`),
    ]);

    const selectedIds = Array.from(
      new Set([
        ...(topIds || []).slice(0, 12),
        ...(newIds || []).slice(0, 6),
        ...(askIds || []).slice(0, 6),
        ...(showIds || []).slice(0, 6),
      ]),
    );

    const items = await Promise.all(selectedIds.map(fetchItem));

    const articles = items
      .filter((item) => item && !item.deleted && !item.dead && item.title)
      .map((item) => {
        const hnUrl = `https://news.ycombinator.com/item?id=${item.id}`;
        const hint = item.title.toLowerCase().startsWith("ask hn") ? "experiences" : "tech";

        return normalizeArticle({
          id: `hn_${item.id}`,
          title: item.title,
          description:
            item.text ||
            `${item.score || 0} points · ${item.descendants || 0} comments on Hacker News`,
          author: item.by || "hn_user",
          source: "hackernews",
          categoryHint: hint,
          image: null,
          url: item.url || hnUrl,
          publishedAt: item.time ? item.time * 1000 : Date.now(),
          score: item.score || 0,
        });
      });

    if (articles.length === 0) {
      throw new Error("No Hacker News stories retrieved");
    }

    setCached(cacheKey, articles, CACHE_TTLS.hackernews);
    return { articles, fromCache: false };
  } catch (error) {
    const stale = getStaleCached(cacheKey);
    if (stale) {
      return { articles: stale, fromCache: true, stale: true, error: error.message };
    }
    throw error;
  }
};
