import { categorizeArticle } from "../services/categorizer.service.js";

const stripHtml = (text = "") =>
  String(text)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

const truncate = (text = "", maxLength = 220) => {
  const clean = stripHtml(text);
  if (!clean) return "";
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}...`;
};

const toIsoDate = (value) => {
  if (!value) return new Date().toISOString();
  const date = typeof value === "number" ? new Date(value) : new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
};

export const normalizeArticle = ({
  id,
  title,
  description,
  author,
  source,
  categoryHint,
  tags = [],
  image = null,
  url,
  publishedAt,
  score = 0,
  meta = {},
}) => {
  const cleanTitle = stripHtml(title || "Untitled");
  const cleanDescription = truncate(description || "", 240);
  const { category } = categorizeArticle({
    title: cleanTitle,
    description: cleanDescription,
    tags,
    hint: categoryHint,
  });

  const article = {
    id: String(id),
    title: cleanTitle,
    description: cleanDescription || "Read the full story on the original platform.",
    author: author ? String(author).trim() : "Unknown",
    source,
    category,
    image: image || null,
    url: String(url || ""),
    publishedAt: toIsoDate(publishedAt),
  };

  if (Array.isArray(tags) && tags.length > 0) {
    article.tags = tags.slice(0, 5);
  }
  if (meta && Object.keys(meta).length > 0) {
    article.meta = meta;
  }

  return {
    article,
    _score: Number(score) || 0,
  };
};
