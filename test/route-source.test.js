import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storyHash, storyIdFromHash } from '../src/lib/route.js';
import { monogramOf } from '../src/lib/source.js';

test('a story id survives the round trip through the address', () => {
  for (const id of ['s-2135779733384069561', 'خبر 1/#&']) assert.equal(storyIdFromHash(storyHash(id)), id);
  for (const hash of ['', '#top', '#story=', '#story=%E0%A4%A']) assert.equal(storyIdFromHash(hash), '');
});

test('monogramOf reads account names', () => {
  const cases = { '@TechCrunch': 'TC', '@AlArabiya_Brk': 'AA', '@zzpsr': 'ZZ', Kitco: 'KI', '@CNBCArabia': 'CN', 'Gulf News': 'GN', '@_': '?', '': '?' };
  for (const [name, expected] of Object.entries(cases)) assert.equal(monogramOf(name), expected, name);
});
