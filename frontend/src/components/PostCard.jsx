import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { formatDate, estimateReadTime, getExcerpt } from '../utils/format';

const PostCard = ({ post }) => {
  const initial = post.username ? post.username.charAt(0).toUpperCase() : '?';

  return (
    <article className="group flex flex-col rounded-lg border border-hairline bg-surface-card p-7 transition-colors dark:border-surface-dark-elevated dark:bg-surface-dark-soft">
      <div className="mb-4 flex items-center justify-between gap-2 text-xs text-muted dark:text-on-dark-soft">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-cream-strong text-[11px] font-medium text-ink dark:bg-surface-dark-elevated dark:text-on-dark">
            {initial}
          </span>
          <span className="font-medium text-body-strong dark:text-on-dark">{post.username}</span>
          <span>·</span>
          <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
        </div>
        <span>{estimateReadTime(post.content)}</span>
      </div>

      <Link to={`/blogs/${post.post_id}`} className="flex-1">
        <h3 className="font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-primary dark:text-on-dark dark:group-hover:text-primary">
          {post.title}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-body dark:text-on-dark-soft">
          {getExcerpt(post.content, 150)}
        </p>
      </Link>

      <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 dark:border-surface-dark-elevated">
        <div className="flex items-center gap-1.5 text-xs text-muted dark:text-on-dark-soft">
          <Heart className="h-3.5 w-3.5" />
          <span>{post.likeCount ?? 0}</span>
        </div>

        <Link
          to={`/blogs/${post.post_id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Read more
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
};

export default PostCard;
