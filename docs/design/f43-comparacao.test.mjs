import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const base = new URL('./', import.meta.url);
const lines = readFileSync(new URL('F43-comparacao-f29.md', base), 'utf8').split('\n');
const frameRows = lines.filter((l) => /^\| F[PRLMD]\d /.test(l));

test('cobre os 32 frames da F29, um por linha', () => {
  const codes = frameRows.map((l) => l.slice(2, 5));
  assert.equal(codes.length, 32);
  assert.equal(new Set(codes).size, 32);
});

test('toda imagem citada existe', () => {
  const images = [...lines.join('\n').matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(images.length >= 32);
  for (const image of images) assert.ok(existsSync(new URL(image, base)), image);
});

test('toda divergência nova tem destino e é citada em um frame', () => {
  const rows = lines.filter((l) => /^\| N\d+ \|/.test(l));
  assert.equal(rows.length, 11);
  const frames = frameRows.join('\n');
  for (const row of rows) {
    const cells = row
      .split('|')
      .map((c) => c.trim())
      .filter(Boolean);
    assert.match(cells.at(-1), /^[ABC]$/, row);
    assert.match(frames, new RegExp(`\\b${cells[0]}\\b`), cells[0]);
  }
});
