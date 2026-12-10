/**
 * State Department notices, in the Federal Register, that objects lent from
 * abroad for an exhibition of Japanese prints and paintings are culturally
 * significant, written to data/exhibition-notices.json.
 *
 *   npx tsx scripts/import-exhibition-notices.ts          # fetch and write
 *   npx tsx scripts/import-exhibition-notices.ts --check  # fetch and report only
 *
 * Source: the Federal Register as published by GovInfo (collection FR), read
 * with an api.data.gov key in GOVINFO_API_KEY.
 *
 * Under 22 U.S.C. 2459 a lender's objects are protected from seizure while on
 * show in the United States once the State Department has determined they
 * are culturally significant and their display is in the national interest,
 * and the determination is published. The Federal Register's search was run,
 * within State Department documents, for manga, anime, ukiyo-e and the
 * painters our collection groups name. Four notices name an exhibition of
 * them: three of Hokusai, one of Utamaro. (The other hits are lists of gifts
 * to federal employees.)
 *
 * Kept verbatim and checked against the notice: the exhibition's title, the
 * venue and, where the notice gives them, the dates.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'exhibition-notices.json');
const CHECK = process.argv.includes('--check');
const KEY = process.env.GOVINFO_API_KEY;

const PICKS: { date: string; doc: string; group: string; exhibition: string; venue: string; dates?: string }[] = [
  {
    date: '2006-02-09',
    doc: 'E6-1790',
    group: 'hokusai',
    exhibition: 'Hokusai',
    venue: 'the Arthur M. Sackler Gallery of the Smithsonian Institution',
    dates: 'from on or about March 4, 2006, until on or about May 14, 2006',
  },
  {
    date: '2017-03-17',
    doc: '2017-05314',
    group: 'actors-and-beauties',
    exhibition: 'Inventing Utamaro: A Japanese Masterpiece Rediscovered',
    venue: 'the Arthur M. Sackler Gallery, Smithsonian Institution, Washington, District of Columbia',
    dates: 'from on or about April 8, 2017, until on or about July 9, 2017',
  },
  {
    date: '2023-10-10',
    doc: '2023-22360',
    group: 'hokusai',
    exhibition: 'Beyond the Great Wave: Works by Hokusai from the British Museum',
    venue: 'the Bowers Museum, Santa Ana, California',
  },
  {
    date: '2025-04-30',
    doc: '2025-07462',
    group: 'hokusai',
    exhibition: 'Hokusai & Ukiyo-e, The Floating World, Artworks from the Chissone Collection',
    venue: 'the College of DuPage, Cleve Carney Museum of Art, Glen Ellyn, Illinois',
  },
];

export interface ExhibitionNotice {
  doc: string;
  group: string;
  date: string;
  exhibition: string;
  venue: string;
  dates: string | null;
  citation: string;
  url: string;
}

const clean = (s: string) =>
  s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/``/g, '“').replace(/''/g, '”').replace(/\s+/g, ' ');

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
  const out: ExhibitionNotice[] = [];
  for (const p of PICKS) {
    const text = clean(await get(`https://api.govinfo.gov/packages/FR-${p.date}/granules/${p.doc}/htm?api_key=${KEY}`));
    for (const part of [`“${p.exhibition}`, p.venue, p.dates ?? ''])
      if (!text.includes(part)) throw new Error(`${p.doc}: "${part}" not in the notice`);
    const vol = text.match(/Federal Register Volume (\d+)/)?.[1];
    const page = text.match(/\[Pages? (\d+)/)?.[1];
    if (!vol || !page) throw new Error(`${p.doc}: no citation`);
    out.push({
      doc: p.doc,
      group: p.group,
      date: p.date,
      exhibition: p.exhibition,
      venue: p.venue.replace(/^the /, ''),
      dates: p.dates ?? null,
      citation: `${vol} FR ${page}`,
      url: `https://www.federalregister.gov/d/${p.doc}`,
    });
    console.log(`${p.date} ${p.doc} ${vol} FR ${page} ${p.exhibition} → ${p.group}`);
  }
  if (CHECK) return;
  const doc = { source: 'Federal Register, via GovInfo (U.S. Government Publishing Office)', retrieved: new Date().toISOString().slice(0, 10), notices: out };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
