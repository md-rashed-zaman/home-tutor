// Turns lesson Markdown into tutor-resource HTML at build time:
//  - ```fill / choice / order / rewrite``` code blocks -> interactive exercise placeholders
//  - ```words``` code block -> word cards (meaning, sound in Bangla script, speaker) from the glossary
//  - [[word]] or [[word|shown form]] -> tappable word chip with a meaning popup
//  - > [!tutor] / [!answer] / [!tip] / [!note] / [!board] / [!passage] / [!bn] / [!more] callouts
//  - a callout followed by its Bangla twin (> [!tutor-bn]) shows one of the two by site language
import { TYPES, parse } from '../../public/exercise.js';
import { lookup } from './glossary.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const bi = (bn, en) => `<span class="t-bn" lang="bn">${bn}</span><span class="t-en">${en}</span>`;
const TITLES = {
  tutor: ['শিক্ষকের জন্য', 'For the tutor'], answer: ['উত্তর', 'Answers'], tip: ['টিপ', 'Tip'], note: ['নোট', 'Note'],
  board: ['বোর্ডে লিখুন', 'On the board'], passage: ['পড়ার অংশ', 'Reading'], bn: ['বাংলা অর্থ', 'Meaning in Bangla'],
  more: ['আরও সাহায্য', 'More help'],
};
// Standard lesson step names, so "## 3. Unseen reading (20 min)" reads in Bangla too.
const STEPS = {
  'speaking warm-up and homework': 'কথা বলা আর হোমওয়ার্ক দেখা', 'speaking warm-up': 'কথা বলা দিয়ে শুরু',
  'words for today': 'আজকের শব্দ', 'words and pronunciation': 'শব্দ আর উচ্চারণ', textbook: 'পাঠ্যবই',
  'unseen reading': 'নতুন লেখা পড়া', grammar: 'গ্রামার', writing: 'লেখা', 'wrap up and homework': 'শেষ কথা আর হোমওয়ার্ক',
  'reading check': 'পড়ার পরীক্ষা', 'grammar check': 'গ্রামারের পরীক্ষা', 'writing check': 'লেখার পরীক্ষা',
  'wrap up and parent summary': 'শেষ কথা আর অভিভাবকের জন্য সারাংশ',
  // foundation track
  'hello and review': 'হ্যালো আর আগের পড়া', 'sounds and letters': 'ধ্বনি আর অক্ষর', 'game and break': 'খেলা আর বিরতি',
  reading: 'পড়া', speaking: 'কথা বলা',
};
const bnNum = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
function stepHeading(node) {
  const t = node.depth === 2 && node.children.length === 1 && node.children[0].type === 'text' && node.children[0].value;
  const m = t && t.match(/^(\d+)\. ([^:(]+?)(:[^(]*)?(?: \((\d+) min\))?$/);
  const bn = m && STEPS[m[2].toLowerCase()];
  if (!bn) return;
  const rest = esc(m[3] ?? '');
  node.data = { hProperties: { id: t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') } };
  node.children = [{ type: 'html', value: bi(`${bnNum(m[1])}. ${bn}${rest}${m[4] ? ` (${bnNum(m[4])} মিনিট)` : ''}`, esc(t)) }];
}
const TUTOR_ONLY = new Set(['tutor', 'answer', 'tip', 'board', 'more']);
const FOLD = new Set(['answer', 'bn', 'more']);
const SPEAKER = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/></svg>';
export const sayBtn = (text, label) => `<button type="button" class="say" data-say="${esc(text)}" aria-label="Listen: ${esc(label ?? text)}" title="Listen">${SPEAKER}</button>`;

// Returns { base, lang } for a callout, or undefined if the blockquote is a plain quote.
function callout(node) {
  const p = node.children[0];
  const t = p?.type === 'paragraph' && p.children[0];
  if (!t || t.type !== 'text') return;
  const m = t.value.match(/^\[!([\w-]+)\][+-]?[ \t]*([^\n]*)\n?/);
  if (!m) return;
  const type = m[1].toLowerCase();
  const twin = type !== 'bn' && type.endsWith('-bn');
  const base = twin ? type.slice(0, -3) : type;
  const custom = m[2].trim();
  t.value = t.value.slice(m[0].length);
  if (!t.value && p.children.length === 1) node.children.shift();
  const title = custom ? [{ type: 'text', value: custom }]
    : [{ type: 'html', value: twin ? TITLES[base]?.[0] ?? base : TITLES[base] ? bi(...TITLES[base]) : base }];
  if (base === 'passage') title.push({ type: 'html', value: sayBtn('', 'the passage') });
  const cls = ['callout', base, TUTOR_ONLY.has(base) ? 'tutor-only' : ''].filter(Boolean);
  const props = { className: cls, ...(twin || base === 'bn' ? { lang: 'bn' } : {}) };
  if (FOLD.has(base)) {
    node.data = { hName: 'details', hProperties: props };
    node.children.unshift({ type: 'paragraph', data: { hName: 'summary' }, children: title });
  } else {
    node.data = { hName: 'aside', hProperties: props };
    node.children.unshift({ type: 'paragraph', data: { hProperties: { className: ['ctitle'] } }, children: title });
  }
  return { base, lang: twin ? 'bn' : 'en', node };
}

function wordCards(text) {
  const items = text.split('\n').map((l) => l.trim()).filter(Boolean).map((w) => {
    const e = lookup(w);
    return `<li><div class="wh"><b lang="en">${esc(e.word)}</b>${sayBtn(e.word)}${e.pos ? `<small>${esc(e.pos)}</small>` : ''}</div>`
      + `<div class="wm"><span class="wl">${bi('উচ্চারণ', 'Sounds like')}</span> <span lang="bn">${esc(e.say)}</span></div>`
      + `<div class="wm"><span class="wl">${bi('অর্থ', 'Meaning')}</span> <span lang="bn">${esc(e.bn)}</span></div>`
      + (e.example ? `<div class="wex">${esc(e.example)}</div>` : '') + '</li>';
  });
  return `<ul class="words">${items.join('')}</ul>`;
}

const chip = (word, shown) => {
  const e = lookup(word);
  return `<button type="button" class="w" data-w="${esc(e.word)}" data-bn="${esc(e.bn)}" data-snd="${esc(e.say)}" data-pos="${esc(e.pos)}">${esc(shown || word)}</button>`;
};

// Split a text node on [[word]] / [[word|shown]] into text + chip html nodes.
function chips(value) {
  const out = [];
  let last = 0;
  for (const m of value.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
    if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
    out.push({ type: 'html', value: chip(m[1], m[2]) });
    last = m.index + m[0].length;
  }
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
  return out;
}

function walk(node, file) {
  if (!node.children) return;
  const out = [];
  let prev; // last callout among these siblings, for Bangla twins
  for (const child of node.children) {
    const at = (fn) => { try { return fn(); } catch (e) { throw new Error(`${file.path}: ${e.message}`); } };
    if (child.type === 'code' && TYPES.includes(child.lang)) {
      const data = at(() => parse(child.lang, child.value));
      out.push({ type: 'html', value: `<div class="ex" data-type="${child.lang}" data-ex="${esc(JSON.stringify(data))}"></div>` });
      prev = undefined;
      continue;
    }
    if (child.type === 'code' && child.lang === 'words') {
      out.push({ type: 'html', value: at(() => wordCards(child.value)) });
      prev = undefined;
      continue;
    }
    if (child.type === 'text' && child.value.includes('[[')) {
      out.push(...at(() => chips(child.value)));
      continue;
    }
    if (child.type === 'heading') stepHeading(child);
    const c = child.type === 'blockquote' ? callout(child) : undefined;
    if (c?.lang === 'bn' && prev?.lang === 'en' && prev.base === c.base) {
      prev.node.data.hProperties.className.push('t-en');
      c.node.data.hProperties.className.push('t-bn');
    }
    prev = c;
    walk(child, file);
    out.push(child);
  }
  node.children = out;
}

export default function remarkTutor() {
  return (tree, file) => walk(tree, file);
}
