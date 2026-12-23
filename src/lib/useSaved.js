import { useCallback, useEffect, useRef, useState } from 'react';
import { parseSaved, toggleSaved } from './saved.js';

const KEY = 'news-hub-saved';

function read() {
  try { return parseSaved(localStorage.getItem(KEY)); } catch { return []; }
}

export function useSaved() {
  const [saved, setSaved] = useState(read);
  const latest = useRef(saved);
  latest.current = saved;

  // Another open tab changed the list.
  useEffect(() => {
    const sync = (event) => { if (event.key === KEY || event.key === null) setSaved(read()); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  // False when the device refuses to store the change; the list then stays as it was.
  const toggle = useCallback((story) => {
    const next = toggleSaved(latest.current, story, Date.now());
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      return false;
    }
    latest.current = next;
    setSaved(next);
    return true;
  }, []);

  return { saved, toggle };
}
