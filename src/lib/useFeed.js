import { useCallback, useEffect, useRef, useState } from 'react';
import { compareFeeds } from './feed.js';
import { loadNews, loadPreviewImages } from './news.js';

const TICK_MS = 60 * 1000;
const CHECK_EVERY_MS = 5 * TICK_MS;

// Loads the feed and keeps it current while the page is open. New stories wait in
// `pending` when `canApply` says the reader is in the middle of something.
export function useFeed(canApply) {
  const [data, setData] = useState({ stories: [], alerts: [], lastUpdated: null });
  const [previews, setPreviews] = useState({});
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const latest = useRef(null);
  latest.current = { data, status, canApply };

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  const apply = useCallback(({ news, images }) => {
    setData(news);
    if (images) setPreviews(images);
    setPending(null);
    setNow(Date.now());
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    loadNews(controller.signal).then((news) => {
      if (controller.signal.aborted) return;
      setData(news);
      setStatus('ready');
    }).catch((error) => { if (error.name !== 'AbortError') setStatus('error'); });
    loadPreviewImages(controller.signal).then((images) => {
      if (!controller.signal.aborted && images) setPreviews(images);
    }).catch(() => { /* Feed images are available independently of the preview index. */ });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    const controller = new AbortController();
    let checkedAt = Date.now();
    let busy = false;

    async function check() {
      busy = true;
      checkedAt = Date.now();
      try {
        const news = await loadNews(controller.signal);
        const { changed, added } = compareFeeds(latest.current.data, news);
        if (!changed) return;
        const images = await loadPreviewImages(controller.signal).catch(() => null);
        if (controller.signal.aborted) return;
        if (!added || latest.current.canApply()) apply({ news, images });
        else setPending({ news, images, added });
      } catch { /* Keep the stories on screen; the next check tries again. */ } finally {
        busy = false;
      }
    }

    function tick() {
      if (document.visibilityState === 'hidden') return;
      setNow(Date.now());
      if (busy || Date.now() - checkedAt < CHECK_EVERY_MS) return;
      if (latest.current.status === 'ready') check();
      else if (latest.current.status === 'error') {
        checkedAt = Date.now();
        retry();
      }
    }

    const timer = setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [apply, retry]);

  const showPending = useCallback(() => { if (pending) apply(pending); }, [pending, apply]);
  return { ...data, previews, status, retry, now, pendingCount: pending?.added || 0, showPending };
}
