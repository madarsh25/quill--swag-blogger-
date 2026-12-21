import { normalizeArticle } from "../utils/normalizeArticle.js";
import { CACHE_TTLS, getCached, getStaleCached, setCached } from "./cache.service.js";

const SE_BASE = "https://api.stackexchange.com/2.3/questions";

const SE_COMMUNITIES = [
  { site: "stackoverflow", label: "Stack Overflow", hint: "tech" },
  { site: "cs", label: "Computer Science", hint: "tech" },
  { site: "academia", label: "Academia", hint: "college" },
  { site: "workplace", label: "The Workplace", hint: "career" },
  { site: "softwareengineering", label: "Software Engineering", hint: "tech" },
  { site: "math", label: "Mathematics", hint: "college" },
  { site: "askubuntu", label: "Ask Ubuntu", hint: "tech" },
  { site: "superuser", label: "Super User", hint: "tech" },
];

let backoffUntil = 0;

const fetchCommunity = async ({ site, label, hint }) => {
  const params = new URLSearchParams({
    site,
    sort: "hot",
    order: "desc",
    pagesize: "5",
    filter: "withbody",
  });

  if (process.env.STACKEXCHANGE_API_KEY) {
    params.set("key", process.env.STACKEXCHANGE_API_KEY);
  }

  const res = await fetch(`${SE_BASE}?${params.toString()}`, {
    headers: {
      "User-Agent": "swag-blogger-aggregator/1.0",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Stack Exchange (${site}) returned HTTP ${res.status}`);
  }

  const data = await res.json();

  if (data.backoff) {
    backoffUntil = Math.max(backoffUntil, Date.now() + Number(data.backoff) * 1000);
  }

  const items = Array.isArray(data.items) ? data.items : [];

  return items
    .filter((q) => q && q.question_id && q.title && q.link)
    .map((q) =>
      normalizeArticle({
        id: `se_${site}_${q.question_id}`,
        title: q.title,
        description:
          q.body ||
          `${q.score || 0} votes · ${q.answer_count || 0} answers on ${label}`,
        author: q.owner?.display_name || "Stack Exchange User",
        source: "stackexchange",
        categoryHint: hint,
        tags: Array.isArray(q.tags) ? q.tags : [],
        image: null,
        url: q.link,
        publishedAt: q.creation_date ? q.creation_date * 1000 : Date.now(),
        score: q.score || 0,
        meta: {
          type: "qa",
          community: label,
          site,
          score: q.score ?? 0,
          answerCount: q.answer_count ?? 0,
          viewCount: q.view_count ?? 0,
          isAnswered: Boolean(q.is_answered),
          hasAcceptedAnswer: Boolean(q.accepted_answer_id),
          authorUrl: q.owner?.link || null,
        },
      }),
    );
};

export const fetchStackExchangeArticles = async () => {
  const cacheKey = "provider:stackexchange";
  const cached = getCached(cacheKey);
  if (cached) {
    return { articles: cached, fromCache: true };
  }

  if (Date.now() < backoffUntil) {
    const stale = getStaleCached(cacheKey);
    if (stale) {
      return { articles: stale, fromCache: true, stale: true };
    }
    throw new Error("Stack Exchange API backoff in effect");
  }

  try {
    const results = await Promise.allSettled(SE_COMMUNITIES.map(fetchCommunity));
    const articles = results
      .filter((r) => r.status === "fulfilled")
      .flatMap((r) => r.value);

    if (articles.length === 0) {
      const firstErr = results.find((r) => r.status === "rejected")?.reason;
      throw firstErr || new Error("No Stack Exchange questions retrieved");
    }

    setCached(cacheKey, articles, CACHE_TTLS.stackexchange);
    return { articles, fromCache: false };
  } catch (error) {
    const stale = getStaleCached(cacheKey);
    if (stale) {
      return { articles: stale, fromCache: true, stale: true, error: error.message };
    }
    throw error;
  }
};
