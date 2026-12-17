// What the site teaches: classes -> subjects -> tracks. Pages and routes are generated from this
// file plus the content folders, so a new subject is a catalog entry and a folder of Markdown files:
//   src/content/<class>/<subject>/<track>/*.md   ->   /<class>/<subject>/<track>/<file>/
// See AUTHORING.md, "Classes, subjects and tracks".

export type Bi = { bn: string; en: string };
// sessions: numbered sessions grouped by week (front matter: session, week)
// lessons: one file per teaching day (front matter: day)
// handbook: reference pages grouped into sections (front matter: section, order)
export type TrackKind = 'sessions' | 'lessons' | 'handbook';

export interface Track {
  id: string; // folder name and URL segment
  kind: TrackKind;
  name: Bi;
  blurb: Bi; // one line, shown on cards
  intro?: Bi; // a short paragraph at the top of the track page
  goals?: Bi[]; // "by the end she can"
  rules?: Bi[]; // tutor-only planning rules
  rhythm?: [string, string, number][]; // [bn, en, minutes] for the 90-minute session
  weeks?: Bi[]; // sessions: week 1, 2, ... titles
  sections?: (Bi & { id: string })[]; // handbook: section ids used in front matter
  path?: boolean; // part of the subject's learning path (shown as steps, counts for "Next to teach")
}

export interface Subject { id: string; name: Bi; blurb: Bi; tracks: Track[] }
export interface ClassLevel { id: string; name: Bi; subjects: Subject[] }

export const catalog: ClassLevel[] = [
  {
    id: 'class-5',
    name: { bn: 'পঞ্চম শ্রেণি', en: 'Class 5' },
    subjects: [
      {
        id: 'english',
        name: { bn: 'ইংরেজি', en: 'English' },
        blurb: {
          bn: 'অক্ষর আর ধ্বনি থেকে শুরু করে NCTB-র English For Today, Class 5 পর্যন্ত, ধাপে ধাপে।',
          en: 'From letters and sounds up to NCTB English For Today, Class 5, step by step.',
        },
        tracks: [
          {
            id: 'foundation',
            kind: 'sessions',
            path: true,
            name: { bn: 'ভিত্তি', en: 'Foundation' },
            blurb: {
              bn: '১৬টি সেশন: অক্ষর, ধ্বনি, ছোট শব্দ পড়া আর প্রথম বাক্য।',
              en: '16 sessions: letters, sounds, blending short words and first sentences.',
            },
            intro: {
              bn: '১৬টি সেশন, সপ্তাহে ৪টি, প্রতিটি ৯০ মিনিট, ছোট ছোট অংশে, মাঝে খেলা আর বিরতি। যে এখনো কিছু অক্ষর গুলিয়ে ফেলে, তার জন্য।',
              en: '16 sessions, 4 a week, 90 minutes each, in short blocks with a game and a break. For a beginner who still mixes up some letters.',
            },
            goals: [
              { bn: 'সব অক্ষর (বড় আর ছোট হাতের) আর তাদের ধ্বনি জানবে; b, d, p, q গুলিয়ে ফেলবে না।', en: 'Knows every letter, capital and small, and its sound; no more b/d/p/q mix-ups.' },
              { bn: 'cat, pen, sit-এর মতো তিন অক্ষরের শব্দ ধ্বনি মিলিয়ে পড়তে পারবে।', en: 'Blends three-letter words like cat, pen and sit.' },
              { bn: 'sh, ch, th, ck আর magic e (cake, bike) চিনবে।', en: 'Reads sh, ch, th, ck and magic e (cake, bike).' },
              { bn: 'This is..., I am..., I have..., I can... দিয়ে সহজ বাক্য পড়বে আর লিখবে।', en: 'Reads and writes simple sentences with This is..., I am..., I have..., I can...' },
            ],
            weeks: [
              { bn: 'অক্ষর আর ধ্বনি', en: 'Letters and sounds' },
              { bn: 'ধ্বনি মিলিয়ে পড়া', en: 'Blending' },
              { bn: 'আরও ধ্বনি', en: 'More sounds' },
              { bn: 'প্রথম বাক্য', en: 'First sentences' },
            ],
          },
          {
            id: 'course',
            kind: 'sessions',
            path: true,
            name: { bn: '১ মাসের কোর্স', en: '1-month course' },
            blurb: {
              bn: '১৬টি সেশন, সপ্তাহে ৪টি: কথা বলা, পড়া আর লেখায় মাস শেষে চোখে পড়ার মতো উন্নতি।',
              en: '16 sessions, 4 a week: visible progress in speaking, reading and writing in one month.',
            },
            intro: {
              bn: '১৬টি সেশন, সপ্তাহে ৪টি, প্রতিটি ৯০ মিনিট। পাঠ্যবইয়ের উপর নির্ভর নয়: দৈনন্দিন বিষয় দিয়ে কথা বলা, পড়া আর লেখা শেখানো হয়, যাতে এক মাসে পরিষ্কার উন্নতি দেখা যায়, কিন্তু চাপ না পড়ে।',
              en: '16 sessions, 4 a week, 90 minutes each. Not tied to the textbook: everyday topics for speaking, reading and writing, so there is clear progress in one month without overload.',
            },
            goals: [
              { bn: 'নিজের, পরিবারের, স্কুলের আর নিজের দিনের কথা পূর্ণ বাক্যে বলতে পারবে।', en: 'Introduces herself and talks about her family, school and day in full sentences.' },
              { bn: 'আগে না দেখা ছোট একটি লেখা পড়ে প্রশ্নের উত্তর দিতে পারবে।', en: 'Reads a short unseen passage and answers questions on it.' },
              { bn: 'প্রায় ১২০টি দৈনন্দিন শব্দ বানানসহ জানবে।', en: 'Knows about 120 everyday words, with spelling.' },
              { bn: 'বড় হাতের অক্ষর ও দাঁড়ি, a/an, he/she-এর পরে s, আর ২০টি ক্রিয়ার past form ঠিকভাবে লিখবে।', en: 'Uses capitals and full stops, a/an, he/she + s, and the past simple of 20 common verbs.' },
              { bn: 'নিজে নিজে ৮ বাক্যের একটি অনুচ্ছেদ আর ছোট একটি চিঠি লিখতে পারবে।', en: 'Writes an 8-sentence paragraph and a short letter on her own.' },
            ],
            rules: [
              { bn: 'প্রতি সেশনে সর্বোচ্চ একটি নতুন গ্রামার বিষয়; আগের দুই সেশনের বিষয় আবার চর্চা হবে।', en: 'At most one new grammar point per session; every session practises the last two again.' },
              { bn: 'প্রতি সেশনে ৬-৮টি নতুন শব্দ, এর বেশি নয়।', en: '6-8 new words per session, no more.' },
              { bn: 'হোমওয়ার্ক ১৫ মিনিটের বেশি নয়।', en: 'Homework takes 15 minutes at most.' },
              { bn: 'সেশন ১২ আর ১৬ শুধু রিভিশন, নতুন কিছু নেই।', en: 'Sessions 12 and 16 are review only, nothing new.' },
              { bn: 'সেশন ১ আর ১৬-এর পরীক্ষা একই ধরনের, তাই উন্নতি সংখ্যায় দেখা যায়।', en: 'The checks in sessions 1 and 16 use the same format, so the progress shows as a number.' },
            ],
            rhythm: [
              ['কথা বলা দিয়ে শুরু', 'Speaking warm-up', 10],
              ['শব্দ আর উচ্চারণ', 'Words and pronunciation', 10],
              ['নতুন লেখা পড়া', 'Unseen reading', 20],
              ['গ্রামার', 'Grammar', 20],
              ['লেখা', 'Writing', 20],
              ['শেষ কথা আর হোমওয়ার্ক', 'Wrap up and homework', 10],
            ],
            weeks: [
              { bn: 'আমি আর আমার পরিবার', en: 'Me and my family' },
              { bn: 'আমার স্কুল আর আমার দিন', en: 'My school and my day' },
              { bn: 'গল্প আর গতকাল', en: 'Stories and yesterday' },
              { bn: 'সত্যিকারের লেখা', en: 'Writing for real' },
            ],
          },
          {
            id: 'lessons',
            kind: 'lessons',
            path: true,
            name: { bn: 'সারা বছরের পাঠ', en: 'Year lessons' },
            blurb: {
              bn: 'NCTB-র English For Today, Class 5 অনুযায়ী প্রতিদিনের পাঠ।',
              en: 'Daily lessons built on NCTB English For Today, Class 5.',
            },
            intro: {
              bn: 'NCTB-র English For Today, Class 5 (২০টি ইউনিট, ২০২৭) অনুযায়ী প্রতিদিনের পাঠ। প্রতিটি দিনে আছে কী বলবেন, বোর্ডে কী লিখবেন, শিক্ষার্থী নিজে মিলিয়ে দেখতে পারে এমন অনুশীলন, উত্তর আর হোমওয়ার্ক। পাঠ্যবই একটি অংশ মাত্র; বাকি সময় কথা বলা, শব্দ, নতুন লেখা পড়া, গ্রামার আর লেখা।',
              en: 'Daily lessons built on NCTB English For Today, Class 5 (20 units, 2027). Each day has what to say, what to write on the board, exercises the student can check herself, answers, and homework. The textbook is one part; the rest is speaking, words, unseen reading, grammar and writing.',
            },
            rhythm: [
              ['কথা বলা আর হোমওয়ার্ক দেখা', 'Speaking warm-up and homework', 10],
              ['আজকের শব্দ আর উচ্চারণ', 'Words and pronunciation', 10],
              ['পাঠ্যবই', 'Textbook unit', 15],
              ['নতুন লেখা পড়া (বইয়ের বাইরে)', 'Unseen reading', 10],
              ['গ্রামার', 'Grammar', 20],
              ['লেখা', 'Writing', 15],
              ['শেষ কথা আর হোমওয়ার্ক', 'Wrap up and homework', 10],
            ],
          },
          {
            id: 'handbook',
            kind: 'handbook',
            name: { bn: 'শিক্ষকের হ্যান্ডবুক', en: 'Tutor handbook' },
            blurb: {
              bn: 'প্রতিটি গ্রামার বিষয় কীভাবে বোঝাবেন, লেখার নমুনা উত্তর, আর সারা বছরের পরিকল্পনা।',
              en: 'How to explain each grammar point, model answers for writing tasks, and the year plan.',
            },
            intro: {
              bn: 'পাঠ প্রস্তুতির জন্য: প্রতিটি গ্রামার বিষয় কীভাবে বোঝাবেন, প্রতিটি লেখার কাজের নমুনা উত্তর, আর সারা বছরের পরিকল্পনা।',
              en: 'Reference pages for preparing lessons: how to explain each grammar point, model answers for every writing task, and the year plan.',
            },
            sections: [
              { id: 'plan', bn: 'পরিকল্পনা', en: 'Planning' },
              { id: 'grammar', bn: 'গ্রামার হ্যান্ডবুক', en: 'Grammar handbook' },
              { id: 'writing', bn: 'লেখার নমুনা', en: 'Writing models' },
            ],
          },
        ],
      },
    ],
  },
];

export const trackKey = (c: ClassLevel, s: Subject, t: Track) => `${c.id}/${s.id}/${t.id}`;

// Every (class, subject, track) with its URL base, in catalog order.
export const allTracks = () =>
  catalog.flatMap((c) => c.subjects.flatMap((s) => s.tracks.map((t) => ({ cls: c, subject: s, track: t, key: trackKey(c, s, t), href: `/${trackKey(c, s, t)}/` }))));

// Content folder globs for one kind, used by src/content.config.ts.
export const globsFor = (kind: TrackKind) => allTracks().filter((x) => x.track.kind === kind).map((x) => `${x.key}/*.md`);
