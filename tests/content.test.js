import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { allTracks } from '../src/data/catalog.ts';
import remarkTutor from '../src/lib/remark-tutor.mjs';

test('every catalog track has a content folder', () => {
  for (const t of allTracks()) assert.ok(existsSync(`src/content/${t.key}`), `missing src/content/${t.key}/`);
});

test('content checker passes on all content', () => {
  execFileSync(process.execPath, ['scripts/check-content.mjs'], { stdio: 'pipe' });
});

test('old URLs redirect to the class-5/english tracks', () => {
  const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8'));
  for (const old of ['course', 'lessons', 'handbook']) {
    assert.ok(redirects.some((r) => r.source === `/${old}` && r.destination === `/class-5/english/${old}/`), `/${old}`);
    assert.ok(redirects.some((r) => r.source === `/${old}/:path(.*)` && r.destination === `/class-5/english/${old}/:path`), `/${old}/...`);
  }
});

const md = (...nodes) => ({ type: 'root', children: nodes });
const quote = (text) => ({ type: 'blockquote', children: [{ type: 'paragraph', children: [{ type: 'text', value: text }] }] });

test('[!more] is a folded, tutor-only callout with a Bangla twin', () => {
  const tree = md(quote('[!more]\nAnother game idea.'), quote('[!more-bn]\nআরেকটা খেলা।'));
  remarkTutor()(tree, { path: 'x.md' });
  const [en, bn] = tree.children;
  assert.equal(en.data.hName, 'details');
  assert.deepEqual(en.data.hProperties.className, ['callout', 'more', 'tutor-only', 't-en']);
  assert.deepEqual(bn.data.hProperties.className, ['callout', 'more', 'tutor-only', 't-bn']);
});

test('foundation step headings get a Bangla name', () => {
  const h = { type: 'heading', depth: 2, children: [{ type: 'text', value: '3. Game and break (10 min)' }] };
  remarkTutor()(md(h), { path: 'x.md' });
  assert.match(h.children[0].value, /৩\. খেলা আর বিরতি \(১০ মিনিট\)/);
  assert.equal(h.data.hProperties.id, '3-game-and-break-10-min');
});
