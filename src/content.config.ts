import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { globsFor } from './data/catalog';

// One collection per track kind; the folders come from src/data/catalog.ts.
// Entry ids keep the path, e.g. "class-5/english/course/session-03-am-is-are". See AUTHORING.md.
const from = (kind: Parameters<typeof globsFor>[0]) => glob({ pattern: globsFor(kind), base: './src/content' });
const text = { title: z.string(), title_bn: z.string().optional(), summary: z.string(), summary_bn: z.string().optional() };

// Year lessons: one file per teaching day.
const lessons = defineCollection({
  loader: from('lessons'),
  schema: z.object({ ...text, day: z.number().int().positive(), unit: z.number().int().optional(), grammar: z.string().optional() }),
});

// Numbered sessions, 4 a week: the 1-month course and the foundation track.
const sessions = defineCollection({
  loader: from('sessions'),
  schema: z.object({ ...text, session: z.number().int().min(1).max(16), week: z.number().int().min(1).max(4), grammar: z.string().optional() }),
});

// Reference pages for tutors; section ids are listed per track in the catalog.
const handbook = defineCollection({
  loader: from('handbook'),
  schema: z.object({ ...text, section: z.string(), order: z.number() }),
});

export const collections = { lessons, sessions, handbook };
