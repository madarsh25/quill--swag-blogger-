import { normalizeArticle } from "../utils/normalizeArticle.js";
import { CACHE_TTLS, getCached, getStaleCached, setCached } from "./cache.service.js";

const MEDIUM_FEEDS = [
  { tag: "programming", hint: "tech" },
  { tag: "software-engineering", hint: "tech" },
  { tag: "career-advice", hint: "career" },
  { tag: "interview", hint: "interviews" },
  { tag: "college", hint: "college" },
  { tag: "life-lessons", hint: "experiences" },
];

const extractTag = (xml, tagName) => {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, "i");
  const match = xml.match(regex);
  if (!match) return "";
  return match[1]
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1")
    .trim();
};

const extractImage = (xml) => {
  const mediaMatch = xml.match(/<media:(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i);
  if (mediaMatch) return mediaMatch[1];

  const imgMatch = xml.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch && !imgMatch[1].includes("medium.com/_/stat")) {
    return imgMatch[1];
  }
  return null;
};

const parseRssItems = (xml, hint) => {
  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];

  return items.slice(0, 6).map((itemXml) => {
    const title = extractTag(itemXml, "title");
    const link = extractTag(itemXml, "link");
    const guid = extractTag(itemXml, "guid") || link;
    const author = extractTag(itemXml, "dc:creator") || "Medium Writer";
    const pubDate = extractTag(itemXml, "pubDate");
    const contentEncoded = extractTag(itemXml, "content:encoded");
    const description = extractTag(itemXml, "description") || contentEncoded;
    const image = extractImage(contentEncoded || itemXml);

    const shortId = guid.split("/").filter(Boolean).pop() || Buffer.from(link).toString("base64url").slice(0, 16);

    return normalizeArticle({
      id: `medium_${shortId}`,
      title,
      description,
      author,
      source: "medium",
      categoryHint: hint,
      image,
      url: link,
      publishedAt: pubDate || Date.now(),
      score: 25,
    });
  });
};

const fetchFeed = async ({ tag, hint }) => {
  const res = await fetch(`https://medium.com/feed/tag/${tag}`, {
    headers: {
      "User-Agent": "swag-blogger-aggregator/1.0",
      Accept: "application/rss+xml, application/xml, text/xml",
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Medium RSS (${tag}) returned HTTP ${res.status}`);
  }

  const xml = await res.text();
  return parseRssItems(xml, hint).filter((item) => item.article.title && item.article.url);
};

export const fetchMediumArticles = async () => {
  const cacheKey = "provider:medium";
  const cached = getCached(cacheKey);
  if (cached) {
    return { articles: cached, fromCache: true };
  }

  try {
    const results = await Promise.allSettled(MEDIUM_FEEDS.map(fetchFeed));
    const articles = results
      .filter((r) => r.status === "fulfilled")
      .flatMap((r) => r.value);

    if (articles.length === 0) {
      const firstErr = results.find((r) => r.status === "rejected")?.reason;
      throw firstErr || new Error("No Medium articles retrieved");
    }

    setCached(cacheKey, articles, CACHE_TTLS.medium);
    return { articles, fromCache: false };
  } catch (error) {
    const stale = getStaleCached(cacheKey);
    if (stale) {
      return { articles: stale, fromCache: true, stale: true, error: error.message };
    }
    throw error;
  }
};
