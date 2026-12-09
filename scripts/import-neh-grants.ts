/**
 * Copy a hand-picked set of National Endowment for the Humanities grants —
 * federal money for work on manga, anime and the prints behind them — into
 * data/neh-grants.json.
 *
 *   npx tsx scripts/import-neh-grants.ts          # fetch and write
 *   npx tsx scripts/import-neh-grants.ts --check  # fetch and report only
 *
 * Source: NEH open data, the grant files the Endowment publishes by decade
 * (listed on data.gov, CC0, no key). Every grant since 1965 is in them.
 *
 * Selection is by grant number, below, after reading every grant whose title
 * or description mentions manga, anime, Tezuka, Japanese comics or animation,
 * Hokusai, ukiyo-e or woodblock prints; a second reading added Japanese
 * ghosts, film, theater and popular culture. "Manga" alone mostly finds
 * manganese. Grants are kept when they bear on a page this site has; the
 * rest — museum storage, conservation surveys — are left out.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'neh-grants.json');
const CHECK = process.argv.includes('--check');
const STORE = 'https://nehopendatastorage.blob.core.windows.net/nehopendata';

type Link = { kind: 'creator' | 'glossary' | 'collection' | 'learn'; slug: string };

/** Grant number → the pages on this site it bears on. */
const PICKS: Record<string, Link[]> = {
  'TD-277935-21': [
    { kind: 'creator', slug: 'osamu-tezuka' },
    { kind: 'learn', slug: 'osamu-tezuka-and-modern-manga' },
  ],
  'TR-300590-25': [
    { kind: 'creator', slug: 'osamu-tezuka' },
    { kind: 'learn', slug: 'osamu-tezuka-and-modern-manga' },
  ],
  'FA-50633-04': [{ kind: 'glossary', slug: 'otaku' }],
  // Japan's ghosts and monsters: Stephen Addiss's museum exhibition, and a
  // teaching fellowship for a course on them.
  'GM-22343-85': [
    { kind: 'glossary', slug: 'yurei' },
    { kind: 'glossary', slug: 'yokai' },
  ],
  'FW-50228-10': [
    { kind: 'glossary', slug: 'yokai' },
    { kind: 'glossary', slug: 'yurei' },
  ],
  'RT-20601-85': [{ kind: 'collection', slug: 'hokusai' }],
  'FEL-263245-19': [{ kind: 'collection', slug: 'actors-and-beauties' }],
  'FA-55577-10': [{ kind: 'collection', slug: 'more-floating-world' }],
};

export interface NehGrant {
  number: string;
  year: number;
  title: string;
  institution: string;
  place: string;
  program: string;
  /** Outright plus matching funds awarded, in dollars. */
  amount: number;
  director: string | null;
  /** The Endowment's own project description, when it published one. */
  description: string | null;
  links: Link[];
}

function parse(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let f = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          f += '"';
          i++;
        } else q = false;
      } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(f);
      f = '';
    } else if (c === '\n') {
      row.push(f.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      f = '';
    } else f += c;
  }
  if (f || row.length) {
    row.push(f);
    rows.push(row);
  }
  return rows;
}

/** Old grants are catalogued in capitals: "HOKUSAI'S PRINTS: A CATALOGUE RAISONNE [HPCR]". */
function tidyTitle(t: string): string {
  const s = t.replace(/\s*\[[A-Z]+\]\s*$/, '').trim();
  if (s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .replace(/(^|[\s:("-])([a-z])/g, (_, p, c) => p + c.toUpperCase())
    .replace(/\b(A|An|The|Of|And|In|On|To|For)\b(?!:)/g, (w, _m, i) => (i === 0 ? w : w.toLowerCase()))
    .replace(/'S\b/g, "'s")
    .replace(/: ([a-z])/g, (_, c: string) => `: ${c.toUpperCase()}`);
}

async function main() {
  const decades = ['1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'];
  const found = new Map<string, NehGrant>();
  for (const d of decades) {
    const res = await fetch(`${STORE}/NEH_Grants${d}.csv`);
    if (!res.ok) throw new Error(`NEH ${d}: HTTP ${res.status}`);
    const [head, ...rows] = parse(await res.text());
    const ix = (k: string) => head.indexOf(k);
    for (const r of rows) {
      const number = r[ix('AppNumber')];
      if (!PICKS[number]) continue;
      const desc = r[ix('ProjectDesc')].replace(/\s+/g, ' ').trim();
      const director = r[ix('Participants')].match(/^([^[;]+?)\s*\[Project Director\]/)?.[1]?.trim() ?? null;
      found.set(number, {
        number,
        year: Number(r[ix('YearAwarded')]),
        title: tidyTitle(r[ix('ProjectTitle')]),
        institution: r[ix('Institution')],
        place: [r[ix('InstCity')], r[ix('InstState')]].filter(Boolean).join(', '),
        program: r[ix('Program')],
        amount: Math.round(Number(r[ix('AwardOutright')]) + Number(r[ix('AwardMatching')])),
        director,
        description: desc && !/^no description$/i.test(desc) ? desc : null,
        links: PICKS[number],
      });
    }
  }

  const grants = [...found.values()].sort((a, b) => a.year - b.year || a.number.localeCompare(b.number));
  for (const g of grants) console.log(`${g.number.padEnd(15)} ${g.year} $${String(g.amount).padStart(7)} ${g.title} — ${g.director ?? '?'}`);
  const missing = Object.keys(PICKS).filter((n) => !found.has(n));
  console.log(`${grants.length} of ${Object.keys(PICKS).length} grants found; missing: ${missing.join(', ') || 'none'}`);
  if (missing.length) process.exit(1);

  if (!CHECK) {
    const payload = {
      source: 'National Endowment for the Humanities, open grant data (NEH_Grants by decade, via data.gov)',
      licence: 'CC0',
      retrieved: new Date().toISOString().slice(0, 10),
      grants,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
