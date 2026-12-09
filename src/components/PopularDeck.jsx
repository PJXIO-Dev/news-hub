import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  MessageCircle,
  MoreVertical,
  Share2,
} from 'lucide-react';
import PublisherBadge from './PublisherBadge.jsx';
import { tField } from '../data/newsData.js';
import StoryImage from './StoryImage.jsx';

const SWIPE_LOCK_PX = 10;
const SWIPE_COMMIT_PX = 42;

// Bookmark, like, and share stay clicks. The headline surface can still be swiped.
function isSwipeIgnored(target) {
  return target instanceof Element && Boolean(target.closest('[data-swipe-ignore]'));
}

export default function PopularDeck({
  articles,
  lang,
  copy,
  likedIds,
  savedIds,
  onToggleLike,
  onToggleSave,
  onShare,
  onOpenArticle,
  onSeeAll,
}) {
  const [frontIdx, setFrontIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef(null);
  const suppressClick = useRef(false);
  const total = articles.length;
  if (!total) return null;

  const safeFront = frontIdx % total;
  const cycleNext = () => setFrontIdx((prev) => (prev + 1) % total);
  const cyclePrev = () => setFrontIdx((prev) => (prev - 1 + total) % total);

  // The deck had no pointer gesture at all, so a finger swipe never changed cards.
  // touch-action: pan-y (class touch-pan-y) keeps vertical scrolling with the page
  // and leaves horizontal movement to this handler — iOS Safari otherwise keeps the
  // gesture for scrolling and the card never sees a completed swipe.
  // clientX is physical: LTR advances on a leftward drag; RTL advances on a
  // rightward drag, matching the mirrored next control.
  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (isSwipeIgnored(event.target)) return;
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      axis: null,
    };
    setDragging(false);
    setDragX(0);
  };

  const onPointerMove = (event) => {
    const current = gesture.current;
    if (!current || event.pointerId !== current.id) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.axis) {
      if (Math.abs(dx) < SWIPE_LOCK_PX && Math.abs(dy) < SWIPE_LOCK_PX) return;
      current.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (current.axis === 'y') {
        gesture.current = null;
        return;
      }
      setDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    if (current.axis !== 'x') return;
    setDragX(Math.max(-160, Math.min(160, dx)));
  };

  const finishPointer = (event, commit) => {
    const current = gesture.current;
    if (!current || event.pointerId !== current.id) return;
    const dx = event.clientX - current.x;
    const axis = current.axis;
    gesture.current = null;
    setDragging(false);
    setDragX(0);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (axis !== 'x') return;
    suppressClick.current = true;
    if (!commit || Math.abs(dx) < SWIPE_COMMIT_PX) return;
    const toNext = lang === 'ar' ? dx > 0 : dx < 0;
    if (toNext) cycleNext();
    else cyclePrev();
  };

  const stackCount = Math.min(3, total);
  const offsets = Array.from({ length: stackCount }, (_, i) => stackCount - 1 - i);
  const ordered = offsets.map((offset) => ({
    article: articles[(safeFront + offset) % total],
    offset,
  }));

  return (
    <section aria-label={copy.popularNews}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-[18px] font-bold tracking-tight text-ink dark:text-[#f2f6f3]">
            {copy.popularNews}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={cyclePrev}
              aria-label="Previous popular story"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-ink border border-black/[0.06] hover:bg-white dark:bg-[#171d1b] dark:text-[#eef3f0] dark:border-white/[0.08] dark:hover:bg-[#1f2825] transition"
            >
              <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={cycleNext}
              aria-label="Next popular story"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-ink border border-black/[0.06] hover:bg-white dark:bg-[#171d1b] dark:text-[#eef3f0] dark:border-white/[0.08] dark:hover:bg-[#1f2825] transition"
            >
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-xs font-medium text-muted hover:text-ink dark:text-[#96a39d] dark:hover:text-[#eef3f0] transition"
        >
          {copy.seeAll}
        </button>
      </div>

      <div
        className="relative touch-pan-y pt-14"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => finishPointer(event, true)}
        onPointerCancel={(event) => finishPointer(event, false)}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {ordered.map(({ article, offset }) => {
          const isFront = offset === 0;
          const isLiked = likedIds.includes(article.id);
          const isSaved = savedIds.includes(article.id);
          const displayLikes = article.likes + (isLiked ? 1 : 0);
          const headline = tField(article.title, lang);

          const scale = offset === 0 ? 1 : offset === 1 ? 0.94 : 0.88;
          const translateY = offset === 0 ? 0 : offset === 1 ? -30 : -56;
          const zIndex = offset === 0 ? 30 : offset === 1 ? 20 : 10;
          const opacity = offset === 0 ? 1 : offset === 1 ? 0.94 : 0.82;

          if (!isFront) {
            return (
              <motion.button
                key={article.id}
                type="button"
                onClick={() => setFrontIdx((safeFront + offset) % total)}
                animate={{ scale, y: translateY, opacity }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                style={{ zIndex }}
                className="absolute inset-x-0 top-14 h-[76px] origin-top overflow-hidden rounded-[24px] bg-white p-4 text-start shadow-card dark:bg-[#171d1b] dark:shadow-card-dark transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <PublisherBadge
                    source={article.source}
                    publishedAt={article.publishedAt}
                    lang={lang}
                    compact
                  />
                  <MoreVertical className="h-4 w-4 text-muted dark:text-[#96a39d]" />
                </div>
              </motion.button>
            );
          }

          return (
            <motion.article
              key={article.id}
              layout
              initial={{ opacity: 0.8, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1, x: dragX }}
              transition={dragging ? { duration: 0 } : { type: 'spring', stiffness: 340, damping: 28 }}
              style={{ zIndex, touchAction: 'pan-y' }}
              className="relative touch-pan-y rounded-[24px] bg-white p-4 sm:p-5 shadow-card dark:bg-[#171d1b] dark:shadow-card-dark"
            >
              <div className="flex items-center justify-between gap-2">
                <PublisherBadge
                  source={article.source}
                  publishedAt={article.publishedAt}
                  lang={lang}
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-swipe-ignore="true"
                    onClick={() => onToggleSave(article.id)}
                    aria-label="Bookmark story"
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
                    data-swipe-ignore="true"
                    onClick={cycleNext}
                    aria-label="Cycle to next popular story"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-zinc-100 hover:text-ink dark:text-[#96a39d] dark:hover:bg-white/[0.06] dark:hover:text-[#eef3f0] transition"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenArticle(article.id)}
                className="mt-3 block w-full text-start group"
              >
                <h3 className="font-display text-[17px] sm:text-[18px] font-bold leading-snug text-ink group-hover:text-verified dark:text-[#f2f6f3] dark:group-hover:text-emerald-400 transition line-clamp-2">
                  {headline}
                  {article.trending && <span className="ms-1" aria-label="Trending">🔥</span>}
                </h3>

                <StoryImage
                  image={article.image}
                  alt={headline}
                  frameClassName="mt-3 overflow-hidden rounded-[18px] aspect-[16/10]"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>

              <div className="mt-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-swipe-ignore="true"
                    onClick={() => onToggleLike(article.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium tabular-nums transition ${
                      isLiked
                        ? 'border-rose-200 bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:border-rose-500/30 dark:text-rose-300'
                        : 'border-black/[0.06] bg-[#f8faf8] text-ink hover:border-black/15 dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:hover:border-white/20'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`} />
                    {displayLikes}
                  </button>
                  <button
                    type="button"
                    data-swipe-ignore="true"
                    onClick={() => onOpenArticle(article.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-[#f8faf8] px-2.5 py-1 text-[11.5px] font-medium tabular-nums text-ink hover:border-black/15 dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:hover:border-white/20 transition"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-muted dark:text-[#96a39d]" />
                    {article.commentsCount + (article.comments.length > 2 ? article.comments.length - 2 : 0)}
                  </button>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-[#f8faf8] px-2.5 py-1 text-[11.5px] font-medium tabular-nums text-ink dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#eef3f0]">
                    <Eye className="h-3.5 w-3.5 text-muted dark:text-[#96a39d]" />
                    {article.views}
                  </span>
                </div>

                <button
                  type="button"
                  data-swipe-ignore="true"
                  onClick={() => onShare(article)}
                  aria-label="Share story"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.06] bg-[#f8faf8] text-ink hover:border-black/20 dark:border-white/[0.08] dark:bg-[#1f2825] dark:text-[#eef3f0] dark:hover:border-white/20 transition"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>

      <div className="relative z-10 mt-3 flex items-center justify-center gap-1.5">
        {articles.map((a, idx) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setFrontIdx(idx)}
            aria-label={`Show popular story ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              idx === safeFront
                ? 'w-5 bg-ink dark:bg-[#f2f6f3]'
                : 'w-1.5 bg-black/15 hover:bg-black/30 dark:bg-white/20 dark:hover:bg-white/40'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
