import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, Languages, Share2 } from 'lucide-react';
import { UI_COPY, isTranslation, tField, topicFor } from '../data/newsData.js';
import { smallImage } from '../lib/links.js';
import { cardPostText, copyText, isVideoStory, sourceLink, storyImages, threadPosts } from '../lib/news.js';
import PublisherBadge from './PublisherBadge.jsx';
import StoryImage from './StoryImage.jsx';

const STATUS_MS = 2000;

// A short row with a thumbnail, or the large card that opens the list. CSS trims
// the text; the whole card opens the full story.
export default React.memo(function NewsCard({ article, previews, lang, now, saved, onOpen, onToggleSave, lead = false }) {
  const [status, setStatus] = useState('');
  const [failedImage, setFailedImage] = useState('');
  const timer = useRef(null);
  const topic = topicFor(article.category);
  const post = cardPostText(article, lang).replace(/\n\s*\n/g, '\n');
  const copy = UI_COPY[lang];
  const posts = threadPosts(article);
  const link = sourceLink(article);
  const [image] = storyImages(article, previews);
  const video = isVideoStory(article, previews);
  const showImage = image && failedImage !== image.url;

  useEffect(() => () => clearTimeout(timer.current), []);

  function announce(next) {
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), STATUS_MS);
  }

  // One tap copies the story's own source link, never this site's address.
  async function share() {
    const copied = link ? await copyText(link) : false;
    announce(copied ? 'copied' : 'shareError');
  }

  function toggleSave() {
    const done = onToggleSave(article);
    announce(!done ? 'saveError' : saved ? 'removed' : 'saved');
  }

  return (
    <article className={`story-card${lead ? ' is-lead' : ''}`}>
      <div className="card-top">
        <PublisherBadge source={article.source} publishedAt={article.publishedAt} lang={lang} now={now}>
          {topic && <span className={`card-topic tone-${topic.id}`}>{tField(topic.label, lang)}</span>}
          {isTranslation(article, lang) && <Languages className="translated-mark" size={13} role="img" aria-label={copy.translated} />}
        </PublisherBadge>
        <div className="card-tools">
          <button
            type="button"
            aria-label={copy.save}
            aria-pressed={saved}
            title={saved ? copy.unsave : copy.save}
            className="card-tool"
            onClick={toggleSave}
          >
            <Bookmark size={18} />
          </button>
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
              {copy[status]}
            </span>
          )}
        </div>
      </div>
      {(lead || posts.length > 1) && (
        <div className="card-tags">
          {lead && <span className="thread-badge">{copy.topStory}</span>}
          {posts.length > 1 && (
            <span className="thread-badge">
              {copy.thread} · {posts.length.toLocaleString(lang)} {copy.posts}
            </span>
          )}
        </div>
      )}
      <button type="button" className="card-main" onClick={() => onOpen(article)}>
        <span className="story-title" dir="auto">{post || (video ? copy.dockVideo : copy.readStory)}</span>
        {showImage && (
          <StoryImage image={lead ? image.url : smallImage(image.url)} alt={image.alt || ''} video={video}
            frameClassName="card-photo" onFail={() => setFailedImage(image.url)}/>
        )}
      </button>
    </article>
  );
});
