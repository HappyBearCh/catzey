/**
 * Federal court records in which a manga publisher pursues infringement,
 * from GovInfo's "United States Courts Opinions" collection, written to
 * data/court-records.json.
 *
 *   npx tsx scripts/import-court-records.ts          # fetch and write
 *   npx tsx scripts/import-court-records.ts --check  # fetch and report only
 *
 * Source: GovInfo (U.S. Government Publishing Office), api.govinfo.gov. The
 * API takes an api.data.gov key; GOVINFO_API_KEY is used if set, otherwise
 * the public DEMO_KEY.
 *
 * GovInfo was searched for court records whose title names a manga or anime
 * publisher (Shueisha, Kodansha, Shogakukan, VIZ Media, Kadokawa, Yen Press,
 * Tokyopop, Toei Animation, Crunchyroll, Funimation and others; 29 records).
 * Kept: Shueisha's applications for discovery about infringement, which bear
 * on scanlation. Left out: patent suits against streaming services, a
 * lawsuit against VIZ's former law firm, a VIZ suit against defendants named
 * only on a sealed schedule (the docket does not say what was sold), and
 * anime-only cases.
 *
 * What the court published is kept verbatim: the case title, the date and
 * the docket line. `gloss` is ours: what the procedure is, in a sentence.
 * The filings themselves were not read, and they do not say here which
 * sites were concerned.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'court-records.json');
const CHECK = process.argv.includes('--check');
const KEY = process.env.GOVINFO_API_KEY || 'DEMO_KEY';

type Link = { kind: 'learn' | 'glossary'; slug: string };

const SCANLATION: Link[] = [
  { kind: 'glossary', slug: 'scanlation' },
  { kind: 'learn', slug: 'scanlation-how-it-works-and-why-it-is-contested' },
];

const COURTS: Record<string, string> = {
  cand: 'U.S. District Court, Northern District of California',
};

const PICKS: { granule: string; expect: string; gloss: string; links: Link[] }[] = [
  {
    granule: 'USCOURTS-cand-5_21-mc-80255-0',
    expect: 'Shueisha',
    gloss:
      'Section 1782 of Title 28 of the U.S. Code lets a party to proceedings abroad ask an American court to order evidence from people in the United States.',
    links: SCANLATION,
  },
  {
    granule: 'USCOURTS-cand-3_22-mc-80273-0',
    expect: 'Shueisha Inc. et al v. PayPal',
    gloss: 'A second Section 1782 request, this one naming PayPal.',
    links: SCANLATION,
  },
  {
    granule: 'USCOURTS-cand-5_24-mc-80263-0',
    expect: 'Shueisha',
    gloss: 'A third application for evidence to use abroad.',
    links: SCANLATION,
  },
  {
    granule: 'USCOURTS-cand-4_25-mc-80147-0',
    expect: 'Shueisha Inc. v. DMCA Subpoena to Cloudflare',
    gloss:
      'A DMCA subpoena asks a service provider to identify someone a copyright owner says is infringing. This one was served on Cloudflare; an anonymous John Doe is a party to it, as movant.',
    links: SCANLATION,
  },
];

export interface CourtRecord {
  id: string;
  title: string;
  date: string;
  court: string;
  caseNumber: string;
  docket: string;
  gloss: string;
  url: string;
  links: Link[];
}

/** The docket line, without the electronic-filing boilerplate some carry. */
const cleanDocket = (s: string) =>
  s
    .replace(/^.*?\(NEF\)/, '')
    .replace(/Any non-CM\/ECF.*$/, '')
    .replace(/\s*\([a-z0-9]+,? COURT STAFF\)/i, '')
    .replace(/\s*\(Filed on [\d/]+\)/, '')
    .trim();

async function get(url: string) {
  const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}api_key=${KEY}`);
  if (!res.ok) throw new Error(`GovInfo answered ${res.status} for ${url}`);
  return res;
}

async function main() {
  const out: CourtRecord[] = [];
  for (const p of PICKS) {
    const pkg = p.granule.replace(/-\d+$/, '');
    const s = await (await get(`https://api.govinfo.gov/packages/${pkg}/granules/${p.granule}/summary`)).json();
    if (!String(s.title).includes(p.expect)) throw new Error(`${p.granule}: title is now "${s.title}"`);
    // USCOURTS-cand-5_21-mc-80255 → court "cand", case 5:21-mc-80255
    const [, code, num] = pkg.match(/^USCOURTS-([a-z0-9]+)-(\d+)_(.+)$/) ?? [];
    if (!code) throw new Error(`${p.granule}: unexpected package id`);
    const caseNumber = `${num}:${pkg.split('_').slice(1).join('_')}`;
    const court = COURTS[code];
    if (!court) throw new Error(`${p.granule}: no court name for ${code}`);
    const docket = cleanDocket(String(s.docketText ?? ''));
    if (!docket) throw new Error(`${p.granule}: no docket text`);
    out.push({
      id: p.granule,
      title: s.title,
      date: s.dateIssued,
      court,
      caseNumber,
      docket,
      gloss: p.gloss,
      url: `https://www.govinfo.gov/app/details/${pkg}/${p.granule}`,
      links: p.links,
    });
    console.log(`${s.dateIssued} ${caseNumber} ${s.title}\n    ${docket}`);
  }
  out.sort((a, b) => a.date.localeCompare(b.date));
  if (CHECK) return;
  const doc = {
    source: 'GovInfo, U.S. Government Publishing Office: United States Courts Opinions',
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
