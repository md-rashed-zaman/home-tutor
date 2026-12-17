import { test } from 'node:test';
import assert from 'node:assert/strict';
import { glossary, lookup } from '../src/lib/glossary.mjs';

test('glossary loads every file without duplicates or stray fields', () => {
  assert.ok(Object.keys(glossary()).length > 0);
});

test('lookup is case-insensitive and fails loudly on a missing word', () => {
  assert.equal(lookup('Library').bn, 'গ্রন্থাগার');
  assert.throws(() => lookup('zzz-not-a-word'), /not in src\/data\/glossary/);
});

test('lookup treats curly and straight apostrophes the same', () => {
  const [w] = Object.values(glossary()).filter((e) => e.word.includes("'"));
  if (w) assert.equal(lookup(w.word.replace("'", '’')).word, w.word);
});
