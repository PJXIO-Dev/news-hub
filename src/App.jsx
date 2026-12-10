import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, ChevronLeft, Moon, MoreVertical, Search, Sun, X } from 'lucide-react';
import { CATEGORIES, UI_COPY, tField } from './data/newsData.js';
import { formatDateTime, formatRelative, loadNews, selectTrending } from './lib/news.js';
import PopularDeck from './components/PopularDeck.jsx';
import NewsCard from './components/NewsCard.jsx';
import ArticleSheet from './components/ArticleSheet.jsx';
import BottomDock from './components/BottomDock.jsx';

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('news-hub-lang') === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('news-hub-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [articles, setArticles] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loadStatus, setLoadStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [reloadKey, setReloadKey] = useState(0);
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'all' | 'briefings' | 'saved'
  const [categoryId, setCategoryId] = useState('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [likedIds, setLikedIds] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [openArticleId, setOpenArticleId] = useState(null);
  const [toast, setToast] = useState('');

  const copy = UI_COPY[lang];

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.title = UI_COPY[lang].pageTitle;
    try {
      localStorage.setItem('news-hub-lang', lang);
    } catch {
      // ignore storage failure
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('news-hub-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadStatus('loading');
    loadNews(controller.signal)
      .then((data) => {
        setArticles(data.stories);
        setAlerts(data.alerts);
        setLastUpdated(data.lastUpdated);
        setLoadStatus('ready');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setLoadStatus('error');
      });
    return () => controller.abort();
  }, [reloadKey]);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => setToast(''), 2400);
  };

  const toggleLike = (id) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? copy.toastRemoved : copy.toastSaved);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const handleShare = (article) => {
    navigator.clipboard
      ?.writeText(`${tField(article.title, lang)} — ${copy.newsHub}`)
      .catch(() => {});
    showToast(copy.toastCopied);
  };

  const handleAddComment = (articleId, text) => {
    setArticles((prev) =>
      prev.map((a) =>
        a.id === articleId
          ? {
              ...a,
              comments: [
                {
                  id: `c-${Date.now()}`,
                  author: copy.you,
                  time: copy.justNow,
                  text,
                },
                ...a.comments,
              ],
            }
          : a
      )
    );
    showToast(copy.toastCommented);
  };

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const matchesCat = categoryId === 'all' || a.category === categoryId;
      if (!matchesCat) return false;
      if (!q) return true;
      const cat = CATEGORIES.find((c) => c.id === a.category);
      const haystack = [
        tField(a.title, 'en'),
        tField(a.title, 'ar'),
        tField(cat?.label, 'en'),
        tField(cat?.label, 'ar'),
        tField(a.source?.name, 'en'),
        tField(a.source?.name, 'ar'),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, categoryId, searchQuery]);

  const popularArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return selectTrending(articles);
    return selectTrending(
      articles.filter((a) => {
        const cat = CATEGORIES.find((c) => c.id === a.category);
        const haystack = [
          tField(a.title, 'en'),
          tField(a.title, 'ar'),
          tField(cat?.label, 'en'),
          tField(cat?.label, 'ar'),
          tField(a.source?.name, 'en'),
          tField(a.source?.name, 'ar'),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
    );
  }, [articles, searchQuery]);

  const savedArticles = useMemo(
    () => articles.filter((a) => savedIds.includes(a.id)),
    [articles, savedIds]
  );

  const openArticle = useMemo(
    () => articles.find((a) => a.id === openArticleId) || null,
    [articles, openArticleId]
  );

  const LanguageSwitch = () => (
    <div
      role="group"
      aria-label="Language switch"
      className="inline-flex items-center rounded-full bg-white/90 p-0.5 shadow-card border border-black/[0.04] dark:bg-[#171d1b] dark:border-white/[0.08] dark:shadow-card-dark"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
          lang === 'en'
            ? 'bg-ink text-white dark:bg-[#f2f6f3] dark:text-[#111315]'
            : 'text-muted hover:text-ink dark:text-[#96a39d] dark:hover:text-[#eef3f0]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('ar')}
        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
          lang === 'ar'
            ? 'bg-ink text-white dark:bg-[#f2f6f3] dark:text-[#111315]'
            : 'text-muted hover:text-ink dark:text-[#96a39d] dark:hover:text-[#eef3f0]'
        }`}
      >
        العربية
      </button>
    </div>
  );

  const ThemeToggle = () => (
    <button
      type="button"
      onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      aria-label={theme === 'dark' ? copy.switchToLight : copy.switchToDark}
      title={theme === 'dark' ? copy.switchToLight : copy.switchToDark}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-card hover:bg-white dark:bg-[#171d1b] dark:text-[#eef3f0] dark:border dark:border-white/[0.08] dark:hover:bg-[#1f2825] transition"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );

  return (
    <div className="news-canvas min-h-screen pb-28 transition-colors duration-200">
      <div className="mx-auto max-w-[1140px] px-4 pt-6 sm:px-8 sm:pt-8">
        {/* TOP HEADER (Screen 1 vs Screen 2) */}
        {activeTab === 'all' ? (
          <header className="mb-6 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              aria-label={copy.backToHub}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-ink shadow-card hover:bg-white dark:bg-[#171d1b] dark:text-[#eef3f0] dark:border dark:border-white/[0.08] transition"
            >
              <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
            </button>
            <h1 className="font-display text-lg font-bold text-ink dark:text-[#f2f6f3]">
              {copy.news}
            </h1>
            <div className="flex items-center gap-2">
              <LanguageSwitch />
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label={copy.searchPlaceholder}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-ink shadow-card hover:bg-white dark:bg-[#171d1b] dark:text-[#eef3f0] dark:border dark:border-white/[0.08] transition"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
            </div>
          </header>
        ) : (
          <header className="mb-5 flex items-center justify-between gap-3">
            <div className="text-start">
              <p className="text-xs font-medium text-muted dark:text-[#96a39d]">
                {lastUpdated ? `${copy.updated} ${formatDateTime(lastUpdated, lang)}` : '\u00A0'}
              </p>
              <h1 className="mt-0.5 font-display text-[26px] sm:text-[30px] font-bold tracking-tight text-ink dark:text-[#f2f6f3]">
                {activeTab === 'saved'
                  ? copy.savedStories
                  : activeTab === 'briefings'
                  ? copy.briefings
                  : copy.newsHub}
              </h1>
            </div>

            <div className="relative flex items-center gap-2">
              <LanguageSwitch />
              <ThemeToggle />

              <button
                type="button"
                onClick={() => {
                  setSearchOpen((v) => !v);
                  setAlertsOpen(false);
                }}
                aria-label="Search news"
                className={`flex h-10 w-10 items-center justify-center rounded-full shadow-card transition ${
                  searchOpen
                    ? 'bg-ink text-white dark:bg-[#f2f6f3] dark:text-[#111315]'
                    : 'bg-white/90 text-ink hover:bg-white dark:bg-[#171d1b] dark:text-[#eef3f0] dark:border dark:border-white/[0.08] dark:hover:bg-[#1f2825]'
                }`}
              >
                {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAlertsOpen((v) => !v);
                  setSearchOpen(false);
                }}
                aria-label="Breaking notifications"
                className={`relative flex h-10 w-10 items-center justify-center rounded-full shadow-card transition ${
                  alertsOpen
                    ? 'bg-ink text-white dark:bg-[#f2f6f3] dark:text-[#111315]'
                    : 'bg-white/90 text-ink hover:bg-white dark:bg-[#171d1b] dark:text-[#eef3f0] dark:border dark:border-white/[0.08] dark:hover:bg-[#1f2825]'
                }`}
              >
                <Bell className="h-4 w-4" />
                <span className="absolute end-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </button>

              <AnimatePresence>
                {alertsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute end-0 top-12 z-30 w-72 rounded-[22px] bg-white p-4 shadow-xl border border-black/[0.05] dark:bg-[#171d1b] dark:border-white/[0.08] text-start"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-black/[0.06] dark:border-white/[0.08]">
                      <span className="font-display text-xs font-bold text-ink dark:text-[#f2f6f3]">
                        {copy.recentAlerts}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAlertsOpen(false)}
                        className="text-xs text-muted hover:text-ink dark:text-[#96a39d] dark:hover:text-[#eef3f0]"
                      >
                        {copy.close}
                      </button>
                    </div>
                    <div className="mt-2.5 space-y-2.5">
                      {alerts.map((al) => (
                        <div key={al.id} className="text-xs leading-snug">
                          <p className="font-medium text-ink dark:text-[#eef3f0]">
                            {tField(al.title, lang)}
                          </p>
                          <span className="text-[11px] text-muted dark:text-[#96a39d]">
                            {formatRelative(al.publishedAt, lang)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </header>
        )}

        {/* Inline Search Input */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-card dark:bg-[#171d1b] dark:border dark:border-white/[0.08]">
                <Search className="h-4 w-4 text-muted dark:text-[#96a39d] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none dark:text-[#eef3f0] dark:placeholder:text-[#86948e]"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-muted hover:text-ink dark:text-[#96a39d] dark:hover:text-[#eef3f0] shrink-0"
                  >
                    {copy.clear}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Horizontal Category Filter Pills */}
        {(activeTab === 'home' || activeTab === 'all') && (
          <div className="no-scrollbar mb-6 flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-ink text-white shadow-sm dark:bg-[#f2f6f3] dark:text-[#111315]'
                      : 'bg-white/75 text-ink border border-black/[0.05] hover:bg-white dark:bg-[#171d1b]/85 dark:text-[#e8eeeb] dark:border-white/[0.08] dark:hover:bg-[#1f2825]'
                  }`}
                >
                  {tField(cat.label, lang)}
                </button>
              );
            })}
          </div>
        )}

        {loadStatus === 'loading' && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center justify-center gap-3 py-24 text-center"
          >
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-ink dark:border-white/15 dark:border-t-[#f2f6f3]" />
            <p className="text-sm text-muted dark:text-[#96a39d]">{copy.loading}</p>
          </div>
        )}

        {loadStatus === 'error' && (
          <div className="rounded-[24px] bg-white p-10 text-center shadow-card dark:bg-[#171d1b] dark:shadow-card-dark">
            <p className="text-sm text-muted dark:text-[#96a39d]">{copy.loadError}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-4 rounded-full bg-ink px-5 py-2 text-xs font-medium text-white dark:bg-[#f2f6f3] dark:text-[#111315]"
            >
              {copy.retry}
            </button>
          </div>
        )}

        {/* VIEW 1: HOME */}
        {loadStatus === 'ready' && activeTab === 'home' && (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <PopularDeck
                articles={popularArticles}
                lang={lang}
                copy={copy}
                likedIds={likedIds}
                savedIds={savedIds}
                onToggleLike={toggleLike}
                onToggleSave={toggleSave}
                onShare={handleShare}
                onOpenArticle={setOpenArticleId}
              />
            </div>

            <div className="lg:col-span-7">
              <div className="mb-3">
                <h2 className="font-display text-[18px] font-bold tracking-tight text-ink dark:text-[#f2f6f3]">
                  {copy.latestStories}
                </h2>
              </div>

              {filteredArticles.length === 0 ? (
                <div className="rounded-[24px] bg-white p-8 text-center shadow-card dark:bg-[#171d1b] dark:shadow-card-dark">
                  <p className="text-sm text-muted dark:text-[#96a39d]">
                    {searchQuery.trim()
                      ? `${copy.noResultsPrefix} “${searchQuery}”.`
                      : copy.noStories}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {filteredArticles.map((article) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      lang={lang}
                      variant="compact"
                      isLiked={likedIds.includes(article.id)}
                      isSaved={savedIds.includes(article.id)}
                      onToggleLike={toggleLike}
                      onToggleSave={toggleSave}
                      onShare={handleShare}
                      onOpen={setOpenArticleId}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: ALL NEWS FEED */}
        {loadStatus === 'ready' && activeTab === 'all' && (
          <div className="mx-auto max-w-[780px] grid grid-cols-1 gap-5 sm:grid-cols-2">
            {filteredArticles.map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                lang={lang}
                variant="full"
                isLiked={likedIds.includes(article.id)}
                isSaved={savedIds.includes(article.id)}
                onToggleLike={toggleLike}
                onToggleSave={toggleSave}
                onShare={handleShare}
                onOpen={setOpenArticleId}
              />
            ))}
          </div>
        )}

        {/* VIEW 3: BRIEFINGS */}
        {loadStatus === 'ready' && activeTab === 'briefings' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {articles.map((article) => {
              const catObj = CATEGORIES.find((c) => c.id === article.category);
              return (
                <article
                  key={article.id}
                  className="flex flex-col justify-between rounded-[24px] bg-white p-5 shadow-card dark:bg-[#171d1b] dark:shadow-card-dark text-start"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-muted dark:text-[#96a39d]">
                      <span className="rounded-full bg-[#eef5f0] px-2.5 py-0.5 font-medium text-ink dark:bg-[#1f2825] dark:text-[#eef3f0]">
                        {tField(catObj?.label, lang)}
                      </span>
                      <span>{formatRelative(article.publishedAt, lang)}</span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink dark:text-[#f2f6f3]">
                      {tField(article.title, lang)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-[#b4c0ba]">
                      {tField(article.summary, lang)}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
                    <span className="text-xs text-muted dark:text-[#96a39d]">
                      {copy.by} {tField(article.author, lang) || tField(article.source?.name, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenArticleId(article.id)}
                      className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-[#f2f6f3] dark:text-[#111315] dark:hover:bg-white transition"
                    >
                      {copy.readStory}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* VIEW 4: SAVED */}
        {loadStatus === 'ready' && activeTab === 'saved' && (
          <div>
            {savedArticles.length === 0 ? (
              <div className="rounded-[24px] bg-white p-10 text-center shadow-card dark:bg-[#171d1b] dark:shadow-card-dark">
                <h2 className="font-display text-lg font-bold text-ink dark:text-[#f2f6f3]">
                  {copy.noSavedTitle}
                </h2>
                <p className="mt-1 text-sm text-muted dark:text-[#96a39d]">{copy.noSavedDesc}</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="mt-4 rounded-full bg-ink px-5 py-2 text-xs font-medium text-white dark:bg-[#f2f6f3] dark:text-[#111315]"
                >
                  {copy.browseHub}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedArticles.map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    lang={lang}
                    variant="full"
                    isLiked={likedIds.includes(article.id)}
                    isSaved={savedIds.includes(article.id)}
                    onToggleLike={toggleLike}
                    onToggleSave={toggleSave}
                    onShare={handleShare}
                    onOpen={setOpenArticleId}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <BottomDock
        activeTab={activeTab}
        savedCount={savedIds.length}
        copy={copy}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <AnimatePresence>
        {openArticle && (
          <ArticleSheet
            article={openArticle}
            lang={lang}
            copy={copy}
            isLiked={likedIds.includes(openArticle.id)}
            isSaved={savedIds.includes(openArticle.id)}
            onClose={() => setOpenArticleId(null)}
            onToggleLike={toggleLike}
            onToggleSave={toggleSave}
            onShare={handleShare}
            onAddComment={handleAddComment}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-[#f2f6f3] dark:text-[#111315]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
