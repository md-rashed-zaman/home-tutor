# Plan v2: foundation track, lighter notes, new design, many subjects

Decided with Rashed on 2026-12-18.

## 1. Who the student is now

- Starting Class 5 soon, Bangla medium.
- Still unsure of some letters: mixes b/d/p/q, small letters are shaky, cannot read most words.
- Goal: go from the very basics to the Class 5 track as fast as is safe.

## 2. The path

| Stage | Sessions (4 a week) | Goal by the end |
|---|---|---|
| Foundation | 16 (about 4 weeks) | Knows all letters and their sounds, blends short words, reads and writes simple sentences |
| 1-month course | 16 (about 4 weeks) | Present and past tense, short texts, letter and form (already built) |
| Year lessons | follows the textbook | Class 5 track with the NCTB textbook |

Foundation outline:

- Week 1: letters and sounds. Capital and small letters, a-z sounds, b/d/p/q, writing letters on lines.
- Week 2: blending. Short vowels a e i o u, three-letter words (cat, pen, sit), first sight words (I, a, the, is, my, it).
- Week 3: more sounds. sh, ch, th, ck, magic e (cake, bike), plurals with s, reading two-line texts.
- Week 4: first sentences. This is..., I am..., I have..., I can..., reading a 4-5 sentence text, a short check, then hand over to the 1-month course.

Each session keeps the 90-minute frame but with short blocks, a game and a break, because she is a beginner.

## 3. Tutor notes

- Each step: 2-4 short lines in Bangla. What to do, what to say.
- Extra ideas go in one folded "more help" box per step, closed by default.
- Answers stay folded.
- No essays. A tutor should read a whole step in 15 seconds.

## 4. Design

- Real shadcn/ui with React islands inside Astro, Tailwind CSS.
- Neutral grey palette, one calm accent, thin borders, generous spacing.
- Light and dark mode, following the device by default, with a toggle.
- Bangla default with the English toggle, Tutor and Student view, as now.

## 5. Many classes and subjects later

- URLs: `/class-5/english/foundation/...`, `/class-5/english/course/...`, `/class-5/english/lessons/...`, `/class-5/english/handbook/...`.
- One catalog file lists classes, their subjects and each subject's tracks. Adding "Class 5 Maths" means a catalog entry plus a content folder, no new page code.
- Home page lists the classes and subjects. Only Class 5 English has content for now.
