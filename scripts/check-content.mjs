// Fast content check without a full build: node scripts/check-content.mjs [files...]
// Validates front matter, exercise blocks, glossary words and Bangla twins. Exits 1 on any problem.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { TYPES, parse } from '../public/exercise.js';
import { glossary, lookup } from '../src/lib/glossary.mjs';
import { parse as yaml } from 'yaml';

const dirs = ['src/content/lessons', 'src/content/handbook', 'src/content/course'];
const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : dirs.flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.md')).map((f) => join(d, f)));

const need = {
  lessons: ['day', 'title', 'summary'],
  course: ['session', 'week', 'title', 'summary'],
  handbook: ['title', 'summary', 'section', 'order'],
};
const NEEDS_TWIN = ['tutor', 'tip'];
let bad = 0, warn = 0;
const err = (f, m) => { console.error(`${f}: ${m}`); bad++; };
const seen = { day: new Map(), session: new Map() };

try { glossary(); } catch (e) { console.error(e.message); process.exit(1); }

for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const fm = src.match(/^---\n([\s\S]*?)\n---/);
  const kind = Object.keys(need).find((k) => f.includes(`content/${k}/`)) ?? 'lessons';
  if (!fm) { err(f, 'missing front matter'); continue; }
  let data;
  try { data = yaml(fm[1]); } catch (e) { err(f, `front matter YAML error (quote values containing a colon): ${e.message.split('\n')[0]}`); continue; }
  for (const k of need[kind]) if (data?.[k] === undefined) err(f, `front matter missing "${k}"`);
  for (const k of ['day', 'session']) {
    const v = data?.[k];
    if (v === undefined) continue;
    if (seen[k].has(v)) err(f, `${k} ${v} also used by ${seen[k].get(v)}`);
    seen[k].set(v, f);
  }
  if (src.includes('—')) err(f, 'contains an em dash');

  for (const m of src.matchAll(/^```(\w+)\n([\s\S]*?)^```/gm)) {
    try {
      if (TYPES.includes(m[1])) parse(m[1], m[2]);
      if (m[1] === 'words') m[2].split('\n').map((l) => l.trim()).filter(Boolean).forEach(lookup);
    } catch (e) { err(f, e.message); }
  }
  const prose = src.replace(/^```[\s\S]*?^```/gm, '');
  for (const m of prose.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
    try { lookup(m[1]); } catch (e) { err(f, e.message); }
  }

  // Language blocks: every <div class="t-bn"> pairs with a <div class="t-en">, and all divs close.
  const nBn = (src.match(/<div class="t-bn"/g) || []).length, nEn = (src.match(/<div class="t-en"/g) || []).length;
  const opens = (src.match(/<div\b/g) || []).length, closes = (src.match(/<\/div>/g) || []).length;
  if (nBn !== nEn) err(f, `${nBn} Bangla blocks but ${nEn} English blocks`);
  if (opens !== closes) err(f, `${opens} <div> but ${closes} </div>`);

  // Bangla twins: "> [!tutor]" block, blank line, then "> [!tutor-bn]" block.
  const lines = src.split('\n');
  lines.forEach((line, i) => {
    const m = line.match(/^> \[!([\w-]+)\]/);
    if (!m) return;
    const type = m[1].toLowerCase();
    if (lines[i - 1]?.startsWith('>')) err(f, `line ${i + 1}: put a blank line before "> [!${type}]", or it merges into the callout above`);
    if (!NEEDS_TWIN.includes(type)) return;
    let j = i + 1;
    while (lines[j]?.startsWith('>')) j++;
    while (lines[j] === '') j++;
    if (!lines[j]?.toLowerCase().startsWith(`> [!${type}-bn]`)) { console.warn(`${f}: line ${i + 1}: [!${type}] has no Bangla twin [!${type}-bn] after it`); warn++; }
  });
}
console.log(`${bad ? `${bad} problem(s)` : `OK: ${files.length} file(s)`}${warn ? `, ${warn} missing Bangla twin(s)` : ''}`);
process.exit(bad ? 1 : 0);
