import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import { UI_COPY, tField, topicFor } from '../data/newsData.js';
import { cardPostText } from '../lib/news.js';
import PublisherBadge from './PublisherBadge.jsx';
import StoryImage from './StoryImage.jsx';

const PREVIEW_LIMIT = 330;

// Shorten a long post at a word boundary. Returns null when the post already fits.
function previewOf(text) {
  const chars = Array.from(text);
  if (chars.length <= PREVIEW_LIMIT) return null;
  let cut = chars.slice(0, PREVIEW_LIMIT).join('');
  const space = cut.lastIndexOf(' ');
  if (space > PREVIEW_LIMIT * 0.6) cut = cut.slice(0, space);
  return cut.trimEnd();
}

export default function NewsCard({ article, lang, onOpen }) {
  const [expanded, setExpanded] = useState(false);
  const topic = topicFor(article.category);
  const post = cardPostText(article, lang);
  const preview = previewOf(post);
  const copy = UI_COPY[lang];
  const open = () => onOpen(article.id);

  return (
    <article className="story-card">
      <div className="card-top">
        <PublisherBadge source={article.source} publishedAt={article.publishedAt} lang={lang} />
        <div className="card-tools">
          <button type="button" aria-label={copy.readStory} className="card-tool" onClick={open}>
            <MoreVertical size={18} />
          </button>
        </div>
      </div>
      {topic && (
        <span className={`topic-tag tone-${topic.id}`}>
          <topic.Icon size={13} />
          {tField(topic.label, lang)}
        </span>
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
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? copy.readLess : copy.readMore}
        </button>
      )}
      {article.image && (
        <span className="card-photo-hit" onClick={open} role="presentation">
          <StoryImage image={article.image} alt="" frameClassName="card-photo" />
        </span>
      )}
    </article>
  );
}
