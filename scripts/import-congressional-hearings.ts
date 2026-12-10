/**
 * Passages in printed congressional hearings that name a series, written to
 * data/congressional-hearings.json.
 *
 *   npx tsx scripts/import-congressional-hearings.ts          # fetch and write
 *   npx tsx scripts/import-congressional-hearings.ts --check  # fetch and report only
 *
 * Source: GovInfo, collection CHRG (Congressional Hearings), read with an
 * api.data.gov key in GOVINFO_API_KEY.
 *
 * How these were found. GovInfo's full-text search of the hearings was run
 * for every series title distinctive enough to search (not "Monster", "Real"
 * or "Touch"), and every hit was read. Nearly all are other things: the
 * phrase "slam dunk", the word "berserk", a "fairy tale" adoption. Two name a
 * series as the series: a 2003 exchange about Yu-Gi-Oh in a hearing on the
 * youth anti-drug media campaign, and a 2016 letter, read into a hearing on
 * children abducted to Japan, that mentions the children's Doraemon comics.
 * The witness who read the letter is not named here.
 *
 * Kept verbatim and checked against the transcript: the hearing's title,
 * committee and serial number, and each quotation. The summary is ours.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'congressional-hearings.json');
const CHECK = process.argv.includes('--check');
const KEY = process.env.GOVINFO_API_KEY;

const PICKS: { pkg: string; slug: string; title: string; committee: string; serial: string; summary: string; quotes: string[] }[] = [
  {
    pkg: 'CHRG-108hhrg87450',
    slug: 'yu-gi-oh',
    title: 'ONDCP Reauthorization: The National Youth Anti-Drug Media Campaign',
    committee: 'SUBCOMMITTEE ON CRIMINAL JUSTICE, DRUG POLICY AND HUMAN RESOURCES',
    serial: 'Serial No. 108-17',
    summary:
      'At a House hearing on the National Youth Anti-Drug Media Campaign, Representative Bell asked how long the campaign’s research on what children think stays current, by way of a seven-year-old at home who had moved from Pokémon to Yu-Gi-Oh. The president of the Partnership for a Drug Free America answered that the Partnership has to keep gathering data and making new advertising.',
    quotes: [
      'We started with Pokemon and now we are on to YuGiOh.',
      'Pokemon is so over.',
      'the characters with YuGiOh are much more difficult',
    ],
  },
  {
    pkg: 'CHRG-114hhrg20751',
    slug: 'doraemon',
    title: 'Hope Deferred: Securing Enforcement of the Goldman Act to Return Abducted American Children',
    committee: 'SUBCOMMITTEE ON AFRICA, GLOBAL HEALTH, GLOBAL HUMAN RIGHTS, AND INTERNATIONAL ORGANIZATIONS',
    serial: 'Serial No. 114-223',
    summary:
      'At a House hearing on enforcing the law meant to return American children abducted abroad, a father whose children had been taken to Japan read a letter to them describing their rooms as they had left them — among the things kept, the Doraemon comics on the bookshelf.',
    quotes: ['the bookshelf that holds all the Doraemon comic books you\'ve read several times'],
  },
];

export interface HearingPassage {
  pkg: string;
  slug: string;
  date: string;
  title: string;
  committee: string;
  serial: string;
  summary: string;
  quotes: string[];
  url: string;
}

const flat = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ');

async function get(url: string): Promise<string> {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (!res.ok) throw new Error(`${res.status}`);
      return await res.text();
    } catch (e) {
      if (i >= 2) throw e;
    }
  }
}

const titleCase = (s: string) =>
  s.toLowerCase().replace(/(^|[\s:—-])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(Of|The|And|To|On|For|In|A)\b(?!$)/g, (w, _1, i) => (i === 0 ? w : w.toLowerCase()));

async function main() {
  if (!KEY) throw new Error('GOVINFO_API_KEY is not set');
  const out: HearingPassage[] = [];
  for (const p of PICKS) {
    const text = flat(await get(`https://api.govinfo.gov/packages/${p.pkg}/htm?api_key=${KEY}`));
    for (const q of [...p.quotes, p.committee, p.serial, p.title.toUpperCase()]) if (!text.includes(q)) throw new Error(`${p.pkg}: "${q}" not found`);
    const meta = JSON.parse(await get(`https://api.govinfo.gov/packages/${p.pkg}/summary?api_key=${KEY}`));
    out.push({
      pkg: p.pkg,
      slug: p.slug,
      date: (meta.heldDates?.[0] ?? meta.dateIssued) as string,
      title: p.title,
      committee: titleCase(p.committee),
      serial: p.serial,
      summary: p.summary,
      quotes: p.quotes,
      url: `https://www.govinfo.gov/app/details/${p.pkg}`,
    });
    console.log(`${out.at(-1)!.date} ${p.pkg} ${out.at(-1)!.title} → ${p.slug}`);
  }
  if (CHECK) return;
  const doc = { source: 'GovInfo, Congressional Hearings (CHRG)', retrieved: new Date().toISOString().slice(0, 10), hearings: out };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
