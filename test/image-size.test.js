import assert from 'node:assert/strict';
import { test } from 'node:test';
import { imageSize } from '../scripts/image-size.js';

test('imageSize reads JPEG and PNG headers', () => {
  const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc2, 0, 11, 8, 0x02, 0xd0, 0x05, 0x00, 1, 0, 0, 0]);
  assert.deepEqual(imageSize(jpeg), { width: 1280, height: 720 });
  const png = new Uint8Array(33);
  png.set([0x89, 0x50, 0x4e, 0x47]);
  png.set([0, 0, 2, 0, 0, 0, 1, 0], 16);
  assert.deepEqual(imageSize(png), { width: 512, height: 256 });
});

test('imageSize gives null for anything else', () => {
  for (const bytes of [[], [0xff, 0xd8], [0xff, 0xd8, 0xff, 0xda, 0, 2, 0, 0, 0, 0, 0, 0], [1, 2, 3, 4, 5, 6]]) {
    assert.equal(imageSize(Uint8Array.from(bytes)), null);
  }
});
