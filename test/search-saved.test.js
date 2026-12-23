import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSaved, toggleSaved } from '../src/lib/saved.js';
import { foldText, searchStories } from '../src/lib/search.js';

const story = (id, title, extra) => ({ id, category: 'tech', title: { en: title, ar: title }, source: { name: '@Reuters' }, ...extra });

test('foldText treats common Arabic spellings as one', () => {
  for (const [a, b] of [['أسعار الذَّهب', 'اسعار الذهب'], ['مدينة', 'مدينه'], ['على', 'علي'], ['آبل', 'ابل'], ['مؤتمر', 'موتمر'], ['٢٠٢٦', '2026'], ['ســعر', 'سعر'], ['Éder', 'eder']]) {
    assert.equal(foldText(a), foldText(b), a);
  }
});

test('searchStories needs every word, in any order and field', () => {
  const stories = [story('a', 'أسعار الذهب اليوم'), story('b', 'Oil prices ease', { category: 'economy' }), story('c', 'Read https://t.co/secret')];
  const ids = (query) => searchStories(stories, query).map(({ id }) => id);
  assert.deepEqual(ids('الذهب اسعار'), ['a']);
  assert.deepEqual(ids('ذهب'), ['a']);
  assert.deepEqual(ids('reuters oil'), ['b']);
  assert.deepEqual(ids('اقتصاد'), ['b']);
  assert.deepEqual(ids('oil gold'), []);
  assert.deepEqual(ids('secret'), []);
  assert.deepEqual(ids('   '), []);
});

test('searchStories reads every post of a thread', () => {
  const thread = story('t', 'First', { thread: { parts: [{ text: 'First' }, { text: { en: 'Second part' } }] } });
  assert.equal(searchStories([thread], 'second').length, 1);
});

test('toggleSaved adds in front and removes', () => {
  const one = toggleSaved([], story('a', 'A'), 1);
  const two = toggleSaved(one, story('b', 'B'), 2);
  assert.deepEqual(two.map(({ id, savedAt }) => [id, savedAt]), [['b', 2], ['a', 1]]);
  assert.deepEqual(toggleSaved(two, story('b', 'B'), 3), one);
});

test('parseSaved survives missing or damaged storage', () => {
  for (const text of [null, '', '{', '{}', '"x"', '[null, 3, {"id":"a"}]']) assert.deepEqual(parseSaved(text), []);
  const saved = toggleSaved([], story('a', 'A'), 1);
  assert.deepEqual(parseSaved(JSON.stringify(saved)), saved);
});
