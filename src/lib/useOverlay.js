import { useCallback, useEffect, useRef, useState } from 'react';
import { storyHash, storyIdFromHash } from './route.js';

const pageUrl = () => window.location.pathname + window.location.search;

function read() {
  const storyId = storyIdFromHash(window.location.hash);
  return { storyId, panel: storyId ? '' : window.history.state?.panel || '' };
}

// The open story or panel lives in the browser history, so Back closes it and a
// story has its own address.
export function useOverlay() {
  const [overlay, setOverlay] = useState(read);
  // Set while history.back() is under way: a second tap on Close must not go back twice.
  const closing = useRef(null);

  useEffect(() => {
    const sync = () => {
      const after = closing.current;
      closing.current = null;
      setOverlay(read());
      after?.();
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const open = useCallback(({ storyId = '', panel = '' }) => {
    if (closing.current) return;
    // The feed stays in place behind a sheet; the browser must not move it on Back.
    window.history.scrollRestoration = 'manual';
    window.history.pushState({ overlay: true, panel }, '', storyId ? storyHash(storyId) : pageUrl());
    setOverlay({ storyId, panel });
  }, []);

  // `after` runs once the overlay is gone.
  const close = useCallback((after = () => {}) => {
    if (closing.current) return;
    if (window.history.state?.overlay) {
      closing.current = after;
      window.history.back();
      return;
    }
    // Opened straight from a link: there is no feed entry to go back to.
    window.history.replaceState(null, '', pageUrl());
    setOverlay({ storyId: '', panel: '' });
    after();
  }, []);

  return { ...overlay, open, close };
}
