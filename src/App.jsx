import React, { useEffect, useMemo, useState } from 'react';
import { Bell, CalendarDays, CheckCheck, ChevronDown, Clock3, LayoutGrid, Moon, Newspaper, Sun, X } from 'lucide-react';
import { CATEGORIES, UI_COPY, tField, topicFor } from './data/newsData.js';
import { formatDateTime, formatRelative, loadNews, selectTrending } from './lib/news.js';
import PopularDeck from './components/PopularDeck.jsx';
import NewsCard from './components/NewsCard.jsx';
import ArticleSheet from './components/ArticleSheet.jsx';
import BottomDock from './components/BottomDock.jsx';
import Dialog from './components/Dialog.jsx';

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

export default function App() {
  const [lang, setLang] = useState(() => getStored('lang') === 'ar' ? 'ar' : 'en');
  const [theme, setTheme] = useState(() => getStored('theme') === 'dark' ? 'dark' : 'light');
  const [category, setCategory] = useState('all');
  const [panel, setPanel] = useState('');
  const [story, setStory] = useState(null);
  const [data, setData] = useState({ stories: [], alerts: [], lastUpdated: null });
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  const [read, setRead] = useState(() => storedIds('read-alerts'));
  const [cleared, setCleared] = useState(() => storedIds('cleared-alerts'));
  const [dock, setDock] = useState('home');
  const [savedIds, setSavedIds] = useState([]);
  const copy = UI_COPY[lang];
  const { stories, alerts, lastUpdated } = data;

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
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    loadNews(controller.signal).then((news) => {
      if (controller.signal.aborted) return;
      setData(news);
      setStatus('ready');
    }).catch((error) => { if (error.name !== 'AbortError') setStatus('error'); });
    return () => controller.abort();
  }, [retry]);

  const visibleAlerts = useMemo(() => alerts.filter((a) => !cleared.includes(a.id))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)), [alerts, cleared]);
  const unread = visibleAlerts.filter((a) => !read.includes(a.id)).length;
  useEffect(() => {
    if (panel !== 'alerts' || status !== 'ready' || !unread) return;
    const ids = [...new Set([...read, ...visibleAlerts.map((a) => a.id)])];
    setRead(ids);
    persist('read-alerts', JSON.stringify(ids));
  }, [panel, visibleAlerts, read, unread, status]);

  const popular = useMemo(() => selectTrending(stories), [stories]);
  const byNewest = (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  const filtered = useMemo(() => stories
    .filter((article) => category === 'all' || article.category === category)
    .sort(byNewest), [stories, category]);
  const listed = useMemo(() => {
    if (dock === 'saved') return stories.filter((article) => savedIds.includes(article.id)).sort(byNewest);
    if (dock === 'video') return stories.filter((article) => /amplify_video|video_thumb|\.mp4|youtu\.?be/i.test(article.image || '')).sort(byNewest);
    if (dock === 'news') return [...stories].sort(byNewest);
    return filtered;
  }, [dock, stories, savedIds, filtered]);

  const pickTopic = (id) => {
    setDock('home');
    setCategory(id);
    setPanel('');
    window.scrollTo(0, 0);
  };
  const changeDock = (id) => {
    setDock(id);
    setPanel('');
    if (id === 'home' || id === 'news') setCategory('all');
    window.scrollTo(0, 0);
  };
  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };
  const topicList = <Topics articles={stories} selected={category} lang={lang} onSelect={pickTopic}/>;
  const selectedLabel = tField(topicFor(category)?.label, lang);
  const openArticle = (id) => setStory(stories.find((a) => a.id === id));
  const editionDate = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-ca-gregory' : 'en-GB', {
    weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Riyadh',
  }).format(new Date());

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
        <button className="bell-button" onClick={() => setPanel('alerts')} aria-label={`${copy.notifications} · ${unread.toLocaleString(lang)} ${copy.unread}`}>
          <Bell size={17}/><span className="full-bell-label">{copy.notifications}</span><span className="short-bell-label">{copy.alerts}</span>{unread > 0 && <b>{unread.toLocaleString(lang)}</b>}
        </button>
      </div>
    </div></header>
    <main className="workspace">
      <div className="desk-heading">
        <div className="edition-date"><CalendarDays size={14}/>{editionDate}</div>
      </div>
      <div className="desk-layout">
        <div className="feed-column">
          <button className="mobile-topic" onClick={() => setPanel('topics')}><LayoutGrid size={17}/>{copy.topics}<span>{selectedLabel}</span><ChevronDown size={16}/></button>
          {status === 'ready' && dock === 'home' && category === 'all' &&
            <PopularDeck articles={popular} lang={lang} copy={copy} onOpen={openArticle}/>}
          <section className="feed-section">
            <div className="section-heading"><span className="section-icon"><Newspaper/></span>
              <h2>{dock === 'saved' ? copy.dockSaved : dock === 'video' ? copy.dockVideo : dock === 'news' ? copy.dockNews : category !== 'all' ? selectedLabel : copy.latestStories}</h2>
              {status === 'ready' && <span className="section-count">{listed.length.toLocaleString(lang)}</span>}
            </div>
            {status === 'loading' && <p className="state" role="status">{copy.loading}</p>}
            {status === 'error' && <div className="state" role="alert">{copy.loadError}<button onClick={() => setRetry(retry + 1)}>{copy.retry}</button></div>}
            {status === 'ready' && (listed.length ? <div className="story-list">{listed.map((article) =>
              <NewsCard key={article.id} article={article} lang={lang} isSaved={savedIds.includes(article.id)} onToggleSave={toggleSave} onOpen={openArticle}/>)}</div> :
              <div className="state">{dock === 'saved' ? copy.noSaved : dock === 'video' ? copy.noVideos : copy.noStories}</div>)}
          </section>
        </div>
        <aside className="sidebar">
          <div className="side-head"><LayoutGrid size={17}/><h2>{copy.myTopics}</h2></div>
          {topicList}
          {lastUpdated && <div className="update-info"><Clock3 size={15}/><div>{copy.updated}<time dateTime={lastUpdated}>{formatDateTime(lastUpdated, lang)}</time></div></div>}
        </aside>
      </div>
    </main>
    <BottomDock activeTab={dock} savedCount={savedIds.length} copy={copy} onChangeTab={changeDock}/>
    {panel && <Dialog label={panel === 'topics' ? copy.myTopics : copy.notifications} onClose={() => setPanel('')}>
      <div className="panel-head"><h2>{panel === 'topics' ? copy.myTopics : copy.notifications}</h2><button autoFocus className="icon-button" aria-label={copy.close} onClick={() => setPanel('')}><X/></button></div>
      {panel === 'topics' ? topicList : <div className="alerts-content">
        {status === 'loading' ? <p role="status">{copy.loading}</p> : status === 'error' ? <div className="state">{copy.loadError}<button onClick={() => setRetry(retry + 1)}>{copy.retry}</button></div> : visibleAlerts.length ? <>
          <button className="clear-alerts" onClick={() => {
            const ids = [...new Set([...cleared, ...visibleAlerts.map((a) => a.id)])];
            setCleared(ids); persist('cleared-alerts', JSON.stringify(ids));
          }}><CheckCheck size={17}/>{copy.clearAlerts}</button>
          <ul>{visibleAlerts.map((a) => <li key={a.id}><time>{formatRelative(a.publishedAt, lang)}</time><p dir="auto">{tField(a.title, lang)}</p></li>)}</ul>
        </> : <p className="empty-alerts"><CheckCheck/>{copy.noAlerts}</p>}
      </div>}
    </Dialog>}
    {story && <ArticleSheet article={story} copy={copy} lang={lang} isSaved={savedIds.includes(story.id)} onToggleSave={toggleSave} onClose={() => setStory(null)}/>}
  </>;
}
