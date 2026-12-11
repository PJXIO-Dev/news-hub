import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Share2, X } from 'lucide-react';
import { tField, topicFor } from '../data/newsData.js';
import { formatDateTime, isVideoStory, xPostId } from '../lib/news.js';
import Dialog from './Dialog.jsx';
import StoryImage from './StoryImage.jsx';

const EMBED_ORIGIN = 'https://platform.twitter.com';

export default function ArticleSheet({ article, copy, lang, dark, onClose }) {
  const [status, setStatus] = useState('');
  const frame = useRef(null);
  const title = tField(article.title, lang);
  const summary = tField(article.summary, lang);
  const author = tField(article.author, lang);
  const source = tField(article.source?.name, lang);
  const published = formatDateTime(article.publishedAt, lang);
  const paragraphs = article.paragraphs?.[lang] || article.paragraphs?.en || [];
  const postText = summary || title;
  const topic = topicFor(article.category);
  const link = article.source?.url || '';
  // Video posts carry only a poster picture, so play them through X's own embed.
  const postId = isVideoStory(article) ? xPostId(link) : '';

  // The embed reports its content height; without this the frame keeps its starting height.
  useEffect(() => {
    if (!postId) return undefined;
    const onMessage = (event) => {
      if (event.origin !== EMBED_ORIGIN || !frame.current) return;
      let data = event.data;
      if (typeof data === 'string') { try { data = JSON.parse(data); } catch { return; } }
      const payload = data?.['twttr.embed'];
      const height = payload?.method === 'twttr.private.resize' ? payload.params?.[0]?.height : 0;
      if (height > 0) frame.current.style.height = `${height}px`;
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [postId]);

  // Copy the link when the async clipboard is blocked (older or embedded browsers).
  function legacyCopy(text) {
    try {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;top:0;opacity:0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      return copied;
    } catch { return false; }
  }

  // Share only the source link, never the post text.
  async function share() {
    if (!link) { setStatus(copy.shareError); return; }
    try {
      if (navigator.share) { await navigator.share({ url: link }); return; }
      try { await navigator.clipboard.writeText(link); setStatus(copy.copied); }
      catch { setStatus(legacyCopy(link) ? copy.copied : copy.shareError); }
    } catch (error) { if (error.name !== 'AbortError') setStatus(copy.shareError); }
  }

  return (
    <Dialog label={copy.readStory} onClose={onClose} className="reader">
      <div className="panel-head"><span className="topic-tag">{tField(topic?.label, lang)}</span>
        <button autoFocus className="icon-button" aria-label={copy.close} onClick={onClose}><X/></button></div>
      <div className="reader-body">
        {postId ? (
          <iframe
            ref={frame}
            className="reader-video"
            title={copy.dockVideo}
            loading="lazy"
            src={`${EMBED_ORIGIN}/embed/Tweet.html?id=${postId}&theme=${dark ? 'dark' : 'light'}&dnt=true`}
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          />
        ) : (
          <StoryImage image={article.image} alt="" frameClassName="reader-photo"/>
        )}
        {paragraphs.length ? paragraphs.map((p, i) => <p key={i} dir="auto">{typeof p === 'string' ? p : <><strong>{p.lead}</strong> {p.body}</>}</p>) :
          postText && postText.split(/\n\s*\n/).map((p, i) => <p key={i} dir="auto">{p}</p>)}
        <footer className="reader-meta">
          {author && <span>{copy.by} <bdi>{author}</bdi></span>}
          {source && source !== author && <bdi>{source}</bdi>}
          {published && <time dateTime={article.publishedAt}>{published}</time>}
        </footer>
        <div className="reader-actions">{link && <a href={link} target="_blank" rel="noopener noreferrer">{copy.readAtSource}<ArrowUpRight size={16}/></a>}
          <button onClick={share}><Share2 size={16}/>{copy.share}</button></div>
        {status && <p role="status">{status}</p>}
      </div>
    </Dialog>
  );
}
