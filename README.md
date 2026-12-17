# Home tutor resource

Lesson plans, a tutor handbook and self-checking exercises for teaching a Bangla-medium primary student at home. Bangla by default with an English switch, a Tutor/Student view, and light/dark mode. Today: Class 5 English (foundation track, a 1-month course, year lessons on NCTB *English For Today, Class 5* (2027), and a tutor handbook).

- `npm install`, then `npm run dev` (http://localhost:4321)
- `npm test` checks the exercise engine, the word list, the content and the old-URL redirects; `node scripts/check-content.mjs` checks every content page
- `npm run build` outputs a static site to `dist/` (Vercel: framework preset Astro; `vercel.json` redirects the old `/course/`, `/lessons/` and `/handbook/` addresses)
- Stack: Astro, React islands for the header controls, Tailwind CSS v4 and shadcn/ui (`components.json`, `src/components/ui/`)
- Structure: `src/data/catalog.ts` lists classes, subjects and tracks; content is in `src/content/<class>/<subject>/<track>/`. Adding content or a subject: see [AUTHORING.md](AUTHORING.md)
