import { tField } from '../data/newsData.js';

const BASE = import.meta.env.BASE_URL;
const TIME_ZONE = 'Asia/Riyadh';
const MAX_AGE_MS = 72 * 60 * 60 * 1000;
const TRENDING_CATEGORY_ORDER = ['saudi', 'economy', 'politics', 'gold', 'tech', 'ai', 'forwife', 'sports'];
const TRENDING_PER_CATEGORY = 2;

// Resolve a path from news.json against the Vite base. Absolute URLs pass through.
export function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  return `${BASE}${path.replace(/^\//, '')}`;
}

// Fills defaults so stories written by an automated feed only need the required fields.
export function normalizeStory(raw) {
  return {
    ...raw,
    isPopular: Boolean(raw.isPopular),
    trending: Boolean(raw.trending),
    paragraphs: raw.paragraphs ?? null,
  };
}

// True when publishedAt is more than 72 hours before now. Missing or invalid dates stay visible.
export function isExpired(iso, now = Date.now()) {
  const t = new Date(iso).getTime();
  if (!iso || Number.isNaN(t)) return false;
  return now - t > MAX_AGE_MS;
}

function publishedTime(story) {
  const t = new Date(story.publishedAt).getTime();
  return Number.isNaN(t) ? 0 : t;
}

function flagScore(story) {
  return (story.isPopular ? 1 : 0) + (story.trending ? 1 : 0);
}

export function previewTitle(article, lang) {
  const full = tField(article.title, lang) || tField(article.summary, lang);
  return full.replace(/(?:https?:\/\/t\.co\/\S+\s*)+$/gu, '')
    .replace(/^[\s🚨🗣️]+/u, '').trim() || full;
}

// Verbatim card text. The summary is the post body; show it once when it
// already includes the title, and keep a distinct title only when it adds words.
export function cardPostText(article, lang) {
  const title = tField(article?.title, lang).trim();
  const summary = tField(article?.summary, lang).trim();
  if (!summary) return title;
  if (!title || summary === title || summary.includes(title)) return summary;
  if (title.includes(summary)) return title;
  return `${title}\n\n${summary}`;
}

// At least two stories from each category in the feed (or every story if a category has fewer).
// Flagged stories come first, then the newest. Categories are round-robin so they are not clumped.
export function selectTrending(stories) {
  const groups = new Map();
  for (const story of stories) {
    const cat = story.category || '';
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(story);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => flagScore(b) - flagScore(a) || publishedTime(b) - publishedTime(a));
  }
  const order = [
    ...TRENDING_CATEGORY_ORDER.filter((id) => groups.has(id)),
    ...[...groups.keys()].filter((id) => !TRENDING_CATEGORY_ORDER.includes(id)),
  ];
  const columns = order.map((id) => groups.get(id).slice(0, Math.min(TRENDING_PER_CATEGORY, groups.get(id).length)));
  const rows = columns.reduce((max, col) => Math.max(max, col.length), 0);
  const selected = [];
  for (let row = 0; row < rows; row += 1) {
    for (const col of columns) {
      if (col[row]) selected.push(col[row]);
    }
  }
  return selected;
}

export async function loadNews(signal) {
  const res = await fetch(`${BASE}news.json`, { cache: 'no-store', signal });
  if (!res.ok) throw new Error(`news.json responded ${res.status}`);
  const data = await res.json();
  const now = Date.now();
  return {
    lastUpdated: data.lastUpdated ?? null,
    alerts: (Array.isArray(data.alerts) ? data.alerts : []).filter((alert) => !isExpired(alert.publishedAt, now)),
    stories: (Array.isArray(data.stories) ? data.stories : [])
      .map(normalizeStory)
      .filter((story) => !isExpired(story.publishedAt, now)),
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
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  const words = name.split(/\s+/).filter(Boolean);
  const monogram = (words.length > 1 ? words.map((word) => word[0]).join('') : name.slice(0, 2))
    .slice(0, 3)
    .toUpperCase();
  return { monogram: monogram || '?', bg: `hsl(${hash} 45% 38%)` };
}
