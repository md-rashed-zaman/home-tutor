// Word list shared by all lessons: src/data/glossary/*.yaml, one map per file.
// Each word lives in exactly one file. Used by the remark plugin and the content checker.
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';

const DIR = new URL('../data/glossary/', import.meta.url);
const NEED = ['bn', 'say'];
const FIELDS = ['bn', 'say', 'pos', 'example'];
let cache;
// Markdown turns ' into a curly quote before lookup, so compare with straight quotes.
const norm = (w) => w.trim().toLowerCase().replace(/[\u2018\u2019]/g, "'");

// shortcut: loaded once per process, so restart `npm run dev` after editing the YAML.
export function glossary() {
  if (cache) return cache;
  const all = {};
  for (const f of readdirSync(DIR).filter((f) => f.endsWith('.yaml')).sort()) {
    let data;
    try { data = parse(readFileSync(new URL(f, DIR), 'utf8')) ?? {}; }
    catch (e) { throw new Error(`src/data/glossary/${f}: ${e.message}`); }
    for (const [word, e] of Object.entries(data)) {
      const key = norm(word);
      if (all[key]) throw new Error(`glossary: "${word}" is in both ${all[key].file} and ${f}; keep one`);
      for (const k of NEED) if (!e?.[k]) throw new Error(`src/data/glossary/${f}: "${word}" needs ${k}`);
      // A comma inside { } splits a value into a stray key, so reject anything unexpected.
      for (const [k, v] of Object.entries(e)) {
        if (!FIELDS.includes(k) || typeof v !== 'string') throw new Error(`src/data/glossary/${f}: "${word}" has a bad field "${k}"; quote values that contain a comma or colon`);
      }
      all[key] = { pos: '', example: '', ...e, word, file: f };
    }
  }
  return (cache = all);
}

export function lookup(word) {
  const e = glossary()[norm(word)];
  if (!e) throw new Error(`"${word}" is not in src/data/glossary/; add it there first`);
  return e;
}
