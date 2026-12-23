export function webUrl(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

// A picture that is really a video poster: X serves these for video posts.
export const VIDEO_POSTER = /amplify_video|video_thumb|\.mp4|youtu\.?be/i;

const X_HOSTS = new Set(['x.com', 'twitter.com', 'mobile.twitter.com', 'mobile.x.com']);

export function isXHost(host) {
  return X_HOSTS.has(host.replace(/^www\./, ''));
}

export function xPostId(value) {
  const url = webUrl(value);
  if (!url || !isXHost(url.hostname)) return '';
  return /^\/(?:[\w]+|i\/web)\/status(?:es)?\/(\d+)(?:\/|$)/i.exec(url.pathname)?.[1] || '';
}

// X serves a smaller copy of its pictures on request: enough for a thumbnail.
export function smallImage(value) {
  const url = webUrl(value);
  if (url?.hostname !== 'pbs.twimg.com') return value;
  url.searchParams.set('name', 'small');
  return url.href;
}

export function previewKey(value) {
  const url = webUrl(typeof value === 'string' ? value.trim() : value);
  if (!url) return '';
  url.hash = '';
  return url.href;
}

function webLinks(text) {
  if (typeof text !== 'string') return [];
  const links = [];
  for (const match of text.matchAll(/(?:https?:\/\/|\bwww\.)[^\s<>"'“”‘’،؛؟。！，\p{Cf}]+/giu)) {
    let label = match[0].replace(/[.,!?;:،؛؟。！？，]+$/u, '');
    for (const [open, close] of [['(', ')'], ['[', ']'], ['{', '}']]) {
      while (label.endsWith(close) && label.split(close).length > label.split(open).length) {
        label = label.slice(0, -1);
      }
    }
    const url = previewKey(/^www\./i.test(label) ? `https://${label}` : label);
    if (url) links.push({ start: match.index, end: match.index + label.length, url });
  }
  return links;
}

export function withoutLinks(text) {
  if (typeof text !== 'string') return '';
  const links = webLinks(text);
  if (!links.length) return text.trim();
  let result = '';
  let end = 0;
  for (const link of links) {
    result += text.slice(end, link.start);
    end = link.end;
  }
  result += text.slice(end);
  result = result.replace(/\(\s*\)|\[\s*\]|\{\s*\}|[ \t]+(?=[.,;!?،؛؟])/gu, '').trim();
  return /[\p{L}\p{N}\p{S}]/u.test(result) ? result : '';
}

export function storyLinks(article) {
  const fields = [article.title, article.summary];
  const paragraphs = Array.isArray(article.paragraphs) ? article.paragraphs : Object.values(article.paragraphs || {}).flat();
  const text = fields.flatMap((field) => typeof field === 'string' ? [field] : Object.values(field || {}));
  for (const paragraph of paragraphs) {
    if (typeof paragraph === 'string') text.push(paragraph);
    else text.push(paragraph?.lead, paragraph?.body);
  }
  const rawThread = article.thread;
  const thread = Array.isArray(rawThread) ? rawThread : Array.isArray(rawThread?.parts) ? rawThread.parts : [];
  const extra = [];
  for (const part of thread) {
    if (!part || typeof part !== 'object') continue;
    const partText = part.text;
    if (typeof partText === 'string') text.push(partText);
    else if (partText) text.push(...Object.values(partText));
    const quoteText = part.quote?.text;
    if (typeof quoteText === 'string') text.push(quoteText);
    else if (quoteText) text.push(...Object.values(quoteText));
    for (const url of [part.url, part.quote?.url]) {
      const link = typeof url === 'string' ? webUrl(url.trim()) : null;
      if (link) extra.push(link.href);
    }
  }
  const links = new Set(text.flatMap((value) => webLinks(value).map(({ url }) => url)));
  for (const url of extra) links.add(url);
  return links;
}
