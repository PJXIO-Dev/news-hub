import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Languages, Share2, X } from 'lucide-react';
import { isTranslation, tField, topicFor } from '../data/newsData.js';
import { withoutLinks } from '../lib/links.js';
import { copyText, formatDateTime, isVideoStory, sourceLink, storyImages, threadPosts, videoSource } from '../lib/news.js';
import Dialog from './Dialog.jsx';
import StoryImage from './StoryImage.jsx';
import ThreadTimeline from './ThreadTimeline.jsx';
import VideoPlayer from './VideoPlayer.jsx';

export default function ArticleSheet({ article, previews, copy, lang, saved, onToggleSave, onClose }) {
  const [status, setStatus] = useState(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [original, setOriginal] = useState(false);
  const translation = isTranslation(article, lang);
  const textLang = translation && original ? article.lang : lang;
  const title = withoutLinks(tField(article.title, textLang));
  const summary = withoutLinks(tField(article.summary, textLang));
  const author = tField(article.author, lang);
  const source = tField(article.source?.name, lang);
  const published = formatDateTime(article.publishedAt, lang);
  const topic = topicFor(article.category);
  const link = sourceLink(article);
  const videoUrl = videoSource(article, previews);
  const images = storyImages(article, previews);
  const showVideo = Boolean(videoUrl) && !videoFailed;
  // A video whose file is missing or fails to play: its poster leads to the source.
  const watchElsewhere = !showVideo && Boolean(link) && isVideoStory(article, previews);
  const posts = threadPosts(article);
  const threaded = posts.length > 1;
  const translated = Array.isArray(article.paragraphs) ? article.paragraphs : article.paragraphs?.[textLang] || article.paragraphs?.en;
  const paragraphs = Array.isArray(translated) && translated.length ? translated : (summary || title).split(/\n\s*\n/);
  const body = paragraphs.map((paragraph) => ({
    lead: withoutLinks(paragraph?.lead),
    text: withoutLinks(typeof paragraph === 'string' ? paragraph : paragraph?.body),
  })).filter(({ lead, text }) => lead || text);

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(null), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  async function share() {
    const copied = link ? await copyText(link) : false;
    setStatus({ copied, text: copied ? copy.copied : copy.shareError });
  }

  function toggleSave() {
    const done = onToggleSave(article);
    setStatus({ text: !done ? copy.saveError : saved ? copy.removed : copy.saved });
  }

  return (
    <Dialog label={copy.readStory} onClose={onClose} className="reader">
      <div className="panel-head"><span className="topic-tag">{tField(topic?.label, lang)}</span>
        <button type="button" autoFocus className="icon-button" aria-label={copy.close} onClick={onClose}><X/></button></div>
      <div className="reader-body">
        {!threaded && showVideo && <VideoPlayer src={videoUrl} poster={images[0]?.url} title={copy.dockVideo} onFail={() => setVideoFailed(true)} />}
        {!threaded && images.slice(showVideo ? 1 : 0).map(({ url, alt }, i) => (watchElsewhere && i === 0
          ? <a key={url} className="reader-watch" href={link} target="_blank" rel="noopener noreferrer" aria-label={copy.watchAtSource}>
            <StoryImage image={url} alt={alt || ''} video frameClassName="reader-photo"/>
          </a>
          : <StoryImage key={url} image={url} alt={alt || ''} frameClassName="reader-photo"/>
        ))}
        {threaded
          ? <ThreadTimeline article={article} parts={posts} previews={previews} lang={lang} textLang={textLang} copy={copy} />
          : body.map(({ lead, text }, i) => <p key={i} dir="auto">
            {lead && <><strong>{lead}</strong>{text && ' '}</>}{text}
          </p>)}
        {translation && <button type="button" className="translation-toggle" onClick={() => setOriginal(!original)}>
          <Languages size={16} aria-hidden="true"/>{original ? copy.showTranslation : `${copy.translated} · ${copy.showOriginal}`}
        </button>}
        <footer className="reader-meta">
          {author && <span>{copy.by} <bdi>{author}</bdi></span>}
          {source && source !== author && <bdi>{source}</bdi>}
          {published && <time dateTime={article.publishedAt}>{published}</time>}
        </footer>
        <div className="reader-actions">
          {link && <a href={link} target="_blank" rel="noopener noreferrer">{watchElsewhere ? copy.watchAtSource : copy.readAtSource}<ArrowUpRight size={16} aria-hidden="true"/></a>}
          <button type="button" aria-pressed={saved} title={saved ? copy.unsave : copy.save} onClick={toggleSave}><Bookmark size={16}/> {copy.save}</button>
          {link && <button type="button" title={copy.copyLink} onClick={share}>{status?.copied ? <Check size={16}/> : <Share2 size={16}/>} {copy.share}</button>}
          <div className="reader-share-status" role="status">{status?.text}</div>
        </div>
      </div>
    </Dialog>
  );
}
