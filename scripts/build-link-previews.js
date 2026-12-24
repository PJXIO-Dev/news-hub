import { lookup } from 'node:dns';
import { readFile, writeFile } from 'node:fs/promises';
import { get as getHttp } from 'node:http';
import { get as getHttps } from 'node:https';
import { isIP } from 'node:net';
import { DomUtils, parseDocument } from 'htmlparser2';
import ipaddr from 'ipaddr.js';
import { fetchTweet } from 'react-tweet/api';
import { VIDEO_POSTER, previewKey, smallImage, storyLinks, webUrl, xPostId } from '../src/lib/links.js';
import { imageSize } from './image-size.js';

const MAX_HTML_BYTES = 256 * 1024;
const CONCURRENT_REQUESTS = 8;
const REQUEST_TIMEOUT_MS = 7000;
const MAX_REDIRECTS = 5;
const REDIRECT_STATUS = new Set([301, 302, 303, 307, 308]);
const GLOBAL_IPV6 = ipaddr.parseCIDR('2000::/3');

function isPublic(address) {
  const ip = ipaddr.process(address);
  return ip.range() === 'unicast' && (ip.kind() === 'ipv4' || ip.match(GLOBAL_IPV6));
}

// Use the addresses checked here for the connection so each redirect receives the same checks.
function publicLookup(hostname, options, done) {
  lookup(hostname, { all: true }, (error, addresses) => {
    if (error) return done(error);
    const publicAddresses = addresses.filter(({ address }) => isPublic(address));
    if (!publicAddresses.length) return done(new Error('No public address for preview URL'));
    if (options.all) return done(null, publicAddresses);
    const [{ address, family }] = publicAddresses;
    return done(null, address, family);
  });
}

function getPage(url, signal) {
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (url.port || (isIP(host) && !isPublic(host))) return Promise.reject(new Error('Preview URL is not public'));
  const get = url.protocol === 'https:' ? getHttps : getHttp;
  return new Promise((resolve, reject) => {
    get(url, { agent: false, lookup: publicLookup, signal }, resolve).on('error', reject);
  });
}

function sourceImage(url, alt) {
  const image = webUrl(url);
  if (image?.protocol === 'https:') return { url: image.href, alt: typeof alt === 'string' ? alt.slice(0, 500) : undefined };
  return null;
}

// The best MP4 X offers for a video post, or '' when the post has none.
function videoFile(media) {
  const variants = media?.video_info?.variants;
  if (!Array.isArray(variants)) return '';
  const best = variants
    .filter((variant) => variant?.content_type === 'video/mp4' && typeof variant.url === 'string')
    .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
  const url = best ? webUrl(best.url.trim()) : null;
  return url?.protocol === 'https:' ? url.href : '';
}

function pageImage(html, url) {
  const doc = parseDocument(html);
  const [head = doc] = DomUtils.getElementsByTagName('head', doc.children, true, 1);
  const tags = new Map();
  for (const { attribs } of DomUtils.getElementsByTagName('meta', head.children)) {
    const name = (attribs.property || attribs.name)?.toLowerCase();
    const content = attribs.content?.trim();
    if (name && content && !tags.has(name)) tags.set(name, content);
  }
  for (const [name, alt] of [['og:image:secure_url', 'og:image:alt'], ['og:image', 'og:image:alt'], ['twitter:image', 'twitter:image:alt']]) {
    const value = tags.get(name);
    if (!value) continue;
    try {
      const image = sourceImage(new URL(value, url).href, tags.get(alt));
      if (image) return image;
    } catch { /* Try the next image field. */ }
  }
  return null;
}

async function preview(href) {
  let url = new URL(href);
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    const response = await getPage(url, signal);
    try {
      if (REDIRECT_STATUS.has(response.statusCode) && response.headers.location) {
        url = webUrl(new URL(response.headers.location, url).href);
        if (!url) return null;
        continue;
      }
      if (response.statusCode !== 200) break;
      const type = response.headers['content-type'] || '';
      if (/^image\//i.test(type)) return sourceImage(url.href);
      if (!/^(text\/html|application\/xhtml\+xml)\b/i.test(type)) break;

      const chunks = [];
      let bytes = 0;
      for await (const chunk of response) {
        chunks.push(chunk.subarray(0, MAX_HTML_BYTES - bytes));
        bytes += chunk.length;
        if (bytes >= MAX_HTML_BYTES) break;
      }
      return pageImage(Buffer.concat(chunks).toString('utf8'), url);
    } finally {
      response.destroy();
    }
  }
  return null;
}

async function collect(items, task) {
  const iterator = items.values();
  await Promise.all(Array.from({ length: CONCURRENT_REQUESTS }, async () => {
    for (const item of iterator) {
      try { await task(item); } catch { /* Some sources don't make an image available. */ }
    }
  }));
}

const [feedPath = 'public/news.json', outputPath = 'public/link-previews.json'] = process.argv.slice(2);
const { stories = [] } = JSON.parse(await readFile(feedPath, 'utf8'));
const urls = new Set();
const posts = new Map();
const results = new Map();

for (const story of stories) {
  const source = previewKey(story.source?.url);
  const links = storyLinks(story);
  if (source) links.add(source);
  for (const href of links) {
    const id = xPostId(href);
    if (!id) {
      urls.add(href);
      continue;
    }
    if (!posts.has(id)) posts.set(id, { id, urls: new Set(), related: new Set(), needsPhoto: false, needsVideo: false });
    const post = posts.get(id);
    post.urls.add(href);
    if (href !== source || !story.image) post.needsPhoto = true;
    // A video post whose feed entry carries no file: recover the file from the post itself.
    if (href === source && !story.video && !story.videoUrl && VIDEO_POSTER.test(story.image || '')) post.needsVideo = true;
    if (href === source) {
      for (const related of links) if (!xPostId(related)) post.related.add(related);
    }
  }
}

await collect(urls, async (href) => {
  const image = await preview(href);
  if (image) results.set(href, image);
});

let postsTried = 0;
let postsRefused = 0;
await collect(posts, async ({ id, urls: postUrls, related, needsPhoto, needsVideo }) => {
  if (!needsPhoto && !needsVideo && Array.from(related).every((href) => results.has(href))) return;
  postsTried += 1;
  const { data } = await fetchTweet(id, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }).catch((error) => {
    postsRefused += 1;
    throw error;
  });
  if (!data) return;

  const media = data.mediaDetails?.[0];
  const photo = data.photos?.[0];
  const attachment = sourceImage(media?.media_url_https || photo?.url, media?.ext_alt_text || photo?.altText);
  const values = data.card?.binding_values;
  const thumbnail = values?.photo_image_full_size_large?.image_value || values?.summary_photo_image?.image_value || values?.thumbnail_image?.image_value;
  const cardImage = sourceImage(thumbnail?.url, thumbnail?.alt);
  const cardLink = previewKey(values?.card_url?.string_value || data.card?.url);
  if (cardImage && cardLink && !results.has(cardLink)) results.set(cardLink, cardImage);
  const mediaLink = previewKey(media?.url);
  if (attachment && mediaLink && !results.has(mediaLink)) results.set(mediaLink, attachment);
  const image = attachment || (cardLink && results.get(cardLink)) || cardImage;
  const video = videoFile(media);
  for (const href of postUrls) {
    const previous = results.get(href);
    if (!previous && !image && !video) continue;
    const entry = { ...(previous || {}), ...(image || {}) };
    if (video) entry.video = video;
    results.set(href, entry);
  }
});

// The shape of each feed picture, so its card can hold the space before it loads.
const pictures = new Set(stories.map((story) => story.image).filter((image) => webUrl(image)?.hostname === 'pbs.twimg.com'));
let sized = 0;
await collect(pictures, async (href) => {
  const response = await fetch(smallImage(href), { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  const size = response.ok && imageSize(new Uint8Array(await response.arrayBuffer()));
  if (!size) return;
  results.set(href, { ...(results.get(href) || {}), ...size });
  sized += 1;
});
console.log(`Measured ${sized} of ${pictures.size} feed pictures.`);

if (postsRefused) console.log(`::warning::X refused ${postsRefused} of ${postsTried} post lookups, so their pictures and videos may be missing.`);
await writeFile(outputPath, JSON.stringify(Object.fromEntries(results)));
console.log(`Built source image previews for ${results.size} URLs.`);
