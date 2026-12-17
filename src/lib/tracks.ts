// Reads a track's entries from the content collections, in teaching order, with bilingual labels.
import { getCollection } from 'astro:content';
import { allTracks, type Bi } from '@/data/catalog';

export const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);

export interface Item {
  id: string; // full entry id, also the progress key: class-5/english/course/session-03-am-is-are
  slug: string; // file name, the last URL segment
  href: string;
  label?: Bi; // "Session 3" / "Day 3"
  title: Bi;
  titleEn: string;
  titleBn?: string;
  summary: Bi;
  week?: number;
  section?: string;
  meta: string[]; // unit, grammar
  entry: any;
}

export type TrackRef = ReturnType<typeof allTracks>[number];

export async function itemsOf(t: TrackRef): Promise<Item[]> {
  const kind = t.track.kind;
  const all = (await getCollection(kind)).filter((e: any) => e.id.startsWith(`${t.key}/`));
  const items = all.map((e: any): Item => {
    const d = e.data;
    const slug = e.id.slice(t.key.length + 1);
    const n = kind === 'sessions' ? d.session : kind === 'lessons' ? d.day : undefined;
    if (kind === 'handbook' && !t.track.sections?.some((s) => s.id === d.section)) {
      throw new Error(`src/content/${e.id}.md: section "${d.section}" is not one of ${t.track.sections?.map((s) => s.id).join(', ')} (src/data/catalog.ts)`);
    }
    return {
      id: e.id,
      slug,
      href: `${t.href}${slug}/`,
      label: n === undefined ? undefined : kind === 'sessions' ? { bn: `সেশন ${bnNum(n)}`, en: `Session ${n}` } : { bn: `দিন ${bnNum(n)}`, en: `Day ${n}` },
      title: { bn: d.title_bn ?? d.title, en: d.title },
      titleEn: d.title,
      titleBn: d.title_bn,
      summary: { bn: d.summary_bn ?? d.summary, en: d.summary },
      week: d.week,
      section: d.section,
      meta: [d.unit ? `Unit ${d.unit}` : '', d.grammar ?? ''].filter(Boolean),
      entry: e,
    };
  });
  const order = (e: any) => e.data.session ?? e.data.day ?? e.data.order;
  return items.sort((a, b) => order(a.entry) - order(b.entry));
}
