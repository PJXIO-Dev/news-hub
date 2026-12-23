import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUp, ArrowUpRight, Bell, CalendarDays, CheckCheck, Clock3, LayoutGrid, Moon, Newspaper, Sun, X } from 'lucide-react';
import { CATEGORIES, UI_COPY, tField, topicFor } from './data/newsData.js';
import { alertTarget, isStale, leadStory } from './lib/feed.js';
import { splitGold } from './lib/gold.js';
import { withoutLinks } from './lib/links.js';
import { formatDateTime, formatRelative, isVideoStory, storyCopy } from './lib/news.js';
import { searchStories } from './lib/search.js';
import { useFeed } from './lib/useFeed.js';
import { useOverlay } from './lib/useOverlay.js';
import { useSaved } from './lib/useSaved.js';
import GoldTile from './components/GoldTile.jsx';
import NewsCard from './components/NewsCard.jsx';
import SearchField from './components/SearchField.jsx';
import TopicChips from './components/TopicChips.jsx';
import ArticleSheet from './components/ArticleSheet.jsx';
import BottomDock from './components/BottomDock.jsx';
import Dialog from './components/Dialog.jsx';

const PAGE_SIZE = 20;

function getStored(key) {
  try { return localStorage.getItem(`news-hub-${key}`); } catch { return null; }
}
function persist(key, value) {
  try { localStorage.setItem(`news-hub-${key}`, value); } catch { /* Storage is optional. */ }
}
function storedIds(key) {
  try { const ids = JSON.parse(getStored(key)); return Array.isArray(ids) ? ids : []; } catch { return []; }
}

function Topics({ articles, selected, lang, onSelect }) {
  return <div className="topic-list">{CATEGORIES.map(({ id, label, Icon }) => (
    <button key={id} aria-pressed={selected === id} onClick={() => onSelect(id)}>
      <span className={`topic-icon tone-${id}`}><Icon size={17}/></span>
      <span>{tField(label, lang)}</span>
      <small>{(id === 'all' ? articles.length : articles.filter((a) => a.category === id).length).toLocaleString(lang)}</small>
    </button>
  ))}</div>;
}

function AlertItem({ alert, target, lang, now, onOpen }) {
  const content = <>
    <time dateTime={alert.publishedAt}>{formatRelative(alert.publishedAt, lang, now)}{target.url && <ArrowUpRight size={13} aria-hidden="true"/>}</time>
    <p dir="auto">{withoutLinks(tField(alert.title, lang))}</p>
  </>;
  return <li>{target.storyId ? <button type="button" onClick={() => onOpen({ storyId: target.storyId })}>{content}</button>
    : target.url ? <a href={target.url} target="_blank" rel="noopener noreferrer">{content}</a>
      : content}</li>;
}

export default function App() {
  const [lang, setLang] = useState(() => getStored('lang') === 'ar' ? 'ar' : 'en');
  const [theme, setTheme] = useState(() => getStored('theme') === 'dark' ? 'dark' : 'light');
  const [category, setCategory] = useState('all');
  const { storyId, panel, open, close } = useOverlay();
  const [shown, setShown] = useState(PAGE_SIZE);
  const overlayOpen = Boolean(storyId || panel);
  // New stories go straight in only when that cannot move what is being read.
  const { stories, alerts, lastUpdated, previews, status, retry, now, pendingCount, showPending } =
    useFeed(() => !overlayOpen && window.scrollY < 120);
  const [read, setRead] = useState(() => storedIds('read-alerts'));
  const [cleared, setCleared] = useState(() => storedIds('cleared-alerts'));
  const [dock, setDock] = useState('home');
  const [query, setQuery] = useState('');
  const searchInput = useRef(null);
  const { saved, toggle } = useSaved();
  const savedIds = useMemo(() => new Set(saved.map(({ id }) => id)), [saved]);
  const toggleSave = useCallback((article) => toggle(storyCopy(article, previews)), [toggle, previews]);
  const copy = UI_COPY[lang];

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.title = UI_COPY[lang].pageTitle;
    persist('lang', lang);
  }, [lang]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    persist('theme', theme);
  }, [theme]);
  const visibleAlerts = useMemo(() => alerts.filter((a) => !cleared.includes(a.id))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)), [alerts, cleared]);
  const unread = visibleAlerts.filter((a) => !read.includes(a.id)).length;
  useEffect(() => {
    if (panel !== 'alerts' || status !== 'ready' || !unread) return;
    const ids = [...new Set([...read, ...visibleAlerts.map((a) => a.id)])];
    setRead(ids);
    persist('read-alerts', JSON.stringify(ids));
  }, [panel, visibleAlerts, read, unread, status]);

  const byNewest = (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  const { gold, news } = useMemo(() => splitGold(stories), [stories]);
  const listed = useMemo(() => {
    if (dock === 'saved') return saved;
    if (dock === 'search') return searchStories(stories, query).sort(byNewest);
    return news
      .filter((article) => (dock === 'video' ? isVideoStory(article, previews) : category === 'all' || article.category === category))
      .sort(byNewest);
  }, [dock, saved, stories, query, news, category, previews]);
  const lead = useMemo(() => (dock === 'home' || dock === 'video' ? leadStory(listed, category) : null), [dock, listed, category]);
  const ordered = lead ? [lead, ...listed.filter((article) => article !== lead)] : listed;
  const selected = dock === 'home' ? category : '';
  // Saved stories are on the device, so they show even when the feed does not load.
  const listStatus = dock === 'saved' ? 'ready' : status;

  // Keep the open story on screen if a refresh drops it from the feed.
  const lastStory = useRef(null);
  const found = storyId ? stories.find(({ id }) => id === storyId) || saved.find(({ id }) => id === storyId) : null;
  if (found) lastStory.current = found;
  const story = found || (storyId && lastStory.current?.id === storyId ? lastStory.current : null);
  const openStory = useCallback((article) => open({ storyId: article.id }), [open]);
  const closeOverlay = () => close();

  const pickTopic = (id) => {
    setDock('home');
    setCategory(id);
    setShown(PAGE_SIZE);
    window.scrollTo(0, 0);
  };
  const changeDock = (id) => {
    // Render first: phones open the keyboard only when the field gets focus during the tap.
    flushSync(() => {
      setDock(id);
      setShown(PAGE_SIZE);
      if (id === 'home') setCategory('all');
    });
    window.scrollTo(0, 0);
    if (id === 'search') searchInput.current.focus({ preventScroll: true });
  };
  const headings = { video: copy.dockVideo, search: copy.dockSearch, saved: copy.dockSaved };
  const emptyText = { video: copy.noVideos, search: query.trim() ? copy.noResults : copy.searchStart, saved: copy.noSaved }[dock] || copy.noStories;
  const selectedLabel = tField(topicFor(category)?.label, lang);
  const stale = Boolean(lastUpdated) && isStale(lastUpdated, now);
  const editionDate = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-ca-gregory' : 'en-GB', {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Riyadh',
  }).format(now);

  return <>
    <header className="masthead"><div className="mast-inner">
      <button className="brand" onClick={() => pickTopic('all')} aria-label={copy.newsHub}>
        <span className="brand-mark" aria-hidden="true"><i/><i/><i/></span><span>{copy.newsHub}</span>
      </button>
      <nav className="desktop-nav" aria-label={copy.newsHub}>
        <button aria-current="page" onClick={() => pickTopic('all')}><Newspaper/>{copy.feed}</button>
      </nav>
      <div className="utilities">
        <button className="lang-button" lang={lang === 'en' ? 'ar' : 'en'} onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>{lang === 'en' ? 'العربية' : 'English'}</button>
        <button className="icon-button" aria-label={theme === 'dark' ? copy.light : copy.dark} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun/> : <Moon/>}</button>
        <button className="bell-button" onClick={() => open({ panel: 'alerts' })} aria-label={`${copy.notifications} · ${unread.toLocaleString(lang)} ${copy.unread}`}>
          <Bell size={17}/><span className="full-bell-label">{copy.notifications}</span><span className="short-bell-label">{copy.alerts}</span>{unread > 0 && <b>{unread.toLocaleString(lang)}</b>}
        </button>
      </div>
    </div></header>
    {pendingCount > 0 && <button type="button" className="new-stories" onClick={() => { showPending(); window.scrollTo(0, 0); }}>
      <ArrowUp size={16} aria-hidden="true"/>{copy.newStories.replace('{n}', pendingCount.toLocaleString(lang))}
    </button>}
    <main className="workspace">
      <div className="desk-heading">
        <div className="edition-date"><CalendarDays size={14}/>{editionDate}</div>
        {lastUpdated && <div className={`feed-age${stale ? ' is-stale' : ''}`}>{(stale ? copy.noUpdates : copy.updatedAgo)
          .replace('{time}', stale ? formatDateTime(lastUpdated, lang) : formatRelative(new Date(Math.min(Date.parse(lastUpdated), now)).toISOString(), lang, now))}</div>}
      </div>
      <div className="desk-layout">
        <div className="feed-column">
          {dock === 'search'
            ? <SearchField ref={searchInput} query={query} copy={copy} onChange={(value) => { setQuery(value); setShown(PAGE_SIZE); }}/>
            : <TopicChips selected={selected} lang={lang} label={copy.topics} onSelect={pickTopic}/>}
          {gold && (selected === 'all' || selected === 'gold') && <GoldTile gold={gold} copy={copy} lang={lang} now={now} onOpen={openStory}/>}
          <section className="feed-section">
            <div className="section-heading"><span className="section-icon"><Newspaper/></span>
              <h2>{headings[dock] || (category !== 'all' ? selectedLabel : copy.latestStories)}</h2>
              {listStatus === 'ready' && (dock !== 'search' || query.trim()) && <span className="section-count">{listed.length.toLocaleString(lang)}</span>}
            </div>
            {listStatus === 'loading' && <p className="state" role="status">{copy.loading}</p>}
            {listStatus === 'error' && <div className="state" role="alert">{copy.loadError}<button onClick={retry}>{copy.retry}</button></div>}
            {listStatus === 'ready' && (listed.length ? <><div className="story-list">{ordered.slice(0, shown).map((article) =>
              <NewsCard key={article.id} article={article} lead={article === lead} previews={previews} lang={lang} now={now} saved={savedIds.has(article.id)} onOpen={openStory} onToggleSave={toggleSave}/>)}</div>
              {ordered.length > shown && <button type="button" className="load-more" onClick={() => setShown(shown + PAGE_SIZE)}>{copy.loadMore.replace('{n}', (ordered.length - shown).toLocaleString(lang))}</button>}</> :
              <div className="state">{emptyText}</div>)}
            {dock === 'saved' && listed.length > 0 && <p className="saved-note">{copy.savedNote}</p>}
          </section>
        </div>
        <aside className="sidebar">
          <div className="side-head"><LayoutGrid size={17}/><h2>{copy.myTopics}</h2></div>
          <Topics articles={news} selected={selected} lang={lang} onSelect={pickTopic}/>
          {lastUpdated && <div className="update-info"><Clock3 size={15}/><div>{copy.updated}<time dateTime={lastUpdated}>{formatDateTime(lastUpdated, lang)}</time></div></div>}
        </aside>
      </div>
    </main>
    <BottomDock activeTab={dock} copy={copy} onChangeTab={changeDock}/>
    {panel === 'alerts' && <Dialog label={copy.notifications} onClose={closeOverlay}>
      <div className="panel-head"><h2>{copy.notifications}</h2><button type="button" autoFocus className="icon-button" aria-label={copy.close} onClick={closeOverlay}><X/></button></div>
      <div className="alerts-content">
        {status === 'loading' ? <p role="status">{copy.loading}</p> : status === 'error' ? <div className="state">{copy.loadError}<button onClick={retry}>{copy.retry}</button></div> : visibleAlerts.length ? <>
          <button className="clear-alerts" onClick={() => {
            const ids = [...new Set([...cleared, ...visibleAlerts.map((a) => a.id)])];
            setCleared(ids); persist('cleared-alerts', JSON.stringify(ids));
          }}><CheckCheck size={17}/>{copy.clearAlerts}</button>
          <ul>{visibleAlerts.map((a) => <AlertItem key={a.id} alert={a} target={alertTarget(a, stories)} lang={lang} now={now} onOpen={open}/>)}</ul>
        </> : <p className="empty-alerts"><CheckCheck/>{copy.noAlerts}</p>}
      </div>
    </Dialog>}
    {story && <ArticleSheet key={story.id} article={story} previews={previews} copy={copy} lang={lang} saved={savedIds.has(story.id)} onToggleSave={toggleSave} onClose={closeOverlay}/>}
    {storyId && !story && status === 'ready' && <Dialog label={copy.readStory} onClose={closeOverlay}>
      <div className="panel-head"><h2>{copy.newsHub}</h2><button type="button" autoFocus className="icon-button" aria-label={copy.close} onClick={closeOverlay}><X/></button></div>
      <p className="story-gone">{copy.storyGone}</p>
    </Dialog>}
  </>;
}
