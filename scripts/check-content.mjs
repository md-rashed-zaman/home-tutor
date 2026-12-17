// Fast content check without a full build: node scripts/check-content.mjs [files...]
// Validates front matter, exercise blocks, glossary words and Bangla twins. Exits 1 on any problem.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { TYPES, parse } from '../public/exercise.js';
import { glossary, lookup } from '../src/lib/glossary.mjs';
import { allTracks } from '../src/data/catalog.ts';
import { parse as yaml } from 'yaml';

// Every Markdown file under src/content must sit in a track folder listed in src/data/catalog.ts.
const tracks = allTracks();
const trackOf = (f) => tracks.find((t) => f.replace(/\\/g, '/').includes(`content/${t.key}/`));
const allMd = readdirSync('src/content', { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => join('src/content', f));
const files = process.argv.slice(2).length ? process.argv.slice(2) : allMd;

const need = {
  lessons: ['day', 'title', 'summary'],
  sessions: ['session', 'week', 'title', 'summary'],
  handbook: ['title', 'summary', 'section', 'order'],
};
const NEEDS_TWIN = ['tutor', 'tip', 'more'];
let bad = 0, warn = 0;
const err = (f, m) => { console.error(`${f}: ${m}`); bad++; };
const seen = new Map(); // "<track>/<day|session>/<n>" -> file

try { glossary(); } catch (e) { console.error(e.message); process.exit(1); }

for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const fm = src.match(/^---\n([\s\S]*?)\n---/);
  const t = trackOf(f);
  if (!t) { err(f, `not in a track folder from src/data/catalog.ts (${tracks.map((x) => `src/content/${x.key}/`).join(', ')})`); continue; }
  const kind = t.track.kind;
  if (relative(`src/content/${t.key}`, f).includes('/')) err(f, 'put the file directly in the track folder, not in a subfolder');
  if (!fm) { err(f, 'missing front matter'); continue; }
  let data;
  try { data = yaml(fm[1]); } catch (e) { err(f, `front matter YAML error (quote values containing a colon): ${e.message.split('\n')[0]}`); continue; }
  for (const k of need[kind]) if (data?.[k] === undefined) err(f, `front matter missing "${k}"`);
  for (const k of ['day', 'session']) {
    const v = data?.[k];
    if (v === undefined) continue;
    const key = `${t.key}/${k}/${v}`;
    if (seen.has(key)) err(f, `${k} ${v} also used by ${seen.get(key)}`);
    seen.set(key, f);
  }
  if (kind === 'handbook' && data?.section !== undefined && !t.track.sections?.some((s) => s.id === data.section)) {
    err(f, `section "${data.section}" is not one of ${t.track.sections?.map((s) => s.id).join(', ')} (src/data/catalog.ts)`);
  }
  if (src.includes('\u2014')) err(f, 'contains an em dash');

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

  // Site links must use the class/subject addresses (/class-5/english/...), not the old /course/, /lessons/, /handbook/.
  const classes = new Set(tracks.map((x) => x.cls.id));
  for (const m of src.matchAll(/\]\(\/([^/)#?]*)/g)) if (m[1] && !classes.has(m[1])) err(f, `link to /${m[1]}/... is not a page; use /${tracks[0].cls.id}/<subject>/<track>/...`);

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
