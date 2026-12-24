/**
 * Check data/readings.json, the note written for each entry's numbers.
 *
 *   npx tsx scripts/check-readings.ts
 *
 * Every entry must have a note; every figure a note quotes must come from that
 * entry's own title, counts, dates or text; a title word quoted with a number
 * must carry its real sum; and no two notes may share a run of six words.
 * Exits 1 on any failure.
 */
import fs from 'fs';
import { titleNumbers } from '@/lib/number-groups';
import { reduce } from '@/lib/numerology';
import { workFigures } from '@/lib/work-numbers';
import { readName, readTitleStrokes, findJapaneseTitle } from '@/lib/strokes';
import { stripReading } from '@/lib/numerologize';
import { getAllGuides } from '@/lib/guides';
import { getAllStandaloneGuides } from '@/lib/standalone-guides';

type Row = Record<string, any>;
const load = (f: string): Row[] => JSON.parse(fs.readFileSync(`data/${f}.json`, 'utf8'));
const notes: Record<string, Record<string, string>> = JSON.parse(fs.readFileSync('data/readings.json', 'utf8'));
const FILES: [string, string, string][] = [
  ['works', 'title', 'body'], ['creators', 'name', 'body'], ['glossary', 'term', 'body'],
  ['learn', 'title', 'body'], ['articles', 'title', 'content'], ['series', 'title', 'description'],
  ['guides', 'title', 'body'], ['startGuides', 'title', 'body'],
];
// Where a figure sits is a fixed term, like a chart axis, so it does not count as phrasing.
const TERMS = /\b(?:in|and) the (?:vowels|consonants)\b|\bvowels and consonants\b|\bstrokes of the japanese title\b|\bcore of the strokes\b/g;
const words = (s: string) => s.toLowerCase().replace(TERMS, ' ').replace(/[^\p{L}\p{N}'\s]/gu, ' ').split(/\s+/).filter(Boolean);
const problems: string[] = [];
const runs = new Map<string, string>();
let total = 0;

for (const [file, titleKey, bodyKey] of FILES) {
  const rows: Row[] = file === 'guides' ? getAllGuides() : file === 'startGuides' ? getAllStandaloneGuides() : load(file);
  const slugs = new Set(rows.map((r) => r.slug));
  for (const slug of Object.keys(notes[file] ?? {})) if (!slugs.has(slug)) problems.push(`${file}/${slug}: no such entry`);
  for (const row of rows) {
    const id = `${file}/${row.slug}`;
    const note = notes[file]?.[row.slug];
    if (!note) { problems.push(`${id}: no note`); continue; }
    total++;
    const n = titleNumbers(row[titleKey]);
    const allowed = new Set<number>();
    // A figure, and each step on the way to its reduction.
    const allow = (v: number) => {
      allowed.add(v);
      for (let x = v; x > 9; ) { x = [...String(x)].reduce((a, d) => a + Number(d), 0); allowed.add(x); }
      allowed.add(reduce(v));
    };
    [n.raw, n.heart, n.personality, ...n.words.map((w) => w.sum)].forEach(allow);
    if (file === 'works') {
      workFigures(row as never).forEach((f) => allow(f.raw));
      const jp = findJapaneseTitle(row.altTitles);
      const strokes = jp ? readTitleStrokes(jp) : null;
      if (strokes) allow(strokes.total);
    }
    if (file === 'creators') {
      const name = readName(String(row.nativeName ?? ''));
      if (name) { allow(name.jinkaku); allow(name.soukaku); }
    }
    const text = `${row[titleKey]} ${stripReading(row[bodyKey] ?? '')} ${JSON.stringify(row.faq ?? '')} ${row.synopsisSource ?? row.bioSource ?? row.shortDefSource ?? row.summarySource ?? row.excerptSource ?? ''}`.replace(/<[^>]+>/g, ' ');
    for (const m of text.matchAll(/\d[\d,]*/g)) allowed.add(Number(m[0].replace(/,/g, '')));
    for (const m of note.matchAll(/\d[\d,]*/g)) {
      const v = Number(m[0].replace(/,/g, ''));
      if (!allowed.has(v)) problems.push(`${id}: ${m[0]} is not a figure of this entry — "${note.slice(Math.max(0, m.index! - 40), m.index! + 20)}"`);
    }
    if (!new RegExp(`\\b${n.value}s?\\b`).test(note)) problems.push(`${id}: never mentions its number, ${n.value}`);
    // "Love weighs 18", "Scan, at 24", "Boys 16"
    if (n.words.length > 1) for (const w of n.words) {
      if (w.word.length < 3 || /^(the|and|for|with)$/i.test(w.word)) continue;
      const name = w.word.replace(/[^\p{L}\p{N}]/gu, '.');
      const near = note.match(new RegExp(`(?<![\\p{L}\\p{N}])${name}(?![\\p{L}\\p{N}]),?(?: (?:weighs|is|at|has|carries|takes|holds|brings|gives|comes to|is worth|accounts for))* (\\d+)(?!\\d)(?! to \\d)`, 'u'));
      if (near && Number(near[1]) !== w.sum) problems.push(`${id}: ${w.word} is ${w.sum}, note says ${near[1]}`);
    }
    // "the 11 in the vowels", "consonants of 22", "the vowels hold 33"
    for (const [part, value] of [['vowels', n.heart], ['consonants', n.personality]] as const) {
      const after = [...note.matchAll(new RegExp(`(\\d+)s? (?:in|below in|on) (?:the|its|his|her|both) ${part}`, 'g'))];
      const before = [...note.matchAll(new RegExp(`(?<!and )${part} (?:(?:hold|holds|carry|give|gives|at|of|make|reach|land on|keep|alone make|are|is|come to|agree on|tie at|a|an|full|on|both) )*(\\d+)`, 'g'))];
      const pair = note.match(/vowels and consonants, (\d+) and (\d+)/);
      if (pair && (Number(pair[1]) !== n.heart || Number(pair[2]) !== n.personality)) problems.push(`${id}: vowels ${n.heart}, consonants ${n.personality}, note says "${pair[0]}"`);
      for (const m of [...after, ...before]) if (Number(m[1]) !== value) problems.push(`${id}: ${part} give ${value}, note says "${m[0]}"`);
    }
    if (file === 'creators') {
      const name = readName(String(row.nativeName ?? ''));
      if (/stroke|\bcore\b/.test(note)) {
        if (!name) problems.push(`${id}: quotes strokes but the name has no stroke reading`);
        else for (const m of note.matchAll(/core (?:of|is|of the strokes is|of his strokes is|of her strokes is)(?: just)? (\d+)|(\d+) core strokes|(\d+)(?: strokes)? at the core/g)) {
          const v = Number(m[1] ?? m[2] ?? m[3]);
          if (v !== name.jinkaku && v !== reduce(name.jinkaku)) problems.push(`${id}: core is ${name.jinkaku}, note says "${m[0]}"`);
        }
      }
    }
    const ws = words(note);
    if (ws.length < 18 || ws.length > 70) problems.push(`${id}: ${ws.length} words`);
    for (let i = 0; i + 6 <= ws.length; i++) {
      const run = ws.slice(i, i + 6).join(' ');
      const other = runs.get(run);
      if (other && other !== id) problems.push(`${id}: shares "${run}" with ${other}`);
      runs.set(run, id);
    }
  }
}
console.log(`${total} notes checked, ${problems.length} problems`);
problems.forEach((p) => console.log(p));
process.exit(problems.length ? 1 : 0);
