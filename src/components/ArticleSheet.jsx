import React, { useState } from 'react';
import { ArrowUpRight, Bookmark, Share2, X } from 'lucide-react';
import { tField, topicFor } from '../data/newsData.js';
import { formatDateTime } from '../lib/news.js';
import Dialog from './Dialog.jsx';
import StoryImage from './StoryImage.jsx';

export default function ArticleSheet({ article, copy, lang, isSaved, onToggleSave, onClose }) {
  const [status, setStatus] = useState('');
  const title = tField(article.title, lang);
  const summary = tField(article.summary, lang);
  const author = tField(article.author, lang);
  const source = tField(article.source?.name, lang);
  const published = formatDateTime(article.publishedAt, lang);
  const paragraphs = article.paragraphs?.[lang] || article.paragraphs?.en || [];
  const postText = summary || title;
  const topic = topicFor(article.category);
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, text: title, url: article.source?.url });
      else { await navigator.clipboard.writeText(title); setStatus(copy.copied); }
    } catch (error) { if (error.name !== 'AbortError') setStatus(copy.shareError); }
  }
  return (
    <Dialog label={copy.readStory} onClose={onClose} className="reader">
      <div className="panel-head"><span className="topic-tag">{tField(topic?.label, lang)}</span>
        <button autoFocus className="icon-button" aria-label={copy.close} onClick={onClose}><X/></button></div>
      <div className="reader-body">
        <StoryImage image={article.image} alt="" frameClassName="reader-photo"/>
        {paragraphs.length ? paragraphs.map((p, i) => <p key={i} dir="auto">{typeof p === 'string' ? p : <><strong>{p.lead}</strong> {p.body}</>}</p>) :
          postText && postText.split(/\n\s*\n/).map((p, i) => <p key={i} dir="auto">{p}</p>)}
        <footer className="reader-meta">
          {author && <span>{copy.by} <bdi>{author}</bdi></span>}
          {source && source !== author && <bdi>{source}</bdi>}
          {published && <time dateTime={article.publishedAt}>{published}</time>}
        </footer>
        <div className="reader-actions">{article.source?.url && <a href={article.source.url} target="_blank" rel="noopener noreferrer">{copy.readAtSource}<ArrowUpRight size={16}/></a>}
          <button onClick={share}><Share2 size={16}/>{copy.share}</button>
          <button onClick={() => onToggleSave(article.id)}><Bookmark size={16} className={isSaved ? 'fill-current' : ''}/>{isSaved ? copy.saved : copy.save}</button></div>
        {status && <p role="status">{status}</p>}
      </div>
    </Dialog>
  );
}
