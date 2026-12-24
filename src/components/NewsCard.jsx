import React, { useEffect, useRef, useState } from 'react';
import { Check, Languages, Share2 } from 'lucide-react';
import { UI_COPY, isTranslation, tField, topicFor } from '../data/newsData.js';
import { cardPostText, copyText, isVideoStory, sourceLink, storyImages, threadPosts } from '../lib/news.js';
import PublisherBadge from './PublisherBadge.jsx';
import StoryImage from './StoryImage.jsx';

const PREVIEW_LIMIT = 330;
const STATUS_MS = 2000;

// Shorten a long post at a word boundary. Returns null when the post already fits.
function previewOf(text) {
  const chars = Array.from(text);
  if (chars.length <= PREVIEW_LIMIT) return null;
  let cut = chars.slice(0, PREVIEW_LIMIT).join('');
  const space = cut.lastIndexOf(' ');
  if (space > PREVIEW_LIMIT * 0.6) cut = cut.slice(0, space);
  return cut.trimEnd();
}

export default React.memo(function NewsCard({ article, previews, lang, now, onOpen }) {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState('');
  const [failedImage, setFailedImage] = useState('');
  const timer = useRef(null);
  const card = useRef(null);
  const topic = topicFor(article.category);
  const post = cardPostText(article, lang);
  const preview = previewOf(post);
  const copy = UI_COPY[lang];
  const posts = threadPosts(article);
  const open = () => onOpen(article);
  const link = sourceLink(article);
  const [image] = storyImages(article, previews);
  const video = isVideoStory(article, previews);
  const showImage = image && failedImage !== image.url;

  useEffect(() => () => clearTimeout(timer.current), []);

  // One tap copies the story's own source link, never this site's address.
  async function share() {
    const copied = link ? await copyText(link) : false;
    setStatus(copied ? 'copied' : 'error');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), STATUS_MS);
  }

  function toggleText() {
    setExpanded(!expanded);
    // Collapsing from the end of a long story: return to its start, not to a later story.
    if (expanded && card.current.getBoundingClientRect().top < 0) card.current.scrollIntoView();
  }

  return (
    <article className="story-card" ref={card}>
      <div className="card-top">
        <PublisherBadge source={article.source} publishedAt={article.publishedAt} lang={lang} now={now}>
          {isTranslation(article, lang) && <Languages className="translated-mark" size={13} role="img" aria-label={copy.translated} />}
        </PublisherBadge>
        <div className="card-tools">
          <button
            type="button"
            aria-label={copy.copyLink}
            title={copy.copyLink}
            className={`card-tool${status === 'copied' ? ' is-copied' : ''}`}
            onClick={share}
          >
            {status === 'copied' ? <Check size={18} /> : <Share2 size={18} />}
          </button>
          {status && (
            <span className="card-toast" role="status">
              {status === 'copied' ? copy.copied : copy.shareError}
            </span>
          )}
        </div>
      </div>
      {(topic || posts.length > 1) && (
        <div className="card-tags">
          {topic && (
            <span className={`topic-tag tone-${topic.id}`}>
              <topic.Icon size={13} />
              {tField(topic.label, lang)}
            </span>
          )}
          {posts.length > 1 && (
            <span className="thread-badge">
              {copy.thread} · {posts.length.toLocaleString(lang)} {copy.posts}
            </span>
          )}
        </div>
      )}
      {post && (
        <button type="button" className="card-text" onClick={open}>
          <p className="story-title" dir="auto">{preview && !expanded ? `${preview}…` : post}</p>
        </button>
      )}
      {preview && (
        <button
          type="button"
          className="card-more"
          aria-expanded={expanded}
          onClick={toggleText}
        >
          {expanded ? copy.readLess : copy.readMore}
        </button>
      )}
      {showImage && (
        <button type="button" className="card-photo-hit" onClick={open} aria-label={video ? `${copy.readStory} · ${copy.dockVideo}` : copy.readStory}>
          <StoryImage image={image.url} video={video} size={previews[image.url]} alt={image.alt || ''} frameClassName="card-photo" onFail={() => setFailedImage(image.url)}/>
        </button>
      )}
      {!post && !showImage && <button type="button" className="card-more" onClick={open}>{copy.readStory}</button>}
    </article>
  );
});
