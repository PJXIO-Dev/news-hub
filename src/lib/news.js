import { tField } from '../data/newsData.js';

const BASE = import.meta.env.BASE_URL;
const TIME_ZONE = 'Asia/Riyadh';
const MAX_AGE_MS = 72 * 60 * 60 * 1000;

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

const VIDEO_IMAGE = /amplify_video|video_thumb|\.mp4|youtu\.?be/i;

// Direct video file for a story, when the feed supplies one. Accepts a plain
// URL string, { url } or { src }.
export function videoSource(article) {
  const raw = article?.video ?? article?.videoUrl;
  const url = typeof raw === 'string' ? raw : raw?.url || raw?.src || '';
  return url ? resolveAsset(String(url).trim()) : '';
}

// True when the story is a video: it has a direct file, or its picture is a video poster.
export function isVideoStory(article) {
  return Boolean(videoSource(article)) || VIDEO_IMAGE.test(article?.image || '');
}

// X post id from a status URL, for the official embed player. Empty when the URL is not a status link.
export function xPostId(url) {
  const match = /(?:x|twitter)\.com\/[^/]+\/status(?:es)?\/(\d+)/i.exec(url || '');
  return match ? match[1] : '';
}

// True when publishedAt is more than 72 hours before now. Missing or invalid dates stay visible.
export function isExpired(iso, now = Date.now()) {
  const t = new Date(iso).getTime();
  if (!iso || Number.isNaN(t)) return false;
  return now - t > MAX_AGE_MS;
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

// The story's own source link, never this site's address.
export function sourceLink(article) {
  return article?.source?.url || '';
}

// Copy text to the clipboard. Falls back to a hidden field when the async
// clipboard is blocked (older or embedded browsers). Resolves to true on success.
export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }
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
  } catch {
    return false;
  }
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
