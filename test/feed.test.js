import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alertTarget, checkFeed, compareFeeds, isStale, usableEntries } from '../src/lib/feed.js';

const story = (id, extra) => ({
  id, category: 'tech', title: { en: 'Title' }, source: { url: 'https://x.com/a/status/1' },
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
  assert.equal(warnings.length, 5);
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
