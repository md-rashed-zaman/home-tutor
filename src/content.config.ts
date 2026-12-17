import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One file per teaching day. See AUTHORING.md.
const lessons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lessons' }),
  schema: z.object({
    day: z.number().int().positive(),
    title: z.string(),
    title_bn: z.string().optional(),
    summary: z.string(),
    summary_bn: z.string().optional(),
    unit: z.number().int().optional(),
    grammar: z.string().optional(),
  }),
});

// Reference pages for tutors: planning guides, grammar handbook, writing models.
const handbook = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/handbook' }),
  schema: z.object({
    title: z.string(),
    title_bn: z.string().optional(),
    summary: z.string(),
    summary_bn: z.string().optional(),
    section: z.enum(['plan', 'grammar', 'writing']),
    order: z.number(),
  }),
});

// The 1-month course: 16 sessions, 4 a week, not tied to the textbook. See docs/PLAN-bilingual-and-1-month-course.md.
const course = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/course' }),
  schema: z.object({
    session: z.number().int().min(1).max(16),
    week: z.number().int().min(1).max(4),
    title: z.string(),
    title_bn: z.string().optional(),
    summary: z.string(),
    summary_bn: z.string().optional(),
    grammar: z.string().optional(),
  }),
});

export const collections = { lessons, handbook, course };
