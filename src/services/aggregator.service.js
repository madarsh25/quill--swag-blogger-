import { fetchHackerNewsArticles } from "./hackernews.service.js";
import { fetchMediumArticles } from "./medium.service.js";
import { fetchDevtoArticles } from "./devto.service.js";
import { fetchStackExchangeArticles } from "./stackexchange.service.js";
import { CATEGORIES } from "./categorizer.service.js";

export const VALID_SOURCES = ["hackernews", "medium", "devto", "stackexchange"];
export const VALID_CATEGORIES = CATEGORIES;

const PROVIDERS = {
  hackernews: fetchHackerNewsArticles,
  medium: fetchMediumArticles,
  devto: fetchDevtoArticles,
  stackexchange: fetchStackExchangeArticles,
};

const normalizeUrlKey = (url = "") => {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname}${parsed.pathname}`.replace(/\/+$/, "").toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
};

const deduplicateItems = (items) => {
  const seenIds = new Set();
  const seenUrls = new Set();
  const seenTitles = new Set();
  const unique = [];

  for (const item of items) {
    const { article } = item;
    const urlKey = normalizeUrlKey(article.url);
    const titleKey = article.title.toLowerCase();

    if (seenIds.has(article.id) || seenUrls.has(urlKey) || seenTitles.has(titleKey)) {
      continue;
    }

    seenIds.add(article.id);
    seenUrls.add(urlKey);
    seenTitles.add(titleKey);
    unique.push(item);
  }

  return unique;
};

const computeRankingScore = (item) => {
  const ageHours = Math.max(
    1,
    (Date.now() - new Date(item.article.publishedAt).getTime()) / (1000 * 60 * 60),
  );
  const engagement = Math.log10(Math.max(1, item._score) + 1) * 18;
  const recency = 48 / Math.pow(ageHours + 2, 0.75);
  return engagement + recency;
};

const interleaveBySource = (items) => {
  const buckets = {
    devto: [],
    hackernews: [],
    stackexchange: [],
    medium: [],
  };

  for (const item of items) {
    if (buckets[item.article.source]) {
      buckets[item.article.source].push(item);
    }
  }

  const result = [];
  const order = ["devto", "hackernews", "stackexchange", "medium"];
  let remaining = true;

  while (remaining) {
    remaining = false;
    for (const src of order) {
      if (buckets[src].length > 0) {
        result.push(buckets[src].shift());
        remaining = true;
      }
    }
  }

  return result;
};

export const getAggregatedFeed = async ({
  category = null,
  source = null,
  sort = "foryou",
  page = 1,
  limit = 12,
} = {}) => {
  const targetSources = source ? [source] : VALID_SOURCES;

  const settled = await Promise.allSettled(
    targetSources.map((src) => PROVIDERS[src]()),
  );

  const providerStatus = {};
  const rawItems = [];

  settled.forEach((res, idx) => {
    const src = targetSources[idx];
    if (res.status === "fulfilled") {
      rawItems.push(...res.value.articles);
      providerStatus[src] = {
        ok: true,
        count: res.value.articles.length,
        fromCache: Boolean(res.value.fromCache),
        stale: Boolean(res.value.stale),
      };
    } else {
      providerStatus[src] = {
        ok: false,
        count: 0,
        error: res.reason?.message || "Provider unavailable",
      };
    }
  });

  let filtered = deduplicateItems(rawItems);

  if (category) {
    filtered = filtered.filter((item) => item.article.category === category);
  }

  if (sort === "latest") {
    filtered.sort(
      (a, b) =>
        new Date(b.article.publishedAt).getTime() -
        new Date(a.article.publishedAt).getTime(),
    );
  } else if (sort === "trending") {
    filtered.sort((a, b) => computeRankingScore(b) - computeRankingScore(a));
  } else {
    filtered.sort((a, b) => computeRankingScore(b) - computeRankingScore(a));
    filtered = interleaveBySource(filtered);
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const offset = (page - 1) * limit;
  const paginated = filtered.slice(offset, offset + limit).map((item) => item.article);

  return {
    data: paginated,
    page,
    limit,
    total,
    totalPages,
    providers: providerStatus,
  };
};
