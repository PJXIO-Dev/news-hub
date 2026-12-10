import React from 'react';
import { tField, topicFor } from '../data/newsData.js';
import { cardPostText, formatRelative } from '../lib/news.js';
import StoryImage from './StoryImage.jsx';

export default function NewsCard({ article, lang, onOpen }) {
  const topic = topicFor(article.category);
  const title = cardPostText(article, lang);
  const source = tField(article.source?.name, lang);
  return (
    <article className="story-row">
      <button className="story-button" onClick={() => onOpen(article.id)}>
        <span className="story-text">
          <span className="story-meta">
            {topic && <span className={`topic-tag tone-${topic.id}`}><topic.Icon size={13}/>{tField(topic.label, lang)}</span>}
            <time dateTime={article.publishedAt}>{formatRelative(article.publishedAt, lang)}</time>
          </span>
          {title && <p className="story-title" dir="auto">{title}</p>}
          {source && <span className="source-line"><span className="source-rule"/><bdi>{source}</bdi></span>}
        </span>
        <StoryImage image={article.image} alt="" frameClassName="story-thumb" />
      </button>
    </article>
  );
}
