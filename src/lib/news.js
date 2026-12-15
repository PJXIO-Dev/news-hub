import { tField } from '../data/newsData.js';
import { previewKey, storyLinks, webUrl, withoutLinks } from './links.js';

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

// True when publishedAt is more than 72 hours before now. Missing or invalid dates stay visible.
export function isExpired(iso, now = Date.now()) {
  const t = new Date(iso).getTime();
  if (!iso || Number.isNaN(t)) return false;
  return now - t > MAX_AGE_MS;
}

// The summary is the post body. Keep a distinct title when it adds words.
export function cardPostText(article, lang) {
  const title = withoutLinks(tField(article?.title, lang));
  const summary = withoutLinks(tField(article?.summary, lang));
  if (!summary) return title;
  if (!title || summary === title || summary.includes(title)) return summary;
  if (title.includes(summary)) return title;
  return `${title}\n\n${summary}`;
}

// The story's own source link, never this site's address.
export function sourceLink(article) {
  const link = article?.source?.url;
  return typeof link === 'string' && webUrl(link.trim()) ? link.trim() : '';
}

export function storyImages(article, previews) {
  const images = new Map();
  const links = storyLinks(article);
  links.add(previewKey(sourceLink(article)));
  const media = Array.from(links, (url) => previews[url]);
  if (typeof article.image === 'string' && article.image.trim()) media.unshift({ url: article.image.trim() });
  for (const entry of media) {
    if (!entry?.url) continue;
    const image = webUrl(entry.url);
    // X serves the same photo or video poster as both /id.jpg and /id?format=webp.
    const key = image?.hostname === 'pbs.twimg.com'
      ? image.hostname + image.pathname.replace(/\.(?:jpe?g|png|webp|gif|avif)$/i, '')
      : entry.url;
    const previous = images.get(key);
    if (!previous || (!previous.alt && entry.alt)) images.set(key, previous ? { ...previous, alt: entry.alt } : entry);
  }
  return Array.from(images.values());
}

export async function loadPreviewImages(signal) {
  const response = await fetch(`${BASE}link-previews.json`, { signal });
  return response.ok ? response.json() : {};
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
  const field = document.createElement('textarea');
  const focused = document.activeElement;
  try {
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    (focused?.closest('dialog[open]') || document.body).appendChild(field);
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    focused?.focus({ preventScroll: true });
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
