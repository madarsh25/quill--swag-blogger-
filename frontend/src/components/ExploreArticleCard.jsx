import { useState } from 'react';
import { ExternalLink, Clock, Heart, MessageSquare, ThumbsUp, HelpCircle } from 'lucide-react';
import { formatDate } from '../utils/format';

const SOURCE_LABELS = {
  hackernews: 'Hacker News',
  medium: 'Medium',
  devto: 'DEV Community',
  stackexchange: 'Stack Exchange',
};

const ExploreArticleCard = ({ article }) => {
  const [imgError, setImgError] = useState(false);
  const isQA = article.source === 'stackexchange' || article.meta?.type === 'qa';

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-lg border transition-colors ${
        isQA
          ? 'border-accent-teal/40 bg-surface-soft dark:border-accent-teal/30 dark:bg-surface-dark-soft'
          : 'border-hairline bg-surface-card dark:border-surface-dark-elevated dark:bg-surface-dark-soft'
      }`}
    >
      {article.image && !imgError && (
        <div className="h-44 w-full overflow-hidden border-b border-hairline bg-surface-soft dark:border-surface-dark-elevated dark:bg-surface-dark">
          <img
            src={article.image}
            alt={article.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-canvas px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-body-strong dark:bg-surface-dark-elevated dark:text-on-dark">
              {SOURCE_LABELS[article.source] || article.source}
            </span>
            {isQA && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-teal/20 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink dark:text-accent-teal">
                <HelpCircle className="h-3 w-3" />
                Q&amp;A{article.meta?.community ? ` · ${article.meta.community}` : ''}
              </span>
            )}
          </div>
          <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-primary">
            {article.category}
          </span>
        </div>

        <h3 className="font-serif text-2xl leading-snug text-ink transition-colors group-hover:text-primary dark:text-on-dark dark:group-hover:text-primary">
          {article.title}
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-body dark:text-on-dark-soft">
          {article.description}
        </p>

        {/* Provider-specific metadata */}
        {article.source === 'devto' && article.meta && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted dark:text-on-dark-soft">
            {article.meta.readingTimeMinutes && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {article.meta.readingTimeMinutes} min read
              </span>
            )}
            {typeof article.meta.reactionsCount === 'number' && (
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" />
                {article.meta.reactionsCount} reactions
              </span>
            )}
          </div>
        )}

        {isQA && article.meta && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted dark:text-on-dark-soft">
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5" />
              {article.meta.score ?? 0} votes
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {article.meta.answerCount ?? 0}{' '}
              {article.meta.answerCount === 1 ? 'answer' : 'answers'}
            </span>
            {article.meta.hasAcceptedAnswer && (
              <span className="rounded-xs bg-success/15 px-1.5 py-0.5 text-[11px] font-medium text-success">
                Accepted
              </span>
            )}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4 text-xs text-muted dark:border-surface-dark-elevated dark:text-on-dark-soft">
          <div className="truncate pr-2">
            <span className="font-medium text-body-strong dark:text-on-dark">
              {article.author}
            </span>
            <span className="mx-1.5">·</span>
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          </div>

          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
          >
            {isQA ? 'View Q&A' : 'Read More'}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
};

export default ExploreArticleCard;
