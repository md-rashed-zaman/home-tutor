import { matches } from './exercise.js';

const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const el = (tag, props = {}, kids = []) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const root = document.documentElement;
// Both languages go into the page; CSS shows the one matching html[data-lang].
const bi = (bn, en) => [el('span', { className: 't-bn', lang: 'bn', textContent: bn }), el('span', { className: 't-en', textContent: en })];
const bnNum = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

// Language, Tutor/Student view and theme live on <html> (set in Base.astro, switched by the header).

// ---- lessons done (this device) ----
const icon = (d) => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CHECK = icon('<path d="M20 6 9 17l-5-5"/>');
// Progress ids are full content paths since the move to /class-5/english/... (e.g. class-5/english/course/session-03-am-is-are).
// shortcut: old ids were bare file names and only the course and year lessons existed; drop this after 2027.
const OLD = [['session-', 'class-5/english/course/'], ['day-', 'class-5/english/lessons/']];
let done = store.get('done', []).map((id) => (id.includes('/') ? id : (OLD.find(([p]) => id.startsWith(p))?.[1] ?? '') + id));
store.set('done', done);
const drawDone = () => {
  $$('[data-lesson]').forEach((c) => c.classList.toggle('is-done', done.includes(c.dataset.lesson)));
  const next = $$('[data-lesson]').find((c) => !done.includes(c.dataset.lesson));
  const nx = document.getElementById('next');
  if (nx) {
    nx.hidden = !next;
    if (next) {
      nx.href = next.href;
      nx.querySelector('[data-next-title]').innerHTML = next.querySelector('[data-title]').innerHTML;
      nx.querySelector('[data-next-sub]').innerHTML = next.querySelector('[data-sub]').innerHTML;
    }
  }
  $$('[data-count]').forEach((c) => {
    const n = done.filter((id) => id.startsWith(`${c.dataset.count}/`)).length;
    c.replaceChildren(...bi(`${bnNum(n)}/${bnNum(c.dataset.total)} পড়ানো হয়েছে`, `${n}/${c.dataset.total} taught`));
  });
  $$('[data-done-btn]').forEach((b) => {
    const on = done.includes(b.dataset.doneBtn);
    b.setAttribute('aria-pressed', on);
    b.innerHTML = on ? CHECK : '';
    b.append(...(on ? bi('পড়ানো হয়েছে (বাতিল করতে চাপুন)', 'Taught (tap to undo)') : bi('পড়ানো হয়েছে হিসেবে চিহ্নিত করুন', 'Mark as taught')));
  });
};
$$('[data-done-btn]').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.doneBtn;
  done = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
  store.set('done', done);
  drawDone();
}));
drawDone();

// ---- exercises ----
const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  if (b.length > 1 && b.every((x, i) => x === a[i])) b.push(b.shift());
  return b;
};
const mark = (node, ok) => { node.classList.toggle('ok', ok); node.classList.toggle('bad', !ok); };

function controls(box, check, reveal, reset) {
  const score = el('span', { className: 'score', role: 'status' });
  const bar = el('div', { className: 'ex-bar' }, [
    el('button', { type: 'button', className: 'btn', onclick: () => { const [r, n] = check(); score.replaceChildren(...bi(`${bnNum(n)}টির মধ্যে ${bnNum(r)}টি সঠিক`, `${r} of ${n} correct`)); } }, bi('মিলিয়ে দেখো', 'Check')),
    el('button', { type: 'button', className: 'btn ghost', onclick: () => { reset(); score.replaceChildren(); } }, bi('আবার চেষ্টা করো', 'Try again')),
    el('button', { type: 'button', className: 'btn ghost tutor-only', onclick: () => { reveal(); score.replaceChildren(...bi('উত্তর দেখানো হয়েছে', 'Answers shown')); } }, bi('উত্তর দেখাও', 'Show answers')),
    score,
  ]);
  box.append(bar);
}

const render = {
  fill(box, { items }) {
    const rows = items.map((it, n) => {
      const inputs = it.answers.map((acc, k) => el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, ariaLabel: `Question ${n + 1}, blank ${k + 1}`, size: Math.max(6, ...acc.map((a) => a.length + 2)) }));
      const kids = [];
      it.parts.forEach((p, k) => { kids.push(p); if (inputs[k]) kids.push(inputs[k]); });
      return { li: el('li', {}, kids), inputs, it };
    });
    box.append(el('ol', { className: 'ex-list' }, rows.map((r) => r.li)));
    controls(box,
      () => { let ok = 0, n = 0; rows.forEach((r) => r.inputs.forEach((inp, k) => { n++; const g = matches(inp.value, r.it.answers[k]); ok += g; mark(inp, g); })); return [ok, n]; },
      () => rows.forEach((r) => r.inputs.forEach((inp, k) => { inp.value = r.it.answers[k][0]; mark(inp, true); })),
      () => rows.forEach((r) => r.inputs.forEach((inp) => { inp.value = ''; inp.classList.remove('ok', 'bad'); })));
  },
  rewrite(box, { items }) {
    const rows = items.map((it, n) => {
      const ta = el('textarea', { rows: 2, spellcheck: false, ariaLabel: `Rewrite ${n + 1}` });
      return { li: el('li', {}, [el('p', { className: 'prompt', textContent: it.prompt }), ta]), ta, it };
    });
    box.append(el('ol', { className: 'ex-list' }, rows.map((r) => r.li)), el('p', { className: 'ex-note' }, bi('হুবহু মেলানো হয়: বড় হাতের অক্ষর আর যতিচিহ্নও গোনা হয়। অন্যভাবে লেখা সঠিক উত্তরও ভুল দেখাতে পারে, তাই শিক্ষককে জিজ্ঞেস করো।', 'Checked exactly: capitals and punctuation count. Another correct way of writing it may show as wrong, so ask your tutor.')));
    controls(box,
      () => { let ok = 0; rows.forEach((r) => { const g = matches(r.ta.value, r.it.answers, true); ok += g; mark(r.ta, g); }); return [ok, rows.length]; },
      () => rows.forEach((r) => { r.ta.value = r.it.answers[0]; mark(r.ta, true); }),
      () => rows.forEach((r) => { r.ta.value = ''; r.ta.classList.remove('ok', 'bad'); }));
  },
  choice(box, { items }) {
    const name = 'c' + Math.random().toString(36).slice(2);
    const rows = items.map((it, n) => {
      const opts = it.options.map((o, k) => el('label', { className: 'opt' }, [el('input', { type: 'radio', name: `${name}-${n}`, value: k }), o]));
      return { li: el('li', {}, [el('p', { className: 'prompt', textContent: it.prompt }), el('div', { className: 'opts' }, opts)]), opts, it };
    });
    box.append(el('ol', { className: 'ex-list' }, rows.map((r) => r.li)));
    const picked = (r) => r.opts.findIndex((o) => o.firstChild.checked);
    controls(box,
      () => { let ok = 0; rows.forEach((r) => { const p = picked(r); r.opts.forEach((o) => o.classList.remove('ok', 'bad')); if (p >= 0) mark(r.opts[p], p === r.it.correct); ok += p === r.it.correct; }); return [ok, rows.length]; },
      () => rows.forEach((r) => { r.opts[r.it.correct].firstChild.checked = true; r.opts.forEach((o, k) => o.classList.toggle('ok', k === r.it.correct)); }),
      () => rows.forEach((r) => r.opts.forEach((o) => { o.firstChild.checked = false; o.classList.remove('ok', 'bad'); })));
  },
  order(box, { items }) {
    const list = el('ol', { className: 'ex-order' });
    const fill = (arr) => {
      list.replaceChildren(...arr.map((text) => {
        const li = el('li', {}, [el('span', { textContent: text })]);
        li.dataset.text = text;
        const move = (d) => () => {
          const sib = d < 0 ? li.previousElementSibling : li.nextElementSibling;
          if (!sib) return;
          d < 0 ? list.insertBefore(li, sib) : list.insertBefore(sib, li);
          li.querySelector(d < 0 ? '.up' : '.down').focus();
        };
        li.append(el('span', { className: 'mv' }, [
          el('button', { type: 'button', className: 'up', ariaLabel: 'Move up', innerHTML: icon('<path d="m18 15-6-6-6 6"/>'), onclick: move(-1) }),
          el('button', { type: 'button', className: 'down', ariaLabel: 'Move down', innerHTML: icon('<path d="m6 9 6 6 6-6"/>'), onclick: move(1) }),
        ]));
        return li;
      }));
    };
    fill(shuffle(items));
    box.append(list);
    controls(box,
      () => { let ok = 0; [...list.children].forEach((li, i) => { const g = li.dataset.text === items[i]; ok += g; mark(li, g); }); return [ok, items.length]; },
      () => { fill(items); [...list.children].forEach((li) => mark(li, true)); },
      () => fill(shuffle(items)));
  },
};

$$('.ex').forEach((box) => {
  try { render[box.dataset.type](box, JSON.parse(box.dataset.ex)); }
  catch (e) { box.replaceChildren(...bi('এই অনুশীলনটি লোড হয়নি।', 'This exercise could not load.')); console.error(e); }
});

// ---- listen: browser speech, English voice ----
let voice;
const pickVoice = () => {
  const en = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  voice = en.find((v) => /^en[-_]GB/i.test(v.lang)) ?? en.find((v) => /^en[-_](US|IN)/i.test(v.lang)) ?? en[0];
  root.dataset.tts = voice ? 'ok' : 'none';
};
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); }
const say = (text) => {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice; u.lang = voice.lang; u.rate = 0.85;
  speechSynthesis.speak(u);
};
const passageText = (b) => {
  const c = b.closest('.callout').cloneNode(true);
  c.querySelector('.ctitle')?.remove();
  return c.textContent.replace(/\s+/g, ' ').trim();
};

// ---- word chips: tap for meaning ----
const SPEAKER = icon('<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>');
const speaker = (w) => { const b = el('button', { type: 'button', className: 'say', ariaLabel: `Listen: ${w}`, innerHTML: SPEAKER }); b.dataset.say = w; return b; };
const pop = el('div', { className: 'wpop', role: 'dialog', hidden: true });
document.body.append(pop);
let openChip;
const closePop = () => { pop.hidden = true; openChip?.setAttribute('aria-expanded', 'false'); openChip = undefined; };
const openPop = (c) => {
  const d = c.dataset;
  pop.replaceChildren(
    el('div', { className: 'wh' }, [el('b', { lang: 'en', textContent: d.w }), speaker(d.w), d.pos ? el('small', { textContent: d.pos }) : '']),
    el('div', { className: 'wm' }, [el('span', { className: 'wl' }, bi('উচ্চারণ', 'Sounds like')), ' ', el('span', { lang: 'bn', textContent: d.snd })]),
    el('div', { className: 'wm' }, [el('span', { className: 'wl' }, bi('অর্থ', 'Meaning')), ' ', el('span', { lang: 'bn', textContent: d.bn })]),
  );
  pop.hidden = false;
  const r = c.getBoundingClientRect();
  pop.style.left = `${Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + scrollX}px`;
  pop.style.top = `${r.bottom + 6 + scrollY}px`;
  c.setAttribute('aria-expanded', 'true');
  openChip = c;
};
$$('.w').forEach((c) => c.setAttribute('aria-expanded', 'false'));
document.addEventListener('click', (e) => {
  const s = e.target.closest('.say');
  if (s && voice) return say(s.dataset.say || passageText(s));
  const c = e.target.closest('.w');
  if (c) return c === openChip ? closePop() : openPop(c);
  if (!pop.contains(e.target)) closePop();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openChip) { openChip.focus(); closePop(); } });
