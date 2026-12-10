/**
 * Passages of the Congressional Record that name a series here, written to
 * data/congressional-record.json.
 *
 *   npx tsx scripts/import-congressional-record.ts          # fetch and write
 *   npx tsx scripts/import-congressional-record.ts --check  # fetch and report only
 *
 * Source: GovInfo (U.S. Government Publishing Office), collection CREC. The
 * API takes an api.data.gov key; GOVINFO_API_KEY is used if set, otherwise
 * the public DEMO_KEY.
 *
 * The Record was searched for "manga" and "anime" (nine granules each), and
 * every hit read. The manga hits are other words: La Manga, a place in New
 * Mexico land bills and a cattle association; a surname in a list of
 * military nominations; a Chamorro word in a tribute from Guam. The anime
 * hits are mostly tributes that mention a constituent's or a school's
 * anime hobby or club, and a 2023 debate that recalls the 2021 censure. The
 * one that names a series is the House's debate of 17 November 2021 on
 * censuring Representative Paul Gosar, kept here.
 *
 * Each pick is a granule. The script fetches its text and checks that every
 * phrase in `quotes` occurs in it verbatim (spacing aside), so the panel
 * quotes only what the Record prints. `summary` is ours, held to what the
 * quoted text states.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'congressional-record.json');
const CHECK = process.argv.includes('--check');
const KEY = process.env.GOVINFO_API_KEY || 'DEMO_KEY';

const PICKS: {
  /** The granule shown; quotes may also come from the `also` granules. */
  granule: string;
  also: string[];
  slug: string;
  summary: string;
  quotes: string[];
}[] = [
  {
    granule: 'CREC-2021-11-17-pt1-PgH6336',
    also: ['CREC-2021-11-17-pt1-PgH6329-4'],
    slug: 'attack-on-titan',
    summary:
      'The House debated and adopted H. Res. 789, censuring Representative Paul Gosar, 223 votes to 207. A letter from members of the House, entered into the Record during the debate, says he had shared a video on Twitter in which his face and those of other Republican members were edited into the opening credits of Attack on Titan.',
    quotes: [
      'edited into the opening credits of the Netflix anime series Attack on Titan',
      'those of several other Republican Members',
      'yeas 223, nays 207',
      'So the resolution was agreed to.',
    ],
  },
  {
    granule: 'CREC-2006-12-05-pt1-PgS11184',
    also: [],
    slug: 'yu-gi-oh',
    summary:
      'Senator Mark Dayton of Minnesota honored Trailview School in Mora, Minnesota, ahead of its Award for Excellence in Education. Among the after-school programs the tribute lists, all suggested by the students, is a club for the Yu-Gi-Oh card game.',
    quotes: [
      'Mr. DAYTON. Mr. President, today I honor Trailview School, in Mora, MN',
      "Trailview School's afterschool programs were all suggested by the students",
      'chess club, Yu-Gi-Oh card club, quilt making',
    ],
  },
];

export interface CongressionalRecordPassage {
  granule: string;
  slug: string;
  date: string;
  title: string;
  /** "Volume 167, Issue 200, page H6336", from the Record. */
  citation: string;
  summary: string;
  quotes: string[];
  url: string;
}

const flat = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\[\[Page H\d+\]\]/g, ' ')
    .replace(/\s+/g, ' ');

async function get(url: string): Promise<Response> {
  // The summary endpoint can take half a minute; retry rather than hang.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}api_key=${KEY}`, { signal: AbortSignal.timeout(90_000) });
      if (res.ok) return res;
      if (res.status !== 429 && res.status < 500) throw new Error(`${url}: GovInfo answered ${res.status}`);
    } catch (e) {
      if (attempt === 2) throw e;
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`${url}: GovInfo did not answer`);
}

async function main() {
  const out: CongressionalRecordPassage[] = [];
  for (const p of PICKS) {
    const pkg = p.granule.split('-pt')[0];
    const base = `https://api.govinfo.gov/packages/${pkg}/granules/${p.granule}`;
    const summary = await (await get(`${base}/summary`)).json();
    const html = await (await get(`${base}/htm`)).text();
    const vi = html.match(/Congressional Record,? Volume (\d+) Issue (\d+)/);
    const pages = p.granule.match(/Pg([HSE]\d+)/)?.[1];
    let text = flat(html);
    for (const g of p.also)
      text += flat(await (await get(`https://api.govinfo.gov/packages/${g.split('-pt')[0]}/granules/${g}/htm`)).text());
    for (const q of p.quotes) if (!text.includes(q)) throw new Error(`${p.granule}: "${q}" not found`);
    out.push({
      granule: p.granule,
      slug: p.slug,
      date: summary.dateIssued,
      title: summary.title,
      citation: [vi && `Volume ${vi[1]}, Issue ${vi[2]}`, pages && `page ${pages}`].filter(Boolean).join(', '),
      summary: p.summary,
      quotes: p.quotes,
      url: `https://www.govinfo.gov/app/details/${pkg}/${p.granule}`,
    });
    console.log(`${summary.dateIssued} ${summary.title} → ${p.slug}`);
  }
  if (CHECK) return;
  const doc = {
    source: 'GovInfo, Congressional Record (CREC)',
    retrieved: new Date().toISOString().slice(0, 10),
    passages: out,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
