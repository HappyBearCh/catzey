/**
 * Cable-royalty distribution orders, published in the Federal Register, that
 * name a series, written to data/royalty-proceedings.json.
 *
 *   npx tsx scripts/import-royalty-proceedings.ts          # fetch and write
 *   npx tsx scripts/import-royalty-proceedings.ts --check  # fetch and report only
 *
 * Source: the Federal Register as published by GovInfo (collection FR), read
 * through the GovInfo API with an api.data.gov key in GOVINFO_API_KEY.
 *
 * How these were found. The Federal Register's full-text search was run for
 * every series title here, and for the names of anime and manga publishers
 * and licensors. Almost all hits are other things of the same name (a
 * "Vagabond" shrimping vessel, flood-elevation tables for a Beelzebub Road,
 * the "Naruto" of the monkey-selfie lawsuit, the copyright-restoration lists
 * already shown from scripts/import-restored-copyrights.ts). What is left is
 * two orders on how cable-retransmission royalties were divided among
 * copyright owners, both of which discuss Dragon Ball Z. Neither names
 * another series we have a page for.
 *
 * Kept verbatim: the order's title, docket and citation, and the sentence
 * quoted (GPO's typewriter quotes and [eacute] entity are printed as the
 * characters they stand for). The summary is ours.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'royalty-proceedings.json');
const CHECK = process.argv.includes('--check');
const KEY = process.env.GOVINFO_API_KEY;

const PICKS: {
  date: string;
  doc: string;
  slugs: string[];
  docket: string;
  quote: string;
  summary: string;
}[] = [
  {
    date: '2001-12-26',
    doc: '01-31607',
    slugs: ['dragon-ball'],
    docket: 'Docket No. 2000-2 CARP CD 93-97',
    quote:
      'The CARP determined that Fox Family Worldwide, not Funimation Productions, was the proper syndicator for Dragon Ball Z, and therefore IPG was not entitled to a distribution for this program.',
    summary:
      'In the dispute over the 1997 cable royalties, Independent Producers Group (IPG) claimed Dragon Ball Z for Funimation Productions. The arbitration panel (the CARP) found that Fox Family Worldwide, not Funimation, held the syndication rights, so the program’s share went to the other side, the Motion Picture Association of America’s claimants. The Librarian of Congress’s order recounts this before rejecting the panel’s reports and ordering a new proceeding.',
  },
  {
    date: '2013-10-30',
    doc: '2013-25453',
    slugs: ['dragon-ball'],
    docket: 'Docket No. 2008-2 CRB CD 2000-2003 (Phase II)',
    quote:
      'the MPAA-claimant programs (“Judge Joe Brown” and “Pokémon”) had substantially higher viewership levels than the IPG-claimant programs (“Animal Adventures” and “Dragon Ball Z”) which aired in the same time period',
    summary:
      'Dividing the 2000–2003 cable royalties, the Copyright Royalty Judges rejected IPG’s method of valuing programs by station and time of day, because it ignored how many people watched. One of their examples: a 4:30 p.m. airing of Dragon Ball Z on WPIX (2,898 viewing households by Nielsen’s count, July 30, 2001) and one of Pokémon in the same slot (10,888, February 5, 2001), which IPG’s method valued the same.',
  },
];

export interface RoyaltyProceeding {
  doc: string;
  slugs: string[];
  date: string;
  title: string;
  docket: string;
  citation: string;
  quote: string;
  summary: string;
  url: string;
}

/** GPO's plain-text conventions, printed as the characters they stand for. */
const clean = (s: string) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/``/g, '“')
    .replace(/''/g, '”')
    .replace(/\[eacute\]/g, 'é')
    .replace(/\s+/g, ' ');

async function get(url: string): Promise<string> {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
      if (!res.ok) throw new Error(`${res.status}`);
      return await res.text();
    } catch (e) {
      if (i >= 2) throw e;
    }
  }
}

async function main() {
  if (!KEY) throw new Error('GOVINFO_API_KEY is not set');
  const out: RoyaltyProceeding[] = [];
  for (const p of PICKS) {
    const pkg = `FR-${p.date}`;
    const text = clean(await get(`https://api.govinfo.gov/packages/${pkg}/granules/${p.doc}/htm?api_key=${KEY}`));
    if (!text.includes(p.quote)) throw new Error(`${p.doc}: quote not found`);
    if (!text.includes(p.docket)) throw new Error(`${p.doc}: docket not found`);
    for (const s of p.summary.match(/\d{1,3}(?:,\d{3})+/g) ?? [])
      if (!text.includes(s)) throw new Error(`${p.doc}: figure ${s} not in the order`);
    const meta = JSON.parse(await get(`https://api.govinfo.gov/packages/${pkg}/granules/${p.doc}/summary?api_key=${KEY}`));
    const vol = text.match(/Federal Register Volume (\d+)/)?.[1];
    const page = text.match(/\[Pages? (\d+)/)?.[1];
    if (!vol || !page) throw new Error(`${p.doc}: no citation`);
    const [y, m, d] = p.date.split('-');
    out.push({
      doc: p.doc,
      slugs: p.slugs,
      date: p.date,
      title: meta.title.trim(),
      docket: p.docket,
      citation: `${vol} FR ${page}`,
      quote: p.quote,
      summary: p.summary,
      url: `https://www.federalregister.gov/d/${p.doc}`,
    });
    console.log(`${y}-${m}-${d} ${p.doc} ${vol} FR ${page} ${meta.title.trim()} → ${p.slugs.join(', ')}`);
  }
  if (CHECK) return;
  const doc = { source: 'Federal Register, via GovInfo (U.S. Government Publishing Office)', retrieved: new Date().toISOString().slice(0, 10), orders: out };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
