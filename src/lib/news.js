import { FALLBACK_IMAGES, SOURCE_STYLES, tField } from '../data/newsData.js';

const BASE = import.meta.env.BASE_URL;
const TIME_ZONE = 'Asia/Riyadh';

// Resolve a path from news.json against the Vite base. Absolute URLs pass through.
export function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  return `${BASE}${path.replace(/^\//, '')}`;
}

export function fallbackImage(categoryId) {
  return resolveAsset(FALLBACK_IMAGES[categoryId] || FALLBACK_IMAGES.all);
}

// Fills defaults so stories written by an automated feed only need the required fields.
export function normalizeStory(raw) {
  return {
    ...raw,
    likes: raw.likes ?? 0,
    commentsCount: raw.commentsCount ?? 0,
    views: raw.views ?? 0,
    isPopular: Boolean(raw.isPopular),
    trending: Boolean(raw.trending),
    paragraphs: raw.paragraphs ?? null,
    comments: Array.isArray(raw.comments) ? raw.comments : [],
  };
}

export async function loadNews(signal) {
  const res = await fetch(`${BASE}news.json`, { cache: 'no-store', signal });
  if (!res.ok) throw new Error(`news.json responded ${res.status}`);
  const data = await res.json();
  return {
    lastUpdated: data.lastUpdated ?? null,
    alerts: Array.isArray(data.alerts) ? data.alerts : [],
    stories: (Array.isArray(data.stories) ? data.stories : []).map(normalizeStory),
  };
}

export function formatRelative(iso, lang) {
  const t = new Date(iso).getTime();
  if (!iso || Number.isNaN(t)) return '';
  const diffSec = Math.round((t - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  if (abs < 60) return rtf.format(0, 'second');
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour');
  if (abs < 86400 * 30) return rtf.format(Math.round(diffSec / 86400), 'day');
  return formatDateTime(iso, lang, false);
}

export function formatDateTime(iso, lang, withTime = true) {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return '';
  const locale = lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB';
  const opts = { day: '2-digit', month: 'short', year: 'numeric', timeZone: TIME_ZONE };
  if (withTime) Object.assign(opts, { hour: '2-digit', minute: '2-digit', hour12: true });
  const out = new Intl.DateTimeFormat(locale, opts).format(d);
  return lang === 'ar' ? out : out.replace(/\b(am|pm)\b/, (m) => m.toUpperCase());
}

export function getSourceStyle(source) {
  const name = tField(source?.name, 'en').trim();
  const known = SOURCE_STYLES[name.toLowerCase()];
  if (known) return known;
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  const words = name.split(/\s+/).filter(Boolean);
  const monogram = (words.length > 1 ? words.map((w) => w[0]).join('') : name.slice(0, 2))
    .slice(0, 3)
    .toUpperCase();
  return { monogram: monogram || '?', bg: `hsl(${hash} 45% 38%)` };
}
