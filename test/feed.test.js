import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alertTarget, checkFeed, compareFeeds, isExpired, isStale, pruneFeed, usableEntries } from '../src/lib/feed.js';

const story = (id, extra) => ({
  id, category: 'tech', lang: 'en', title: { en: 'Title', ar: 'عنوان' }, source: { url: 'https://x.com/a/status/1' },
  publishedAt: '2026-12-23T10:00:00Z', ...extra,
});
const feed = (stories, extra) => ({ lastUpdated: '2026-12-23T20:00:00+03:00', alerts: [], stories, ...extra });

test('usableEntries drops entries that would break the page and repeated ids', () => {
  assert.deepEqual(usableEntries([null, 'x', { title: 'no id' }, story('a'), story('a'), story('b')]).map(({ id }) => id), ['a', 'b']);
  assert.deepEqual(usableEntries(undefined), []);
});

test('checkFeed accepts a good feed', () => {
  assert.deepEqual(checkFeed(feed([story('a')]), ['tech']), { errors: [], warnings: [] });
});

test('checkFeed stops a deploy for a broken file', () => {
  for (const bad of [null, [], {}, feed([]), feed('text'), feed([story('a')], { lastUpdated: 'soon' }), feed([story('a')], { alerts: {} }), feed([null, null, story('a')])]) {
    assert.notEqual(checkFeed(bad, ['tech']).errors.length, 0, JSON.stringify(bad));
  }
});

test('checkFeed only warns about a single bad story', () => {
  const { errors, warnings } = checkFeed(feed([story('a'), story('b', { category: 'x', publishedAt: '', source: null, title: '' }), null]), ['tech']);
  assert.deepEqual(errors, []);
  assert.equal(warnings.filter((warning) => /^Story /.test(warning)).length, 5);
});

test('compareFeeds counts new stories and ignores an older copy', () => {
  const current = feed([story('a')]);
  assert.deepEqual(compareFeeds(current, feed([story('a')])), { changed: false, added: 0 });
  assert.deepEqual(compareFeeds(current, feed([story('b'), story('a')], { lastUpdated: '2026-12-24T09:00:00+03:00' })), { changed: true, added: 1 });
  assert.deepEqual(compareFeeds(current, feed([], { lastUpdated: current.lastUpdated })), { changed: true, added: 0 });
  assert.deepEqual(compareFeeds(current, feed([story('b')], { lastUpdated: '2026-12-23T16:00:00+03:00' })), { changed: false, added: 0 });
});

test('isStale allows the overnight gap but not a missed morning', () => {
  const evening = '2026-12-23T20:00:00+03:00';
  assert.equal(isStale(evening, Date.parse('2026-12-24T09:30:00+03:00')), false);
  assert.equal(isStale(evening, Date.parse('2026-12-24T12:00:00+03:00')), true);
});

test('alertTarget prefers the story in the feed, then the X post', () => {
  assert.deepEqual(alertTarget({ id: 'a-12' }, [story('s-12')]), { storyId: 's-12' });
  assert.deepEqual(alertTarget({ id: 'a-12' }, []), { url: 'https://x.com/i/web/status/12' });
  assert.deepEqual(alertTarget({ id: 'custom' }, []), {});
});

test('checkFeed reports each broken briefing rule once', () => {
  const english = 'Gold edges higher as oil prices ease';
  const arabic = 'الذهب يرتفع قليلا مع تراجع أسعار النفط';
  const warningsFor = (...stories) => checkFeed(feed(stories), ['tech']).warnings;
  const good = story('good', { title: { en: english, ar: arabic } });
  assert.deepEqual(warningsFor(good), []);
  const copied = ['a', 'b', 'c', 'd'].map((id) => story(id, { title: { en: english, ar: english } }));
  assert.deepEqual(warningsFor(good, ...copied), ['4 of 5 stories without both an English and an Arabic text: a, b, c, …']);
  assert.match(warningsFor(story('a', { lang: 'ar', title: { en: arabic, ar: arabic } }))[0], /Arabic text: a$/);
  assert.match(warningsFor(story('a', { title: { en: english } }))[0], /Arabic text: a$/);
  assert.match(warningsFor(story('a', { summary: { en: english, ar: english } }))[0], /Arabic text: a$/);
  assert.match(warningsFor(story('a', { lang: undefined }))[0], /original language/);
  assert.match(warningsFor(story('a', { publishedAt: '2026-12-20T10:00:00Z' }))[0], /older than 72 hours/);
  const poster = 'https://pbs.twimg.com/amplify_video_thumb/1/img/x.jpg';
  assert.match(warningsFor(story('a', { image: poster }))[0], /without a video file/);
  assert.deepEqual(warningsFor(story('a', { image: poster, video: 'https://video.twimg.com/x.mp4' })), []);
});

test('checkFeed accepts names and tags that stay the same in a translation', () => {
  const mixed = { en: 'OpenAI and Anthropic release new models #AI_News', ar: 'أطلقت OpenAI وAnthropic نماذج جديدة #AI_News' };
  assert.deepEqual(checkFeed(feed([story('a', { title: mixed }), story('b', { title: { en: '🥇 @KitcoNewsNOW', ar: '🥇 @KitcoNewsNOW' } })]), ['tech']).warnings, []);
  const chinese = { zh: '胆子真是肥嘟嘟的熊猫在这里', en: 'Such a bold little panda', ar: 'يا لها من باندا جريئة' };
  assert.deepEqual(checkFeed(feed([story('a', { lang: 'zh', title: chinese })]), ['tech']).warnings, []);
});

test('isExpired counts a thread from its newest post', () => {
  const now = Date.parse('2026-12-23T12:00:00Z');
  const old = { publishedAt: '2026-12-20T11:00:00Z' };
  assert.equal(isExpired(old, now), true);
  assert.equal(isExpired({ publishedAt: '2026-12-20T13:00:00Z' }, now), false);
  assert.equal(isExpired({ ...old, thread: { parts: [{ publishedAt: '2026-12-21T00:00:00Z' }] } }, now), false);
  assert.equal(isExpired({}, now), false);
});

test('pruneFeed removes old entries but never empties the site', () => {
  const now = Date.parse('2026-12-23T12:00:00Z');
  const old = story('old', { publishedAt: '2026-12-01T00:00:00Z' });
  const pruned = pruneFeed(feed([story('new'), old], { alerts: [old] }), now);
  assert.deepEqual([pruned.stories.map(({ id }) => id), pruned.alerts], [['new'], []]);
  assert.deepEqual(pruneFeed(feed([old]), now).stories, [old]);
});
