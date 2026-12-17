# How to write content

Lessons and handbook pages are plain Markdown files. Add a file, push to GitHub, and Vercel rebuilds the site. Before pushing, run `node scripts/check-content.mjs` (fast, no build).

Content lives in `src/content/<class>/<subject>/<track>/`. For Class 5 English:

- Foundation: `src/content/class-5/english/foundation/session-01-....md` (16 sessions, 4 a week, for a beginner: letters, sounds, first sentences)
- 1-month course: `src/content/class-5/english/course/session-05-i-and-we-every-day.md` (16 sessions, 4 a week, not tied to the textbook)
- Year lessons: `src/content/class-5/english/lessons/day-05-unit-2-our-school-garden-b.md` (one file per teaching day, follows the textbook units)
- Handbook: `src/content/class-5/english/handbook/<name>.md` (section `plan`, `grammar` or `writing`)
- Word list: `src/data/glossary/*.yaml` (see "Words")

The file name is the last part of the page address: `.../course/session-05-i-and-we-every-day.md` is `/class-5/english/course/session-05-i-and-we-every-day/`.

## Classes, subjects and tracks

`src/data/catalog.ts` lists every class, its subjects and each subject's tracks. Pages, menus and the home page are built from it, so a new subject needs no page code:

1. Add the subject to its class in `catalog.ts`: `id` (folder and URL name, for example `maths`), `name` and `blurb` in Bangla and English, and its `tracks`.
2. Each track has an `id` (folder name), a `kind` and Bangla/English names:
   - `sessions`: numbered sessions grouped by week (front matter `session`, `week`). Optional `weeks` (week titles), `goals`, `rules`, `rhythm`.
   - `lessons`: one file per teaching day (front matter `day`). Optional `rhythm`.
   - `handbook`: reference pages; list the allowed `sections` (front matter `section`, `order`).
   - `path: true` puts the track on the subject's learning path (numbered steps, "Next to teach" and the taught count).
3. Create the folder `src/content/<class>/<subject>/<track>/` and add Markdown files. An empty track shows as "Coming soon" (keep a `.gitkeep` in the folder so git tracks it).
4. A new class is one more entry at the top level of `catalog`, with its own subjects.

The checker fails on a Markdown file outside a catalog track folder, on a handbook `section` the track does not list, and on a repeated `day` or `session` number within one track.

## Languages

The site has a বাংলা / English switch; বাংলা is the default. The rule:

- **Everything the student learns from stays English**: passages, questions, exercises, examples, model answers, board work.
- **Everything that guides the tutor, and every instruction to the student, exists in both languages**: each `[!tutor]` and `[!tip]` callout is followed by its Bangla twin, and instruction prose outside callouts ("Before reading (3 min). Show the title and ask...", "Fill in the blanks with am, is or are.") goes in a language-block pair (see "Callouts"). Sessions are taught in Bangla, so বাংলা mode must read fully in Bangla apart from the English material itself.
- Step headings (`## 3. Grammar: ...`) are written in English; the standard step names are shown in Bangla automatically. Titles and summaries get a Bangla version in front matter.

## Front matter

```yaml
---
day: 5                        # year lessons: order on the home page; unique
title: Unit 2, Our School Garden (part 2)
title_bn: ইউনিট ২, আমাদের স্কুলের বাগান (দ্বিতীয় অংশ)   # optional, shown under the title
summary: One line on what this day covers.
summary_bn: এই দিনে কী পড়ানো হবে, এক লাইনে।           # optional, shown when the site is in বাংলা
unit: 2                       # optional, English For Today unit
grammar: Present simple       # optional, main grammar point
---
```

Foundation and course sessions use `session: 5` (1-16) and `week: 2` (1-4) instead of `day` and `unit`. Handbook pages use `section` (one of the track's `sections` in the catalog) and `order`. Quote any value that contains a colon.

## Lesson shape

Every year lesson follows the 90-minute rhythm, one `##` heading per step with minutes in brackets. The textbook is one step, never more than 15-20 minutes:

1. `## 1. Speaking warm-up and homework (10 min)`: a short talk task, then homework check
2. `## 2. Words for today (10 min)`: a `words` block, then practice
3. `## 3. Textbook: Unit N (15 min)`: how to run the unit. Never copy the book's text; tell the tutor what to do with it.
4. `## 4. Unseen reading (10 min)`: an original `[!passage]` on the unit's theme, its `[!bn]` meaning, questions
5. `## 5. Grammar: <topic> (20 min)`: explanation, board work, exercises
6. `## 6. Writing: <task> (15 min)`
7. `## 7. Wrap up and homework (10 min)`

Foundation sessions keep the 90-minute frame in short blocks with a game and a break. Step names that show in Bangla automatically: `Hello and review`, `Sounds and letters`, `Game and break`, `Reading`, `Writing`, `Speaking`, `Wrap up and homework`, for example `## 3. Game and break (10 min)`.

Course sessions: `## 1. Speaking warm-up (10 min)`, `## 2. Words and pronunciation (10 min)`, `## 3. Unseen reading (20 min)`, `## 4. Grammar: <topic> (20 min)`, `## 5. Writing: <task> (20 min)`, `## 6. Wrap up and homework (10 min)`. No textbook step; a textbook page may be optional homework.

Start with a `> [!tutor] Before the session` callout (and its Bangla twin): goals, what to prepare, what to revise from last time.

## Callouts

Tutor-only callouts are hidden in Student view.

```md
> [!tutor] Optional title
> Notes only the tutor should see: what to say, what to watch for, common mistakes.

> [!tutor-bn] ঐচ্ছিক শিরোনাম
> একই নোট, বাংলায়। শুধু অনুবাদ নয়: বাংলা মাধ্যমের শিক্ষক যেভাবে বলবেন সেভাবে লিখুন।

> [!board]
> What to write on the board, line by line. English.

> [!answer] Answers
> 1. an
> 2. boxes

> [!tip]
> Short teaching tip (tutor only). Needs a [!tip-bn] twin.

> [!more]
> Extra ideas for this step (tutor only), folded and closed by default, so the step's main note stays 2-4 lines. Needs a [!more-bn] twin.

> [!note]
> Visible to students too.

> [!passage] Rima's Friday
> A reading passage, visible to the student, with a Listen button that reads it aloud.

> [!bn]
> পড়ার অংশ বা কঠিন বাক্যের বাংলা অর্থ। ভাঁজ করা থাকে; শিক্ষার্থী আগে নিজে চেষ্টা করে তারপর খুলে মেলাবে। Student view-তেও দেখা যায়।
```

Rules:
- Put a **blank line between callouts**, otherwise they merge into one.
- A Bangla twin must come **directly after** its English callout (only a blank line between). Any type can have a twin: `[!board-bn]`, `[!answer-bn]` when the answer is an explanation, and so on. A callout without a twin shows in both languages.
- For long tutor prose outside callouts (handbook planning pages), wrap the two versions in language blocks. Blank lines inside are required so Markdown still works:

```md
<div class="t-bn" lang="bn">

বাংলা লেখা, সাধারণ Markdown সহ।

</div>
<div class="t-en">

The same text in English.

</div>
```

- `[!answer]`, `[!bn]` and `[!more]` become fold-out boxes. The checker warns when a `[!tutor]`, `[!tip]` or `[!more]` has no Bangla twin. Everything outside callouts is visible in both views, so questions and passages the student reads go outside tutor callouts.

## Words

Every word the lesson teaches lives once in the shared word list, `src/data/glossary/*.yaml` (one file per area, for example `course-week-1.yaml`, `unit-01.yaml`). A word must be in exactly one file; the build fails on a duplicate or a missing word. Search the folder before adding one.

```yaml
library: { bn: "গ্রন্থাগার", say: "লাইব্রেরি", pos: "noun", example: "We borrow books from the school library." }
look after: { bn: "দেখাশোনা করা", say: "লুক আফটার", pos: "phrasal verb", example: "Rafi looks after his little sister." }
```

- `bn`: the meaning in Bangla, short.
- `say`: how it sounds, in Bangla script, written the way a Bangladeshi child should say it (library: লাইব্রেরি, whisper: উইসপার, vegetable: ভেজিটেবল). Not the spelling, the sound.
- `pos`: noun, verb, adjective, adverb, preposition, phrase...
- `example`: one short original sentence.
- Always put every value in double quotes, as above. Without quotes a comma cuts the value short (the checker catches it).

In a lesson, a `words` block shows word cards (word, Listen button, sound, meaning, example):

````md
```words
library
borrow
```
````

Anywhere in the text, `[[library]]` makes the word tappable: a tap shows its meaning, sound and a Listen button. Use `[[borrow|borrowed]]` to show another form of a listed word. Inside a table, use only `[[word]]` (the `|` would split the cell).

## Self-checking exercises

Fenced code blocks with one of four types. One item per line. The build fails with a clear message if a line is malformed.

**fill**: `___` marks a blank. After ` = ` give the answers, `;` between blanks, `|` between accepted alternatives. Not case sensitive. A line with no `___` gets one input at the end.

````md
```fill
I have ___ apple. (a / an) = an
I saw ___ owl in ___ tree. = an ; a | the
Opposite of happy: = sad | unhappy
```
````

**choice**: options after ` = `, separated by `|`, correct one starts with `*`.

````md
```choice
Which word is a proper noun? = book | *Dhaka | river
```
````

**order**: write the lines in the correct order. The student sees them shuffled and moves them up and down.

````md
```order
First, choose a sunny place.
Dig a hole in the ground.
Finally, water it every day.
```
````

**rewrite**: strict check: capitals, punctuation and spelling must match one accepted answer exactly (extra spaces and curly quotes are forgiven). Use for punctuation and sentence-transformation tasks. Give several accepted answers with `|` when more than one is correct.

````md
```rewrite
my name is rima i live in dhaka = My name is Rima. I live in Dhaka.
```
````

Limit: an answer cannot contain ` = ` or `|`.

Always pair a self-checking block with a `> [!answer]` callout when the tutor needs to explain the answers (why, not only what).

## Style

- Plain words, short sentences. The tutor reads this on a phone, often mid-session.
- No em dashes; use a plain dash or a comma.
- Bangla meanings in Bangla script, standard Bangladeshi spelling (পানি, not জল).
- Original passages and examples only; never copy text from the textbook or guide books.
- Bangladeshi names, places and contexts (Rima, Rafi, Khulna, rickshaw, Pohela Boishakh).
- Tutor notes in Bangla: simple spoken Bangla a Bangla-medium tutor would use, English grammar terms kept in English where tutors use them (noun, verb, tense).
