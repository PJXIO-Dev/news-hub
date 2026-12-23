// A story's address on this site: /news-hub/#story=<id>.
const PREFIX = '#story=';

export function storyHash(id) {
  return PREFIX + encodeURIComponent(id);
}

export function storyIdFromHash(hash) {
  if (!hash?.startsWith(PREFIX)) return '';
  try {
    return decodeURIComponent(hash.slice(PREFIX.length));
  } catch {
    return '';
  }
}
