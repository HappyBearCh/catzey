/**
 * U.S. Copyright Office records for manga series, written to
 * data/copyright-records.json.
 *
 *   npx tsx scripts/import-copyright-records.ts          # fetch and write
 *   npx tsx scripts/import-copyright-records.ts --check  # fetch and report only
 *
 * Source: the Copyright Office's Copyright Public Records System,
 * api.publicrecords.copyright.gov (public and keyless).
 *
 * The records were found by searching creators' names and series titles and
 * reading the results by hand, because the name search is loose (a search
 * for "Hiroyuki Takei" returns a paper on bacteriorhodopsin). Each pick is
 * a record number; the script fetches it and checks its title against
 * `expect`. For some picks it also counts the records filed alongside: the
 * same title registered the same day (`sameDay`), or the years a serial
 * registration covers (`serial`).
 *
 * Everything shown is the Office's own text: number, date, type of work,
 * title and claimant, copied as recorded, misspellings included.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'copyright-records.json');
const CHECK = process.argv.includes('--check');
const API = 'https://api.publicrecords.copyright.gov/search_service_external/simple_search_dsl';

interface Pick {
  slug: string;
  number: string;
  expect: string;
  /** Count records found by this title search, on the same date, whose title includes `expect`. */
  sameDay?: string;
  /** A serial registration: list the years filed under the number. */
  serial?: boolean;
}

const PICKS: Pick[] = [
  { slug: 'astro-boy', number: 'TX0005150294', expect: 'Tetsuwan atomu =Astro boy', sameDay: 'Tetsuwan atomu' },
  { slug: 'barefoot-gen', number: 'CSN0025493', expect: 'Gen of Hiroshima', serial: true },
  { slug: 'akira', number: 'CSN0078520', expect: 'Akira /by Katsuhiro Otomo', serial: true },
  { slug: 'parasyte', number: 'V3447D233', expect: 'Kiseiju :a.k.a. Parasyte' },
  { slug: 'parasyte', number: 'TX0005952350', expect: 'Parasyte :bk. 8' },
  { slug: 'parasyte', number: 'TX0006909217', expect: 'PARASYTE. [Published', sameDay: 'Parasyte' },
  { slug: 'sailor-moon', number: 'TX0005003823', expect: 'Sailor Moon :A scout is born' },
  { slug: 'sailor-moon', number: 'TX0005958633', expect: 'Sailor Moon :[vol.] 5' },
  { slug: 'dragon-ball', number: 'TX0006030168', expect: 'Dragon ball :vol. 1' },
  { slug: 'ghost-in-the-shell', number: 'CSN0148629', expect: 'Ghost in the shell 2', serial: true },
  { slug: 'berserk', number: 'VA0001260184', expect: 'Berserk :vol. 3' },
  { slug: 'planetes', number: 'TX0005961754', expect: 'Planetes :vol. 1' },
  { slug: 'mushishi', number: 'VA0001698189', expect: 'MUSHISHI 1' },
  { slug: 'nodame-cantabile', number: 'TX0006848485', expect: 'NODAME CANTABILE I' },
  { slug: 'lone-wolf-and-cub', number: 'TX0007424140', expect: 'Lone Wolf and Cub: In These Small Hands' },
  { slug: 'pluto', number: 'V3608D475', expect: 'Pluto /by Naoki Urasawa' },
  { slug: 'golgo-13', number: 'VA0001819607', expect: 'GOLGO 13 No. 162' },
  {
    slug: 'fist-of-the-north-star',
    number: 'VA0001917153',
    expect: 'Fist of the North Star, Vol.',
    sameDay: 'Fist of the North Star',
  },
  { slug: 'death-note', number: 'VA0001931368', expect: 'DEATH NOTE: vol.1' },
  // Second pass: early English editions from Dark Horse and Tokyopop.
  { slug: 'ah-my-goddess', number: 'CSN0117630', expect: 'Oh My Goddess!', serial: true },
  { slug: 'blade-of-the-immortal', number: 'CSN0116396', expect: 'Blade of the Immortal', serial: true },
  { slug: 'blade-of-the-immortal', number: 'VA0000834061', expect: 'Blade of the immortal :no. 5' },
  { slug: 'love-hina', number: 'TX0005638619', expect: 'Love Hina :vol. 3' },
  { slug: 'magic-knight-rayearth', number: 'TX0005952371', expect: 'Magic knight Rayearth :2' },
  { slug: 'cardcaptor-sakura', number: 'TXu000992857', expect: 'Cardcaptor Sakura :ser. 4' },
  { slug: 'marmalade-boy', number: 'TX0005926907', expect: 'Marmalade Boy :1' },
  { slug: 'paradise-kiss', number: 'TX0005926913', expect: 'Paradise kiss :1' },
  { slug: 'initial-d', number: 'TX0005984168', expect: 'Initial D :vol. 2' },
  { slug: 'rave-master', number: 'TX0005966285', expect: 'Rave master :vol. 1' },
  { slug: 'cyborg-009', number: 'TX0005828466', expect: 'Cyborg 009 :vol. 1' },
  // Third pass: series begun 1995-2011.
  { slug: 'chobits', number: 'TX0005926909', expect: 'Chobits :[vol. 1]' },
  { slug: 'negima', number: 'TX0007055867', expect: 'NEGIMA! 6 [by Ken Akamatsu' },
  { slug: 'black-butler', number: 'TX0007166434', expect: 'Black Butler, Vol. 1' },
  { slug: 'xxxholic', number: 'V15040D373', expect: 'XXXHOLIC ;GRAPHIC NOVEL' },
];

interface Hit {
  copyright_number_for_display: string;
  representative_date: string;
  title_concatenated?: string;
  type_of_record: string;
  type_of_work_to_english?: string;
  claimants_list?: { claimant_full_name: string }[];
  public_records_id: string;
}

export interface CopyrightRecord {
  slug: string;
  number: string;
  date: string;
  /** For serial registrations: the years filed under the number. */
  years: number[] | null;
  kind: string;
  title: string;
  claimants: string | null;
  /** How many records of the same title were made that day, this one included. */
  sameDay: number | null;
  url: string;
}

async function search(query: string, field: 'keyword' | 'title'): Promise<Hit[]> {
  const url = `${API}?page_number=1&query=${encodeURIComponent(query)}&field_type=${field}&records_per_page=100&sort_field=representative_date&sort_order=asc&model=`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url);
    if (res.ok) return ((await res.json()).data ?? []).map((x: { hit?: Hit }) => x.hit ?? x);
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw new Error(`Copyright Office search failed for ${query}`);
}

/** Collapse spaces; drop a closing comma, and a closing period unless it ends "Ltd." or "Inc.". */
const tidy = (s: string) =>
  s
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/,$/, '')
    .replace(/(?<!\b(?:Ltd|Inc|Co|Corp))\s*\.$/, '');

async function main() {
  const out: CopyrightRecord[] = [];
  for (const p of PICKS) {
    const hits = (await search(p.number, 'keyword')).filter((h) => h.copyright_number_for_display === p.number);
    const h = hits.filter((x) => (x.title_concatenated ?? '').includes(p.expect)).sort((a, b) =>
      a.representative_date.localeCompare(b.representative_date),
    )[0];
    if (!h) throw new Error(`${p.number}: no record titled "${p.expect}"`);
    let sameDay: number | null = null;
    if (p.sameDay) {
      const day = (await search(p.sameDay, 'title')).filter(
        (x) => x.representative_date === h.representative_date && (x.title_concatenated ?? '').includes(p.expect),
      );
      sameDay = new Set(day.map((x) => x.copyright_number_for_display)).size;
    }
    const years = p.serial
      ? [...new Set(hits.map((x) => Number(x.representative_date.slice(0, 4))))].sort((a, b) => a - b)
      : null;
    const claimants = (h.claimants_list ?? []).map((c) => tidy(c.claimant_full_name)).filter(Boolean);
    out.push({
      slug: p.slug,
      number: p.number,
      date: h.representative_date,
      years,
      kind: h.type_of_record === 'recordation' ? 'Recorded document' : h.type_of_work_to_english ?? 'Registration',
      title: tidy(h.title_concatenated ?? ''),
      claimants: claimants.length ? claimants.join('; ') : null,
      sameDay,
      url: `https://publicrecords.copyright.gov/detailed-record/${h.public_records_id}`,
    });
    console.log(
      `${p.slug.padEnd(24)} ${h.representative_date} ${p.number.padEnd(13)} ${tidy(h.title_concatenated ?? '').slice(0, 50)}` +
        (sameDay ? `  [${sameDay} that day]` : '') +
        (years ? `  [${years.join(',')}]` : ''),
    );
    await new Promise((r) => setTimeout(r, 300));
  }
  if (CHECK) return;
  const doc = {
    source: 'U.S. Copyright Office, Copyright Public Records System',
    retrieved: new Date().toISOString().slice(0, 10),
    records: out,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
