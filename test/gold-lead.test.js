import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leadStory } from '../src/lib/feed.js';
import { parseGold, splitGold } from '../src/lib/gold.js';
import { smallImage } from '../src/lib/links.js';

const quote = (en, extra) => ({ title: { en }, source: { url: 'https://www.kitco.com/charts/gold' }, publishedAt: '2026-12-23T10:00:00Z', ...extra });
const values = (en) => {
  const { story, ...rest } = parseGold(quote(en));
  return rest;
};

test('parseGold reads each wording the feed has used', () => {
  assert.deepEqual(values('Gold (Kitco live, 23 Dec 7:47 PM AST): $3,587.30/oz (−$11.20 / −0.31%) · 13,452.38 SAR/oz · 432.49 SAR/g (converted at 3.75 peg)'),
    { price: 3587.3, change: -11.2, percent: -0.31, sarPerGram: 432.49 });
  assert.deepEqual(values('Kitco Spot Gold (Dec 23, 2026 · 00:54 NY / 08:54 AST): $3,593.00/oz (−$5.50, −0.15%; day range $3,581.90–$3,613.10) · 13,473.75 SAR/oz (−20.63 SAR, converted at 3.75 peg) · 24K gram: $115.52/g / 433.20 SAR/g'),
    { price: 3593, change: -5.5, percent: -0.15, sarPerGram: 433.2 });
  assert.deepEqual(values('Gold spot at $3,781.20 an ounce, up $22.90 (+0.61%) ahead of the Fed decision'),
    { price: 3781.2, change: 22.9, percent: 0.61, sarPerGram: null });
  assert.deepEqual(values('Gold at $3,743.60 an ounce, down $88.10 (-2.30%)'),
    { price: 3743.6, change: -88.1, percent: -2.3, sarPerGram: null });
});

test('parseGold leaves other stories alone', () => {
  assert.equal(parseGold(quote('Gold holds steady')), null);
  assert.equal(parseGold(quote('Gold at $3,743.60 an ounce, down $88.10 (-2.30%)', { source: { url: 'https://www.kitco.com/news/article/x' } })), null);
  assert.equal(parseGold({}), null);
});

test('splitGold keeps the newest price and removes only price posts', () => {
  const old = quote('Gold at $1.00 an ounce, up $1.00 (+1.00%)', { id: 'old', publishedAt: '2026-12-23T08:00:00Z' });
  const latest = quote('Gold at $2.00 an ounce, up $1.00 (+1.00%)', { id: 'latest' });
  const unread = quote('Gold holds steady', { id: 'unread' });
  const { gold, news } = splitGold([old, unread, latest]);
  assert.equal(gold.story.id, 'latest');
  assert.deepEqual(news.map(({ id }) => id), ['unread']);
  assert.equal(splitGold([unread]).gold, null);
});

test('leadStory weighs readers against age', () => {
  const story = (id, hour, extra) => ({ id, category: 'tech', image: 'https://a.b/c.jpg', publishedAt: `2026-12-23T${hour}:00:00Z`, likes: 0, views: 0, ...extra });
  const quiet = [story('a', '20'), story('b', '19'), story('c', '18'), story('d', '17')];
  assert.equal(leadStory(quiet, 'all').id, 'a');
  assert.equal(leadStory(quiet.slice(1), 'all'), null);
  assert.equal(leadStory([...quiet, story('popular', '15', { likes: 900 })], 'all').id, 'popular');
  assert.equal(leadStory([...quiet, story('yesterday', '05', { likes: 1e9 })], 'all').id, 'a');
  assert.equal(leadStory([...quiet, story('no-picture', '20', { likes: 900, image: '' })], 'all').id, 'a');
  const personal = [...quiet, story('personal', '20', { likes: 900, category: 'forwife' })];
  assert.equal(leadStory(personal, 'all').id, 'a');
  assert.equal(leadStory(personal, 'forwife').id, 'personal');
});

test('smallImage only changes pictures served by X', () => {
  assert.equal(smallImage('https://pbs.twimg.com/media/A.jpg'), 'https://pbs.twimg.com/media/A.jpg?name=small');
  assert.equal(smallImage('https://example.com/a.jpg'), 'https://example.com/a.jpg');
  assert.equal(smallImage('images/a.jpg'), 'images/a.jpg');
});
