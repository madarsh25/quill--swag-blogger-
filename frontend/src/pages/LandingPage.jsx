import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api, { getErrorMessage } from "../api/api";
import PostCard from "../components/PostCard";
import Spinner from "../components/Spinner";
import Alert from "../components/Alert";

const LandingPage = () => {
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/posts", {
          params: { limit: 6, sort: "newest" },
        });
        setRecentPosts(data.data || []);
      } catch (err) {
        setError(getErrorMessage(err, "Could not load recent stories."));
      } finally {
        setLoading(false);
      }
    };
    fetchRecent();
  }, []);

  return (
    <div>
      {/* Hero Band */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="mb-4 text-xs font-medium uppercase tracking-[1.5px] text-primary">
              An editorial blogging platform
            </p>
            <h1 className="font-serif text-[2.75rem] leading-[1.06] text-ink dark:text-on-dark sm:text-[4rem]">
              Where thoughtful writing finds its readers.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-body dark:text-on-dark-soft sm:text-lg">
              Explore essays, stories, and ideas freely as a visitor—or create
              an account to publish your own work, like pieces you enjoy, and
              join the conversation.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-on-primary transition-colors active:bg-primary-active"
              >
                Explore
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/signup"
                className="inline-flex h-10 items-center rounded-md border border-hairline bg-canvas px-5 text-sm font-medium text-ink transition-colors hover:bg-surface-soft dark:border-surface-dark-elevated dark:bg-surface-dark-elevated dark:text-on-dark"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="px-3 text-sm font-medium text-muted hover:text-ink dark:text-on-dark-soft dark:hover:text-on-dark"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl bg-surface-dark p-8 text-on-dark">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden">
                  <img
                    src="/quill-logo.png"
                    alt="Quill logo"
                    className="h-full w-full scale-[1.45] object-contain"
                  />
                </span>
                <p className="text-xs font-medium uppercase tracking-[1.5px] text-accent-amber">
                  Reading room
                </p>
              </div>
              <p className="mt-5 font-serif text-3xl leading-snug text-on-dark">
                “Good writing is clear thinking made visible.”
              </p>
              <div className="mt-8 border-t border-surface-dark-elevated pt-5 text-xs text-on-dark-soft">
                Open to visitors · No paywalls · Built for long-form reading
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Feature Strip */}
      <section className="border-y border-hairline-soft bg-surface-soft py-16 dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-lg border border-hairline bg-canvas p-7 dark:border-surface-dark-elevated dark:bg-surface-dark">
              <h3 className="font-serif text-2xl text-ink dark:text-on-dark">
                Read openly
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-body dark:text-on-dark-soft">
                Browse the entire catalog, read full essays, and view community
                comments without creating an account.
              </p>
            </div>
            <div className="rounded-lg border border-hairline bg-canvas p-7 dark:border-surface-dark-elevated dark:bg-surface-dark">
              <h3 className="font-serif text-2xl text-ink dark:text-on-dark">
                Write simply
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-body dark:text-on-dark-soft">
                A distraction-free editor for drafting, publishing, editing, and
                managing your own stories.
              </p>
            </div>
            <div className="rounded-lg border border-hairline bg-canvas p-7 dark:border-surface-dark-elevated dark:bg-surface-dark">
              <h3 className="font-serif text-2xl text-ink dark:text-on-dark">
                Converse thoughtfully
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-body dark:text-on-dark-soft">
                Like articles you appreciate and leave comments backed by secure
                JWT authentication.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Published */}
      <section className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[1.5px] text-muted dark:text-on-dark-soft">
              Latest entries
            </p>
            <h2 className="mt-2 font-serif text-4xl text-ink dark:text-on-dark">
              Recently published
            </h2>
          </div>
          <Link
            to="/blogs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            View all posts
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading && <Spinner label="Loading recent stories..." />}
        {!loading && error && <Alert type="error" message={error} />}
        {!loading && !error && recentPosts.length === 0 && (
          <div className="rounded-lg border border-hairline bg-surface-card p-12 text-center dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
            <h3 className="font-serif text-2xl text-ink dark:text-on-dark">
              No stories yet
            </h3>
            <p className="mt-2 text-sm text-body dark:text-on-dark-soft">
              Be the first writer to publish something on Quill.
            </p>
            <Link
              to="/signup"
              className="mt-5 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-on-primary"
            >
              Get started
            </Link>
          </div>
        )}
        {!loading && !error && recentPosts.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {recentPosts.map((post) => (
              <PostCard key={post.post_id} post={post} />
            ))}
          </div>
        )}
      </section>

      {/* Coral Callout Band */}
      <section className="mx-auto max-w-[1200px] px-4 pb-24 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-primary px-6 py-14 text-center text-on-primary sm:px-12">
          <h2 className="font-serif text-3xl text-on-primary sm:text-4xl">
            Have something worth saying?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-on-primary/90 sm:text-base">
            Join Quill to publish your own essays and participate in the
            community.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/signup"
              className="inline-flex h-10 items-center rounded-md bg-canvas px-6 text-sm font-medium text-ink"
            >
              Create free account
            </Link>
            <Link
              to="/blogs"
              className="inline-flex h-10 items-center rounded-md border border-on-primary/40 px-6 text-sm font-medium text-on-primary"
            >
              Explore blogs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
