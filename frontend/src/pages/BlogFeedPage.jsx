import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, PenSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';

const BlogFeedPage = () => {
  const { isAuthenticated } = useAuth();

  const [posts, setPosts] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = { page, limit: 9, sort };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      const { data } = await api.get('/posts', { params });
      setPosts(data.data || []);
      setTotal(data.total ?? 0);
      setTotalPages(Math.max(1, data.totalPages ?? 1));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load blog posts.'));
    } finally {
      setLoading(false);
    }
  }, [page, sort, searchQuery]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput);
  };

  const handleSortChange = (e) => {
    setSort(e.target.value);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 dark:border-surface-dark-elevated sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-[1.5px] text-muted dark:text-on-dark-soft">
            {isAuthenticated ? 'Community feed' : 'Visitor mode · Read only'}
          </p>
          <h1 className="mt-2 font-serif text-4xl text-ink dark:text-on-dark sm:text-5xl">
            Stories & essays
          </h1>
          <p className="mt-2 text-sm text-muted dark:text-on-dark-soft">
            {total} {total === 1 ? 'post' : 'posts'} published.
          </p>
        </div>

        {isAuthenticated ? (
          <Link
            to="/create"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-on-primary active:bg-primary-active"
          >
            <PenSquare className="h-4 w-4" />
            Write a story
          </Link>
        ) : (
          <Link
            to="/signup"
            className="inline-flex h-10 items-center justify-center rounded-md border border-hairline bg-canvas px-5 text-sm font-medium text-ink dark:border-surface-dark-elevated dark:bg-surface-dark-elevated dark:text-on-dark"
          >
            Sign up to publish
          </Link>
        )}
      </div>

      {/* Search & Sort */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2 sm:max-w-md">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search titles or content..."
              className="h-10 w-full rounded-md border border-hairline bg-canvas pl-9 pr-3 text-sm text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark-soft dark:text-on-dark"
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-on-primary active:bg-primary-active"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-3">
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setSearchQuery('');
                setPage(1);
              }}
              className="text-xs font-medium text-primary hover:underline"
            >
              Clear filter
            </button>
          )}
          <select
            value={sort}
            onChange={handleSortChange}
            aria-label="Sort posts"
            className="h-10 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink outline-none focus:border-primary dark:border-surface-dark-elevated dark:bg-surface-dark-soft dark:text-on-dark"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      {/* Posts Grid */}
      <div className="mt-8">
        {loading && <Spinner label="Fetching stories..." />}
        {!loading && error && <Alert type="error" message={error} />}

        {!loading && !error && posts.length === 0 && (
          <div className="rounded-lg border border-hairline bg-surface-card p-14 text-center dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
            <h3 className="font-serif text-2xl text-ink dark:text-on-dark">No posts found</h3>
            <p className="mt-2 text-sm text-body dark:text-on-dark-soft">
              {searchQuery
                ? `Nothing matched "${searchQuery}". Try another keyword.`
                : 'No blog posts have been published yet.'}
            </p>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post.post_id} post={post} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-hairline bg-canvas px-3.5 text-sm font-medium text-ink disabled:opacity-40 dark:border-surface-dark-elevated dark:bg-surface-dark-soft dark:text-on-dark"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <span className="text-sm text-muted dark:text-on-dark-soft">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-hairline bg-canvas px-3.5 text-sm font-medium text-ink disabled:opacity-40 dark:border-surface-dark-elevated dark:bg-surface-dark-soft dark:text-on-dark"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BlogFeedPage;
