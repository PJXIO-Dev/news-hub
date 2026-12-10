import React from 'react';
import { Bookmark, MoreVertical } from 'lucide-react';
import { tField, topicFor } from '../data/newsData.js';
import { cardPostText } from '../lib/news.js';
import PublisherBadge from './PublisherBadge.jsx';
import StoryImage from './StoryImage.jsx';

export default function NewsCard({ article, lang, isSaved, onToggleSave, onOpen }) {
  const topic = topicFor(article.category);
  const post = cardPostText(article, lang);
  return (
    <article className="story-card">
      <div className="card-top">
        <PublisherBadge source={article.source} publishedAt={article.publishedAt} lang={lang} />
        <div className="card-tools">
          <button
            type="button"
            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark story'}
            className={`card-tool${isSaved ? ' is-saved' : ''}`}
            onClick={() => onToggleSave(article.id)}
          >
            <Bookmark size={16} className={isSaved ? 'fill-current' : ''} />
          </button>
          <button type="button" aria-label="Open story" className="card-tool" onClick={() => onOpen(article.id)}>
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
      <button type="button" className="card-open" onClick={() => onOpen(article.id)}>
        {post && <p className="story-title" dir="auto">{post}</p>}
        <StoryImage image={article.image} alt="" frameClassName="card-photo" />
      </button>
    </article>
  );
}
