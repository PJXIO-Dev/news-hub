import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, ChevronLeft, Send, Share2, ThumbsUp } from 'lucide-react';
import PublisherBadge from './PublisherBadge.jsx';
import { useStoryImage } from './StoryImage.jsx';
import { CATEGORIES, tField } from '../data/newsData.js';
import { formatDateTime } from '../lib/news.js';

export default function ArticleSheet({
  article,
  lang,
  copy,
  isLiked,
  isSaved,
  onClose,
  onToggleLike,
  onToggleSave,
  onShare,
  onAddComment,
}) {
  const [commentInput, setCommentInput] = useState('');
  const { src: imageSrc, show: showImage, onError: onImageError } = useStoryImage(article?.image);
  if (!article) return null;

  const catObj = CATEGORIES.find((c) => c.id === article.category);
  const categoryLabel = catObj ? tField(catObj.label, lang) : '';
  const headline = tField(article.title, lang);
  const paragraphs = article.paragraphs?.[lang] || article.paragraphs?.en || [];
  const summary = tField(article.summary, lang);
  const author = tField(article.author, lang);
  const sourceName = tField(article.source?.name, lang);

  const totalLikes = article.likes + (isLiked ? 1 : 0);
  const formattedLikes =
    totalLikes >= 1000 ? `${(totalLikes / 1000).toFixed(1).replace(/\.0$/, '')}k` : totalLikes;

  const handleSubmitComment = (e) => {
    e.preventDefault();
    const clean = commentInput.trim();
    if (!clean) return;
    onAddComment(article.id, clean);
    setCommentInput('');
  };

  const chrome = (onPhoto) => (
    <div
      className={
        onPhoto
          ? 'absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5'
          : 'flex items-center justify-between px-4 pt-4 sm:px-5'
      }
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={copy.backToFeed}
        className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
          onPhoto
            ? 'bg-black/35 text-white backdrop-blur-md hover:bg-black/55'
            : 'border border-black/[0.08] bg-white text-ink hover:border-ink dark:border-white/[0.1] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:hover:border-white/30'
        }`}
      >
        <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
      </button>

      <span
        className={`font-display text-sm font-semibold ${
          onPhoto ? 'text-white drop-shadow' : 'text-ink dark:text-[#f2f6f3]'
        }`}
      >
        {article.isPopular ? copy.popularNews : categoryLabel}
      </span>

      <button
        type="button"
        onClick={() => onToggleSave(article.id)}
        aria-label="Save article"
        className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
          onPhoto
            ? `backdrop-blur-md ${isSaved ? 'bg-white text-ink' : 'bg-black/35 text-white hover:bg-black/55'}`
            : isSaved
              ? 'bg-ink text-white dark:bg-[#f2f6f3] dark:text-[#111315]'
              : 'border border-black/[0.08] bg-white text-ink hover:border-ink dark:border-white/[0.1] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:hover:border-white/30'
        }`}
      >
        <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
      </button>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0 sm:p-5 backdrop-blur-sm overflow-y-auto"
    >
      <motion.article
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="no-scrollbar relative w-full max-w-[540px] max-h-screen sm:max-h-[92vh] overflow-y-auto bg-white dark:bg-[#171d1b] sm:rounded-[32px] shadow-2xl"
      >
        {showImage ? (
          <div className="relative h-[270px] sm:h-[300px] w-full overflow-hidden">
            <img
              src={imageSrc}
              onError={onImageError}
              alt={headline}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/25" />
            {chrome(true)}
          </div>
        ) : (
          chrome(false)
        )}

        <div
          className={`relative z-10 bg-white dark:bg-[#171d1b] px-5 pb-8 sm:px-7 text-start ${
            showImage ? '-mt-8 rounded-t-[28px] pt-6' : 'pt-4'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <PublisherBadge
              source={article.source}
              publishedAt={article.publishedAt}
              lang={lang}
            />
            <button
              type="button"
              onClick={() => onShare(article)}
              aria-label="Share article"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-ink hover:border-ink dark:border-white/[0.1] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:hover:border-white/30 transition"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          <h2 className="mt-4 font-display text-[24px] sm:text-[27px] font-extrabold leading-[1.22] text-ink dark:text-[#f2f6f3]">
            {headline}
            {article.trending && <span className="ms-1.5">🔥</span>}
          </h2>

          <p className="mt-2 text-xs text-muted dark:text-[#96a39d]">
            {formatDateTime(article.publishedAt, lang)}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-black/[0.07] dark:border-white/[0.08] py-3 text-xs">
            <div className="flex items-center gap-3 text-ink dark:text-[#eef3f0] font-medium">
              {author && (
                <>
                  <span>
                    {copy.by} {author}
                  </span>
                  <span className="text-black/20 dark:text-white/20">·</span>
                </>
              )}
              <span className="text-muted dark:text-[#96a39d]">{sourceName}</span>
            </div>

            <button
              type="button"
              onClick={() => onToggleLike(article.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium tabular-nums transition ${
                isLiked
                  ? 'bg-ink text-white dark:bg-[#f2f6f3] dark:text-[#111315]'
                  : 'bg-[#f4f7f5] text-ink hover:bg-[#e7efe9] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:hover:bg-[#27332e]'
              }`}
            >
              <ThumbsUp className={`h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`} />
              <span>
                {formattedLikes} {copy.liked}
              </span>
            </button>
          </div>

          <div className="mt-5 space-y-4 text-[15px] leading-[1.75] text-zinc-600 dark:text-[#b4c0ba]">
            {paragraphs.length > 0 ? (
              paragraphs.map((p, idx) => (
                <p key={idx}>
                  <strong className="font-semibold text-ink dark:text-[#f2f6f3]">{p.lead}</strong>{' '}
                  {p.body}
                </p>
              ))
            ) : (
              <p>{summary}</p>
            )}
            {article.source?.url && (
              <p>
                <a
                  href={article.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-verified hover:underline dark:text-emerald-400"
                >
                  {copy.readAtSource} · {sourceName} ↗
                </a>
              </p>
            )}
          </div>

          <div className="mt-8 border-t border-black/[0.07] dark:border-white/[0.08] pt-5">
            <h3 className="font-display text-sm font-bold text-ink dark:text-[#f2f6f3]">
              {copy.comments} ({article.comments.length})
            </h3>

            <form onSubmit={handleSubmitComment} className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={copy.commentPlaceholder}
                className="flex-1 rounded-full border border-black/[0.09] bg-[#f8faf8] px-4 py-2 text-xs text-ink placeholder:text-muted focus:border-ink focus:bg-white focus:outline-none dark:border-white/[0.1] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:placeholder:text-[#86948e] dark:focus:border-white/30"
              />
              <button
                type="submit"
                aria-label="Post comment"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-white hover:bg-zinc-800 dark:bg-[#f2f6f3] dark:text-[#111315] dark:hover:bg-white transition"
              >
                <Send className="h-3.5 w-3.5 rtl:scale-x-[-1]" />
              </button>
            </form>

            {article.comments.length > 0 && (
              <div className="mt-4 space-y-2.5">
                {article.comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl bg-[#f7faf8] px-3.5 py-2.5 border border-black/[0.04] dark:bg-[#1f2825] dark:border-white/[0.06]"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-ink dark:text-[#eef3f0]">
                        {tField(c.author, lang)}
                      </span>
                      <span className="text-muted dark:text-[#96a39d]">
                        {tField(c.time, lang)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-[#b4c0ba]">
                      {tField(c.text, lang)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
