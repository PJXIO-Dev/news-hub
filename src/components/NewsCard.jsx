import React from 'react';
import { Bookmark, Eye, Heart, MessageCircle, MoreVertical, Share2 } from 'lucide-react';
import PublisherBadge from './PublisherBadge.jsx';
import { tField } from '../data/newsData.js';
import { fallbackImage, resolveAsset } from '../lib/news.js';

export default function NewsCard({
  article,
  lang,
  variant = 'compact',
  isLiked,
  isSaved,
  onToggleLike,
  onToggleSave,
  onShare,
  onOpen,
}) {
  const displayLikes = article.likes + (isLiked ? 1 : 0);
  const headline = tField(article.title, lang);

  return (
    <article className="rounded-[24px] bg-white p-4 sm:p-5 shadow-card dark:bg-[#171d1b] dark:shadow-card-dark transition hover:-translate-y-0.5">
      <div className="flex items-center justify-between gap-2">
        <PublisherBadge source={article.source} publishedAt={article.publishedAt} lang={lang} />
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleSave(article.id)}
            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark story'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
              isSaved
                ? 'border-ink bg-ink text-white dark:border-[#f2f6f3] dark:bg-[#f2f6f3] dark:text-[#111315]'
                : 'border-black/[0.07] bg-[#f8faf8] text-muted hover:text-ink dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#96a39d] dark:hover:text-[#eef3f0]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => onOpen(article.id)}
            aria-label="Open story"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-zinc-100 hover:text-ink dark:text-[#96a39d] dark:hover:bg-white/[0.06] dark:hover:text-[#eef3f0] transition"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpen(article.id)}
        className="mt-3 block w-full text-start group"
      >
        <h3 className="font-display text-[17px] font-bold leading-snug text-ink group-hover:text-verified dark:text-[#f2f6f3] dark:group-hover:text-emerald-400 transition line-clamp-2">
          {headline}
          {article.trending && <span className="ms-1" aria-label="Trending">🔥</span>}
        </h3>

        <div className="mt-3 overflow-hidden rounded-[18px] bg-zinc-100 dark:bg-zinc-900 aspect-[16/10]">
          <img
            src={resolveAsset(article.image) || fallbackImage(article.category)}
            onError={(e) => {
              const fb = fallbackImage(article.category);
              if (e.currentTarget.src !== new URL(fb, window.location.href).href) e.currentTarget.src = fb;
            }}
            alt={headline}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      </button>

      {variant === 'full' && (
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleLike(article.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium tabular-nums transition ${
                isLiked
                  ? 'border-rose-200 bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:border-rose-500/30 dark:text-rose-300'
                  : 'border-black/[0.06] bg-[#f8faf8] text-ink dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#eef3f0]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`} />
              {displayLikes}
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-[#f8faf8] px-2.5 py-1 text-[11.5px] font-medium tabular-nums text-ink dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#eef3f0]">
              <MessageCircle className="h-3.5 w-3.5 text-muted dark:text-[#96a39d]" />
              {article.commentsCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-[#f8faf8] px-2.5 py-1 text-[11.5px] font-medium tabular-nums text-ink dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#eef3f0]">
              <Eye className="h-3.5 w-3.5 text-muted dark:text-[#96a39d]" />
              {article.views}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onShare(article)}
            aria-label="Share story"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.06] bg-[#f8faf8] text-ink hover:border-black/20 dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:hover:border-white/20 transition"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </article>
  );
}
