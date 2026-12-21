import { useEffect, useState, useCallback } from "react";
import api, { getErrorMessage } from "../api/api";
import ExploreArticleCard from "../components/ExploreArticleCard";
import Alert from "../components/Alert";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "tech", label: "Tech" },
  { id: "college", label: "College" },
  { id: "career", label: "Career" },
  { id: "interviews", label: "Interviews" },
  { id: "experiences", label: "Experiences" },
  { id: "fun", label: "Fun" },
];

const SOURCES = [
  { id: "all", label: "All Sources" },
  { id: "hackernews", label: "Hacker News" },
  { id: "medium", label: "Medium" },
  { id: "devto", label: "DEV Community" },
  { id: "stackexchange", label: "Stack Exchange" },
];

const SORTS = [
  { id: "foryou", label: "For You" },
  { id: "trending", label: "Trending" },
  { id: "latest", label: "Latest" },
];

const ArticleSkeleton = () => (
  <div className="flex flex-col rounded-lg border border-hairline bg-surface-card p-6 dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
    <div className="mb-4 flex justify-between">
      <div className="h-5 w-20 animate-pulse rounded-full bg-hairline dark:bg-surface-dark-elevated" />
      <div className="h-5 w-16 animate-pulse rounded-full bg-hairline dark:bg-surface-dark-elevated" />
    </div>
    <div className="h-7 w-4/5 animate-pulse rounded bg-hairline dark:bg-surface-dark-elevated" />
    <div className="mt-2 h-7 w-2/3 animate-pulse rounded bg-hairline dark:bg-surface-dark-elevated" />
    <div className="mt-4 h-4 w-full animate-pulse rounded bg-hairline dark:bg-surface-dark-elevated" />
    <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-hairline dark:bg-surface-dark-elevated" />
    <div className="mt-6 h-4 w-1/2 animate-pulse rounded bg-hairline dark:bg-surface-dark-elevated" />
  </div>
);

const ExplorePage = () => {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState("all");
  const [source, setSource] = useState("all");
  const [sort, setSort] = useState("foryou");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [providerNotice, setProviderNotice] = useState("");

  const fetchFeed = useCallback(
    async (pageToLoad, append = false) => {
      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }
        setError("");

        let endpoint = "/explore/feed";
        if (sort === "trending" && category === "all" && source === "all") {
          endpoint = "/explore/trending";
        } else if (
          sort === "latest" &&
          category === "all" &&
          source === "all"
        ) {
          endpoint = "/explore/latest";
        } else if (category !== "all" && source === "all") {
          endpoint = `/explore/category/${category}`;
        } else if (source !== "all" && category === "all") {
          endpoint = `/explore/source/${source}`;
        }

        const params = { page: pageToLoad, limit: 9, sort };
        if (category !== "all") params.category = category;
        if (source !== "all") params.source = source;

        const { data } = await api.get(endpoint, { params });
        const incoming = data.data || [];

        setArticles((prev) => (append ? [...prev, ...incoming] : incoming));
        setTotal(data.total ?? 0);
        setTotalPages(Math.max(1, data.totalPages ?? 1));

        if (data.providers) {
          const failed = Object.entries(data.providers)
            .filter(([, status]) => !status.ok)
            .map(([name]) => name);
          setProviderNotice(
            failed.length > 0
              ? `Some external providers are currently unavailable (${failed.join(", ")}). Showing available sources.`
              : "",
          );
        }
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load Explore feed."));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [category, source, sort],
  );

  useEffect(() => {
    setPage(1);
    fetchFeed(1, false);
  }, [fetchFeed]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchFeed(nextPage, true);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-hairline pb-8 dark:border-surface-dark-elevated">
        <p className="text-xs font-medium uppercase tracking-[1.5px] text-primary">
          For You · Curated across multiple trusted sources across the web
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-4xl text-ink dark:text-on-dark sm:text-5xl">
              Explore
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-body dark:text-on-dark-soft">
              
            </p>
          </div>
          <span className="text-xs font-medium text-muted dark:text-on-dark-soft">
            {total} {total === 1 ? "article" : "articles"} available
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Category Navigation */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-on-primary"
                      : "border border-hairline bg-canvas text-body hover:bg-surface-soft dark:border-surface-dark-elevated dark:bg-surface-dark-soft dark:text-on-dark-soft dark:hover:text-on-dark"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Sort Tabs */}
          <div className="flex items-center gap-1 rounded-md border border-hairline bg-surface-soft p-1 dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
            {SORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSort(s.id)}
                className={`rounded-sm px-3 py-1 text-xs font-medium transition-colors ${
                  sort === s.id
                    ? "bg-canvas text-ink shadow-sm dark:bg-surface-dark-elevated dark:text-on-dark"
                    : "text-muted hover:text-ink dark:text-on-dark-soft dark:hover:text-on-dark"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Source Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium uppercase tracking-wider text-muted dark:text-on-dark-soft">
            Source:
          </span>
          {SOURCES.map((src) => {
            const active = source === src.id;
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => setSource(src.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-surface-dark text-on-dark dark:bg-on-dark dark:text-ink"
                    : "border border-hairline bg-canvas text-muted hover:text-ink dark:border-surface-dark-elevated dark:bg-surface-dark dark:text-on-dark-soft"
                }`}
              >
                {src.label}
              </button>
            );
          })}
        </div>
      </div>

      {providerNotice && (
        <Alert type="info" message={providerNotice} className="mt-6" />
      )}
      {error && <Alert type="error" message={error} className="mt-6" />}

      {/* Feed Content */}
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ArticleSkeleton key={idx} />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-lg border border-hairline bg-surface-card p-14 text-center dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
            <h3 className="font-serif text-2xl text-ink dark:text-on-dark">
              No articles found
            </h3>
            <p className="mt-2 text-sm text-body dark:text-on-dark-soft">
              Try switching categories or selecting a different source filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setSource("all");
                setSort("foryou");
              }}
              className="mt-5 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-on-primary"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <ExploreArticleCard key={article.id} article={article} />
              ))}
            </div>

            {page < totalPages && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="inline-flex h-10 items-center rounded-md border border-hairline bg-canvas px-6 text-sm font-medium text-ink transition-colors hover:bg-surface-soft disabled:opacity-50 dark:border-surface-dark-elevated dark:bg-surface-dark-soft dark:text-on-dark"
                >
                  {loadingMore ? "Loading more..." : "Load More Articles"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ExplorePage;
