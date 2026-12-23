import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { tField } from '../data/newsData.js';
import { previewKey, withoutLinks } from '../lib/links.js';
import { formatRelative, resolveAsset, videoSource } from '../lib/news.js';
import StoryImage from './StoryImage.jsx';
import VideoPlayer from './VideoPlayer.jsx';

const THREAD_LIMIT = 3;

function PartMedia({ part, article, index, previews, copy }) {
  const items = [];
  if (part.media.length) items.push(...part.media);
  else {
    if (index === 0) {
      const video = videoSource(article, previews);
      if (video) items.push({ url: video, type: 'video', alt: '' });
      else if (typeof article.image === 'string' && article.image.trim()) items.push({ url: article.image.trim(), type: 'photo', alt: '' });
    }
    if (!items.length) {
      const preview = previews?.[previewKey(part.url)];
      if (preview?.url) items.push({ url: preview.url, type: 'photo', alt: preview.alt || '' });
    }
  }
  if (!items.length) return null;
  return items.map((item, i) => item.type === 'video'
    ? <VideoPlayer key={item.url + i} src={resolveAsset(item.url)} poster={item.alt || undefined} title={copy.dockVideo} />
    : <StoryImage key={item.url + i} image={item.url} alt={item.alt || ''} frameClassName="thread-photo" />);
}

function QuoteCard({ quote, textLang, copy }) {
  const text = withoutLinks(tField(quote.text, textLang));
  if (!text && !quote.url) return null;
  const authorLine = [quote.author?.name, quote.author?.handle].filter(Boolean).join(' ');
  const content = <>
    {authorLine && <span className="quote-head"><bdi>{authorLine}</bdi></span>}
    {text && <p dir="auto">{text}</p>}
  </>;
  return quote.url
    ? <a className="quote-card" href={quote.url} target="_blank" rel="noopener noreferrer" aria-label={copy.openPost}>{content}</a>
    : <div className="quote-card">{content}</div>;
}

// Show a self-thread as a vertical timeline; long threads start with the first parts.
export default function ThreadTimeline({ article, parts, previews, lang, textLang, copy }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? parts : parts.slice(0, THREAD_LIMIT);
  return <div className="thread">
    <ol className="thread-parts">
      {shown.map((part, index) => {
        const text = withoutLinks(tField(part.text, textLang));
        const author = part.author || {};
        const name = author.name || author.handle;
        const handle = author.name && author.handle ? author.handle : '';
        return <li key={part.id || part.url || index} className="thread-part">
          <span className="thread-rail" aria-hidden="true"><i /></span>
          <div className="thread-content">
            <div className="thread-head">
              {name && <bdi className="thread-author">{name}</bdi>}
              {handle && <span dir="ltr">{handle}</span>}
              {part.publishedAt && <time dateTime={part.publishedAt}>{formatRelative(part.publishedAt, lang)}</time>}
              {part.url && <a href={part.url} target="_blank" rel="noopener noreferrer" aria-label={copy.openPost} title={copy.openPost}><ArrowUpRight size={14} aria-hidden="true" /></a>}
            </div>
            {text && <p className="thread-text" dir="auto">{text}</p>}
            <PartMedia part={part} article={article} index={index} previews={previews} copy={copy} />
            {part.quote && <QuoteCard quote={part.quote} textLang={textLang} copy={copy} />}
          </div>
        </li>;
      })}
    </ol>
    {parts.length > THREAD_LIMIT && (
      <button type="button" className="thread-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? copy.readLess : copy.continueThread.replace('{n}', String(parts.length - THREAD_LIMIT))}
      </button>
    )}
  </div>;
}
