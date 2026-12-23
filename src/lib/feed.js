import { VIDEO_POSTER, webUrl } from './links.js';

const MAX_AGE_MS = 72 * 60 * 60 * 1000;

// Briefings run from 9 AM to 8 PM Riyadh time, so the longest normal gap is 13 hours.
const STALE_AFTER_MS = 15 * 60 * 60 * 1000;

function hasText(value) {
  const texts = typeof value === 'string' ? [value] : Object.values(value || {});
  return texts.some((text) => typeof text === 'string' && text.trim());
}

const isDate = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value));

// Why the reader cannot use an entry, or '' when it can.
export function entryProblem(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return 'is not an object';
  if (typeof entry.id !== 'string' || !entry.id.trim()) return 'has no id';
  return '';
}

// Drop entries that would break the page, and repeats of an id already seen.
export function usableEntries(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).filter((entry) => {
    if (entryProblem(entry) || seen.has(entry.id)) return false;
    seen.add(entry.id);
    return true;
  });
}

// True 72 hours after publishing. A thread counts from its newest post, and entries
// without a valid date stay visible.
export function isExpired(entry, now) {
  const parts = Array.isArray(entry?.thread) ? entry.thread : entry?.thread?.parts;
  const times = [entry?.publishedAt, ...(Array.isArray(parts) ? parts.map((part) => part?.publishedAt) : [])]
    .map((value) => Date.parse(value)).filter(Number.isFinite);
  return times.length > 0 && now - Math.max(...times) > MAX_AGE_MS;
}

// The feed without expired entries. A feed that has only old stories is returned as
// it is: old news with a warning is better than a blank page.
export function pruneFeed(feed, now) {
  const current = (list) => list.filter((entry) => !isExpired(entry, now));
  const stories = current(feed.stories);
  if (!stories.length) return feed;
  return { ...feed, stories, ...(Array.isArray(feed.alerts) && { alerts: current(feed.alerts) }) };
}

// Whether text reads as English or Arabic, judged by its letters. Links, names and
// tags stay the same in a translation, so they do not count, and neither does text
// too short to judge.
function readsAs(lang, text) {
  const letters = text.replace(/https?:\/\/\S+|[@#][\p{L}\p{N}_]+/gu, '').match(/\p{L}/gu) || [];
  if (letters.length < 12) return true;
  const own = letters.filter((letter) => (lang === 'ar' ? /\p{Script=Arabic}/u : /\p{Script=Latin}/u).test(letter)).length;
  // Arabic news keeps many names in Latin letters.
  return own / letters.length >= (lang === 'ar' ? 0.3 : 0.5);
}

function isTranslated(entry) {
  return [entry.title, entry.summary].filter(hasText).every((field) => ['en', 'ar'].every((lang) =>
    typeof field === 'object' && hasText(field[lang]) && readsAs(lang, field[lang])));
}

// Rules from AGENTS.md that the site can live without, as one line per rule.
function qualityWarnings(entries, kind, lastUpdated) {
  const rules = [
    ['without both an English and an Arabic text', (entry) => !isTranslated(entry)],
    ['without the original language in "lang"', (entry) => typeof entry.lang !== 'string' || !hasText(entry.title?.[entry.lang])],
    ['older than 72 hours', (entry) => isExpired(entry, Date.parse(lastUpdated))],
    ['that are videos without a video file', (entry) => VIDEO_POSTER.test(entry.image || '') && !entry.video && !entry.videoUrl],
  ];
  return rules.flatMap(([problem, applies]) => {
    const ids = entries.filter(applies).map(({ id }) => id);
    return ids.length ? [`${ids.length} of ${entries.length} ${kind} ${problem}: ${ids.slice(0, 3).join(', ')}${ids.length > 3 ? ', …' : ''}`] : [];
  });
}

// Problems in a feed file. Errors must stop a deploy; warnings affect single entries.
export function checkFeed(feed, categories) {
  const errors = [];
  const warnings = [];
  if (!feed || typeof feed !== 'object' || Array.isArray(feed)) return { errors: ['The feed is not an object.'], warnings };
  if (!isDate(feed.lastUpdated)) errors.push('lastUpdated is missing or not a date.');
  if (!Array.isArray(feed.stories)) errors.push('stories is not a list.');
  if (feed.alerts !== undefined && !Array.isArray(feed.alerts)) errors.push('alerts is not a list.');

  const check = (list, kind, inspect) => {
    const seen = new Set();
    list.forEach((entry, index) => {
      const problem = entryProblem(entry);
      if (problem) return warnings.push(`${kind} ${index + 1} ${problem}; the site skips it.`);
      if (seen.has(entry.id)) return warnings.push(`${kind} ${entry.id} appears more than once; the site keeps the first.`);
      seen.add(entry.id);
      if (!isDate(entry.publishedAt)) warnings.push(`${kind} ${entry.id} has no valid publishedAt.`);
      return inspect(entry);
    });
    return seen.size;
  };

  if (Array.isArray(feed.stories)) {
    const usable = check(feed.stories, 'Story', (story) => {
      if (!hasText(story.title) && !hasText(story.summary)) warnings.push(`Story ${story.id} has no title or summary.`);
      if (!webUrl(story.source?.url)) warnings.push(`Story ${story.id} has no valid source link.`);
      if (!categories.includes(story.category)) warnings.push(`Story ${story.id} has an unknown category: ${story.category}.`);
    });
    // One bad story should not hold back the news, but a mostly broken file should.
    if (!usable || usable < feed.stories.length / 2) errors.push(`Only ${usable} of ${feed.stories.length} stories are usable.`);
  }
  if (Array.isArray(feed.alerts)) {
    check(feed.alerts, 'Alert', (alert) => {
      if (!hasText(alert.title)) warnings.push(`Alert ${alert.id} has no title.`);
    });
  }
  warnings.push(
    ...qualityWarnings(usableEntries(feed.stories), 'stories', feed.lastUpdated),
    ...qualityWarnings(usableEntries(feed.alerts), 'alerts', feed.lastUpdated),
  );
  return { errors, warnings };
}

// What a freshly fetched feed changes. A CDN can briefly return an older copy: ignore it.
export function compareFeeds(current, next) {
  const before = Date.parse(current.lastUpdated);
  const after = Date.parse(next.lastUpdated);
  if (after < before) return { changed: false, added: 0 };
  const known = new Set(current.stories.map((story) => story.id));
  const added = next.stories.filter((story) => !known.has(story.id)).length;
  const changed = added > 0 || current.lastUpdated !== next.lastUpdated
    || current.stories.length !== next.stories.length || current.alerts.length !== next.alerts.length;
  return { changed, added };
}

export function isStale(lastUpdated, now) {
  return now - Date.parse(lastUpdated) > STALE_AFTER_MS;
}

// Where an alert leads: its story in the feed, else the X post its id was taken from.
export function alertTarget(alert, stories) {
  const post = /^a-(\d+)$/.exec(alert.id)?.[1];
  if (!post) return {};
  const story = stories.find(({ id }) => id === `s-${post}`);
  return story ? { storyId: story.id } : { url: `https://x.com/i/web/status/${post}` };
}

const LEAD_WINDOW_HOURS = 12;

// The story to open a list with: recent, with a picture, and widely read. Every six
// hours of age cost as much as a tenfold drop in readers. Null for short lists.
export function leadStory(stories, category) {
  if (stories.length < 4) return null;
  const newest = Math.max(...stories.map((story) => Date.parse(story.publishedAt)).filter(Number.isFinite));
  let lead = null;
  let best = -Infinity;
  for (const story of stories) {
    const hours = (newest - Date.parse(story.publishedAt)) / 3600000;
    if (!(hours <= LEAD_WINDOW_HOURS) || typeof story.image !== 'string' || !story.image.trim()) continue;
    // Personal posts lead only their own topic.
    if (story.category === 'forwife' && category !== 'forwife') continue;
    const score = Math.log10(1 + (Number(story.likes) || 0) + (Number(story.views) || 0) / 100) - hours / 6;
    if (score > best) [lead, best] = [story, score];
  }
  return lead;
}
