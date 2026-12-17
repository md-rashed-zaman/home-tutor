# Plan: Bangla-first site, word help, 1-month course

Decided with the owner on 2026-12-17. Build in this order; each step leaves the site working.

## Decisions
- Site language switch **বাংলা / English**, default **বাংলা**. Remembered per device (localStorage `lang`), like the Tutor/Student switch.
- **Tutor guidance exists in both languages.** Lesson material (passages, questions, exercises, examples, model answers) stays **English only**.
- Pronunciation: **Bangla-script sound + audio button** (browser `speechSynthesis`, `en-GB` voice preferred, falls back to any `en` voice; hide the button if no English voice). No IPA.
- **1-month course: 4 sessions a week, 16 sessions**, its own section, not textbook-driven.
- All lessons get less textbook weight: the textbook step is at most 15-20 of 90 minutes, the rest is speaking, vocabulary and pronunciation, unseen reading, grammar, writing.

## 1. Bilingual system
- `src/i18n.js`: one dictionary `{ bn: {...}, en: {...} }` for all UI text (nav, buttons, callout default titles, step labels, "Check", "Try again", "Show answers", "Mark as taught"...). Pages render both spans `<span lang="bn">…</span><span lang="en">…</span>` for short UI text; CSS hides the inactive one via `html[data-lang]`. No flash: set `data-lang` in the inline head script.
- Markdown: a callout can have a Bangla twin. Syntax: `> [!tutor]` (English) directly followed by `> [!tutor-bn]` (Bangla). The remark plugin tags them `lang-en` / `lang-bn`; CSS shows the one matching `data-lang`. A callout with no twin shows in both languages (so old content keeps working). Same for `[!board]`, `[!tip]`, `[!answer]` when the answer is an explanation.
- Front matter gains `title_bn`, `summary_bn` (optional; fall back to English).
- Headings of steps: keep English step names but add Bangla in the UI via the shared step labels, or write `## 1. Warm up (10 min) · ওয়ার্ম-আপ`. Pick one and apply everywhere.
- `scripts/check-content.mjs`: warn when a `[!tutor]` has no `[!tutor-bn]` twin.

## 2. Word help (glossary)
- `src/data/glossary.yaml`: one entry per word: `word`, `bn` (meaning), `say` (Bangla-script sound, e.g. library: লাইব্রেরি, whisper: উইসপার), `pos`, `example`. Shared by all lessons, grows over time.
- Lesson front matter `words: [library, librarian, borrow, return, shelf, member]` renders the "Words for today" table from the glossary: word, speaker button, sound in Bangla script, meaning, example. Build fails if a word is missing from the glossary.
- Inline in prose: `[[borrow]]` renders the word as a tappable chip; tap opens a small popover (meaning, sound, speaker). Same component everywhere.
- Sentence meaning: `> [!bn]` callout directly after an English sentence or passage renders a "বাংলা অর্থ" toggle (closed by default, visible in Student view too, so the student can check meaning after trying).
- Speaker buttons also on reading passages (reads the whole passage) and model paragraphs.

## 3. 1-month course (16 sessions, 4 a week)
New collection `src/content/course` (or `lessons` with `track: month`), own home card and nav item "১ মাসের কোর্স".

**Promise to parents at the end of the month (measurable):** she can introduce herself and talk about her family, school and day in full sentences; reads a short unseen passage and answers questions; knows about 120 everyday words with spelling; uses capitals and full stops, a/an, he/she + s, and the simple past of 20 common verbs; writes an 8-sentence paragraph and a short letter on her own.

**Rules against overload:** one new grammar point per session at most, every session recycles the last two; 6-8 new words per session; homework 15 minutes; session 12 and 16 are review only. Progress made visible: Day 1 check and Day 16 check use the same format so the score jump is obvious.

| Week | Theme | Sessions |
|---|---|---|
| 1 | Me and my family | 1 level check · 2 sentences, capitals, full stop · 3 am / is / are, pronouns · 4 have / has, family words, paragraph "My Family" (guided) |
| 2 | My school and my day | 5 present simple I / we · 6 he / she + s, daily routine · 7 time and days, wh-questions · 8 review + paragraph "My Daily Life" |
| 3 | Stories and yesterday | 9 past simple regular · 10 20 irregular verbs · 11 reading a story, rearranging sentences · 12 review only (game-style) |
| 4 | Writing for real | 13 a / an / the, adjectives · 14 personal letter · 15 form filling + email · 16 final check + parent summary |

Each session: warm-up speaking 10 · words and pronunciation 10 · reading (unseen, original passage) 20 · grammar 20 · writing 20 · wrap-up 10. Textbook only as optional homework links.

## 4. Rebalance existing lessons (Days 1-9)
- Textbook step down to 15-20 minutes; add an original unseen reading passage on the unit's theme with questions, and a 5-minute speaking task.
- Add Bangla twins for every tutor note, title_bn / summary_bn, `words:` front matter, `[!bn]` meanings for passages.
- Planning pages (year plan, syllabus, books, how to teach) get Bangla versions of their prose.

## Delegation
Code (steps 1-2) is one person's job; content (3, 4) splits well across agents, one per week of the course and one per two lesson days, each validating with `node scripts/check-content.mjs`. Update `AUTHORING.md` with the new syntax before content agents start.
