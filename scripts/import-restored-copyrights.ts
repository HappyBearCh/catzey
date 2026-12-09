/**
 * Notices of intent to enforce restored U.S. copyrights in works tied to a
 * series, from the lists the Copyright Office published in the Federal
 * Register, written to data/restored-copyrights.json.
 *
 *   npx tsx scripts/import-restored-copyrights.ts          # fetch and write
 *   npx tsx scripts/import-restored-copyrights.ts --check  # fetch and report only
 *
 * Background. The Uruguay Round Agreements Act restored, on 1 January 1996,
 * U.S. copyright in certain foreign works that had been in the public domain
 * here. An owner who wanted to enforce a restored copyright against people
 * already using the work filed a Notice of Intent to Enforce with the
 * Copyright Office, which published the notices it processed in a series of
 * lists in the Federal Register (GovInfo holds twelve, 1996–2002).
 *
 * Source: GovInfo, Federal Register (FR collection), api.govinfo.gov, with
 * GOVINFO_API_KEY if set, otherwise the public DEMO_KEY.
 *
 * All twelve lists were read and searched for every series' English and
 * romanized titles and for Japanese studios, publishers and broadcasters as
 * filers. Five series have entries: Astro Boy (Tezuka Productions, and Mushi
 * Productions), Phoenix, Touch and Lupin III (films, filed by Toho with
 * others) and Dragon Ball (Toei Animation). Other hits were other works of
 * the same name (an H. G. Wells "Phoenix", a Freeman "Cat's eye", Hammer's
 * "Blood orange"), left out.
 *
 * Each pick names the filer as the list prints it and the entries quoted;
 * the script checks that each entry is listed under that filer and records
 * the Federal Register page it is on. The summary is ours.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'restored-copyrights.json');
const CHECK = process.argv.includes('--check');
const KEY = process.env.GOVINFO_API_KEY || 'DEMO_KEY';

const PICKS: {
  slug: string;
  pkg: string;
  doc: string;
  /** The filer heading's first line, as printed. */
  filer: string;
  /** Entries quoted, as printed under that filer. */
  entries: string[];
  summary: string;
  /** Every entry under the filer belongs to the series, so the count is shown. */
  all?: boolean;
}[] = [
  {
    slug: 'astro-boy',
    pkg: 'FR-1997-12-19',
    doc: '97-33232',
    filer: 'Tezuka Productions Company, Ltd.',
    entries: ['Tetsuwan atom (1952-1968).'],
    summary:
      'Tezuka Productions filed a notice to enforce its restored copyright in Tetsuwan Atom, listed with the years 1952–1968, the run of the manga.',
  },
  {
    slug: 'astro-boy',
    pkg: 'FR-1997-12-19',
    doc: '97-33232',
    filer: 'Mushi Productions Kabushiki Kaisha.',
    entries: ['Tetsuwan atom (1963-1966).'],
    summary:
      'Mushi Productions, the studio that made the first Astro Boy television anime, filed one for Tetsuwan Atom, listed with the years 1963–1966, the run of that series.',
  },
  {
    slug: 'phoenix',
    pkg: 'FR-1998-01-30',
    doc: '98-2262',
    filer: 'Toho Company, Ltd. & Tezuka Production.',
    entries: ['Hinotori 2772 ai no cosumo zoon.'],
    summary: 'Toho and Tezuka Production filed a notice for Phoenix 2772 (Hi no Tori 2772: Ai no Cosmozone), the 1980 animated film.',
  },
  {
    slug: 'touch',
    pkg: 'FR-1998-01-30',
    doc: '98-2262',
    filer: 'Toho Company, Ltd., Fuji Television, Asahi Tsushinsha.',
    entries: ['Touch sebango no nai ace.'],
    summary:
      'Toho, Fuji Television and Asahi Tsushinsha filed notices for the three animated Touch films; for the second and third, Shogakukan, the manga’s publisher, and O B Kikaku joined them.',
  },
  {
    slug: 'touch',
    pkg: 'FR-1998-01-30',
    doc: '98-2262',
    filer: 'Toho Company, Ltd., Fuji Television, Asahi Tsushinsha, Shogakukan & O B',
    entries: ['Touch 2 sayonara no okurimono.'],
    summary: '',
  },
  {
    slug: 'touch',
    pkg: 'FR-1998-01-30',
    doc: '98-2262',
    filer: 'Toho Company, Ltd., Fuji Television, Asahi Tsushinsha, Shogagukan, O.',
    entries: ['Touch 3 kimiga torisugita atoni.'],
    summary: '',
  },
  {
    slug: 'lupin-iii',
    pkg: 'FR-1998-01-30',
    doc: '98-2262',
    filer: 'Toho Company, Ltd., Nippon TV Hosomou, Yomiuri TV Hoso & Tokyo Movie',
    entries: ['Lupin Sansei Babylon no ogondensetsu.'],
    summary:
      'Toho, Nippon Television, Yomiuri Television and Tokyo Movie Shinsha filed a notice for Lupin III: Legend of the Gold of Babylon, the 1985 animated film.',
  },
  {
    slug: 'dragon-ball',
    pkg: 'FR-1996-08-30',
    doc: '96-22138',
    filer: 'Toei Animation Company, Ltd.',
    entries: [
      'Dragon ball--Shenron no densetsun.',
      'Dragon ball--Mashinjo no nemurihime.',
      'Dragon ball--makafushigi dai bouken.',
      'Bulma to son goku.',
    ],
    all: true,
    summary:
      'Toei Animation filed notices for {count} titles from the Dragon Ball anime: its first three films and episodes of the 1986 television series.',
  },
];

export interface RestoredCopyrightNotice {
  slug: string;
  /** The filer as the list prints it. */
  filer: string;
  /** The entries quoted, as printed. */
  entries: string[];
  /** How many of the filer's entries belong to the series: all of them when the pick says so, else those quoted. */
  count: number;
  /** Ours; empty for a notice that the previous one already describes. */
  summary: string;
  /** "Sixth list", from the notice's ACTION line. */
  list: string;
  date: string;
  /** "62 FR 66809". */
  citation: string;
  url: string;
}

async function get(url: string): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${url}?api_key=${KEY}`, { signal: AbortSignal.timeout(120_000) });
      if (res.ok) return res.text();
      if (res.status !== 429 && res.status < 500) throw new Error(`${url}: GovInfo answered ${res.status}`);
    } catch (e) {
      if (attempt === 2) throw e;
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`${url}: GovInfo did not answer`);
}

/** The entries printed under a filer heading, and the page each is on. */
function block(lines: string[], filer: string, firstPage: number): { heading: string; items: { entry: string; page: number }[] } {
  const at = lines.findIndex((l) => l.trim() === filer || l.trimEnd() === filer);
  if (at < 0) throw new Error(`filer not found: ${filer}`);
  let page = firstPage;
  for (let i = 0; i < at; i++) {
    const m = lines[i].match(/^\[\[Page (\d+)\]\]/);
    if (m) page = Number(m[1]);
  }
  // Two layouts: later lists indent entries under the filer; the early ones
  // print them flush, a blank line after the heading and another after them.
  const indented = lines.slice(at + 1, at + 4).some((l) => /^\s{4}\S/.test(l));
  let i = at + 1;
  // Skip a heading that runs onto a second line, or the blank after it.
  let heading = lines[at].trim();
  if (indented)
    while (i < lines.length && !/^\s{4}\S/.test(lines[i])) {
      if (lines[i].trim()) heading += ` ${lines[i].trim()}`;
      i++;
    }
  else while (i < lines.length && lines[i].trim() === '') i++;
  const out: { entry: string; page: number }[] = [];
  for (; i < lines.length; i++) {
    const l = lines[i];
    const m = l.match(/^\[\[Page (\d+)\]\]/);
    if (m) {
      page = Number(m[1]);
      continue;
    }
    if (indented) {
      if (l.trim() === '') continue;
      if (!/^\s/.test(l)) break;
    } else if (l.trim() === '') break;
    out.push({ entry: l.trim(), page });
  }
  return { heading, items: out };
}

async function main() {
  const out: RestoredCopyrightNotice[] = [];
  const docs = new Map<string, string>();
  for (const p of PICKS) {
    const key = `${p.pkg}/${p.doc}`;
    if (!docs.has(key)) docs.set(key, await get(`https://api.govinfo.gov/packages/${p.pkg}/granules/${p.doc}/htm`));
    const html = docs.get(key)!;
    const text = html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\0/g, '');
    const head = text.match(/Federal Register Volume (\d+), Number \d+ \(\w+, (\w+ \d+, \d{4})\)/);
    const pages = text.match(/\[Pages (\d+)-\d+\]/);
    const list = text.match(/Publication of (\w+) List of Notices/);
    if (!head || !pages || !list) throw new Error(`${key}: header not as expected`);
    const lines = text.split('\n');
    const { heading, items: entries } = block(lines, p.filer, Number(pages[1]));
    for (const e of p.entries)
      if (!entries.some((x) => x.entry === e)) throw new Error(`${key}: "${e}" not listed under ${p.filer}`);
    const page = entries.find((x) => x.entry === p.entries[0])!.page;
    out.push({
      slug: p.slug,
      filer: heading,
      entries: p.entries,
      count: p.all ? entries.length : p.entries.length,
      summary: p.summary.replace('{count}', String(entries.length)),
      list: `${list[1]} list`,
      date: new Date(`${head[2]} UTC`).toISOString().slice(0, 10),
      citation: `${head[1]} FR ${page}`,
      url: `https://www.govinfo.gov/app/details/${p.pkg}/${p.doc}`,
    });
    console.log(`${p.slug.padEnd(12)} ${head[1]} FR ${page}  ${entries.length} entries under ${heading}`);
  }
  if (CHECK) return;
  const doc = {
    source: 'GovInfo, Federal Register (FR): Copyright Office lists of Notices of Intent to Enforce restored copyrights',
    retrieved: new Date().toISOString().slice(0, 10),
    notices: out,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
