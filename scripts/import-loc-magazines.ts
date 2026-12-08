/**
 * Record how the Library of Congress files the manga magazines this site has
 * glossary entries for — the magazine itself, its editorial department, and
 * the paperback line its series are collected in — in data/loc-magazines.json.
 *
 *   npx tsx scripts/import-loc-magazines.ts          # fetch and write
 *   npx tsx scripts/import-loc-magazines.ts --check  # fetch and report only
 *
 * Source: id.loc.gov, public and keyless. The records are picked by hand,
 * below, after reading their citations: a search for "Shōnen sandē" finds
 * only the paperback lines, because American libraries buy the collected
 * volumes, not the weekly magazine. For each record this keeps the day it was
 * made, the library that made it, and the book the cataloguer made it from —
 * linked to the series page when that book is one of our series.
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'loc-magazines.json');
const CHECK = process.argv.includes('--check');
const MADS = 'http://www.loc.gov/mads/rdf/v1#';
const RI = 'http://id.loc.gov/ontologies/RecordInfo#';

/** `organization`: a glossary entry that is a body, not a magazine — a theatre company, a fair's organizers, a museum. */
type Role = 'magazine' | 'department' | 'line' | 'organization';

const PICKS: Record<string, { lccn: string; role: Role }[]> = {
  'weekly-shonen-jump': [
    { lccn: 'nr95028041', role: 'magazine' },
    { lccn: 'no2025038712', role: 'department' },
    { lccn: 'no2023051007', role: 'department' },
    { lccn: 'nr98006112', role: 'line' },
  ],
  'shonen-jump-plus': [{ lccn: 'no2022140554', role: 'line' }],
  'weekly-shonen-magazine': [
    { lccn: 'no2009187825', role: 'magazine' },
    { lccn: 'n2007056774', role: 'department' },
    { lccn: 'no2023069925', role: 'line' },
  ],
  'weekly-shonen-sunday': [{ lccn: 'nr98012769', role: 'line' }],
  'weekly-shonen-champion': [{ lccn: 'no2024042865', role: 'line' }],
  'monthly-afternoon': [
    { lccn: 'no2004037256', role: 'line' },
    { lccn: 'no2015002680', role: 'line' },
  ],
  morning: [{ lccn: 'nr99006777', role: 'line' }],
  'big-comic-spirits': [{ lccn: 'nr98039117', role: 'line' }],
  ribon: [{ lccn: 'nr98007340', role: 'line' }],
  margaret: [{ lccn: 'nr91004546', role: 'line' }],
  'monthly-gfantasy': [{ lccn: 'no2026036844', role: 'line' }],
  garo: [
    { lccn: 'no2024001012', role: 'magazine' },
    { lccn: 'no2021074501', role: 'department' },
  ],
  // Organizations with glossary entries, filed the same way.
  takarazuka: [{ lccn: 'n82010728', role: 'organization' }],
  comiket: [{ lccn: 'nr98038301', role: 'organization' }],
  'tokiwa-so': [{ lccn: 'no2022000836', role: 'organization' }],
};

/**
 * The Library's romanization of a Japanese title our series list only in
 * katakana: ドクタースランプ is "Dokutā Suranpu" in its catalogue.
 */
const ROMANIZED: Record<string, string[]> = {
  'dr-slump': ['Dokutā Suranpu'],
  'black-jack': ['Burakku jakku'],
};

/** Organization codes the vocabulary resolves wrongly or not at all. */
const ORG_OVERRIDES: Record<string, string | null> = { dlcj: 'United States, Library of Congress' };

export interface LocMagazineRecord {
  lccn: string;
  uri: string;
  role: Role;
  heading: string;
  /** The heading in Japanese script, when the record gives one. */
  native: string | null;
  created: string | null;
  /** The library that made the record, as the Library's vocabulary names it. */
  madeBy: string | null;
  isLoc: boolean;
  /** The first source the cataloguer cited: usually the book in hand. */
  citedFrom: string | null;
  /** That book, when it is one of this site's series. */
  citedSeries: string | null;
}

type Node = Record<string, { '@value'?: string; '@id'?: string }[]> & { '@id': string };

async function getJson<T>(url: string): Promise<T | null> {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return (await res.json()) as T;
      if (res.status === 404) return null;
    } catch {
      // dropped connection; retried
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw new Error(`id.loc.gov failed: ${url}`);
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const orgCache = new Map<string, string | null>();
async function orgName(code: string): Promise<string | null> {
  if (code in ORG_OVERRIDES) return ORG_OVERRIDES[code];
  if (!orgCache.has(code)) {
    const nodes = await getJson<Node[]>(`https://id.loc.gov/vocabulary/organizations/${code}.json`);
    const me = nodes?.find((n) => n['@id'].endsWith(`/organizations/${code}`));
    orgCache.set(code, me?.[`${MADS}authoritativeLabel`]?.[0]?.['@value'] ?? null);
  }
  return orgCache.get(code)!;
}

async function main() {
  const works = JSON.parse(fs.readFileSync(path.join(DATA, 'works.json'), 'utf8')) as {
    slug: string;
    title: string;
    altTitles: string[];
  }[];
  const titles = works.flatMap((w) =>
    [w.title, ...w.altTitles, ...(ROMANIZED[w.slug] ?? [])]
      .map(fold)
      .filter((t) => t.length >= 5)
      .map((t) => ({ slug: w.slug, t })),
  );

  const out: Record<string, LocMagazineRecord[]> = {};
  for (const [slug, picks] of Object.entries(PICKS)) {
    out[slug] = [];
    for (const p of picks) {
      const nodes = await getJson<Node[]>(`https://id.loc.gov/authorities/names/${p.lccn}.json`);
      if (!nodes) throw new Error(`No record ${p.lccn}`);
      const me = nodes.find((n) => n['@id'].endsWith(`/names/${p.lccn}`));
      const labels = (me?.[`${MADS}authoritativeLabel`] ?? []).map((l) => l['@value'] ?? '');
      const heading = labels.find((l) => /[a-z]/i.test(l)) ?? p.lccn;
      const native = labels.find((l) => /[぀-ヿ㐀-鿿]/.test(l)) ?? null;
      const made = nodes.find((n) => n[`${RI}recordStatus`]?.[0]?.['@value'] === 'new');
      const code = made?.[`${RI}recordContentSource`]?.[0]?.['@id']?.split('/').pop() ?? null;
      // The record's first citation is the book the cataloguer had in hand.
      const citedFrom =
        nodes
          .flatMap((n) => (n[`${MADS}citationSource`] ?? []).map((c) => c['@value'] ?? ''))
          .find((c) => c && !/^(OCLC|NDL|Wikipedia|LC database|Information from)/i.test(c))
          ?.replace(/\s*:\s*$/, '') ?? null;
      const cited = citedFrom ? fold(citedFrom) : '';
      const citedSeries = titles.find((t) => cited.startsWith(t.t) || cited.includes(t.t))?.slug ?? null;
      out[slug].push({
        lccn: p.lccn,
        uri: `https://id.loc.gov/authorities/names/${p.lccn}`,
        role: p.role,
        heading,
        native,
        created: made?.[`${RI}recordChangeDate`]?.[0]?.['@value']?.slice(0, 10) ?? null,
        madeBy: code ? await orgName(code) : null,
        isLoc: !!code?.startsWith('dlc'),
        citedFrom,
        citedSeries,
      });
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  for (const [slug, recs] of Object.entries(out)) {
    console.log(slug);
    for (const r of recs)
      console.log(`  ${r.role.padEnd(10)} ${r.heading.padEnd(42)} ${r.created ?? '—'} ${(r.madeBy ?? '?').slice(0, 30).padEnd(30)} ← ${r.citedFrom ?? '—'} ${r.citedSeries ? `[${r.citedSeries}]` : ''}`);
  }

  if (!CHECK) {
    const payload = {
      source: 'Library of Congress Name Authority File, magazine, department and series records (id.loc.gov)',
      retrieved: new Date().toISOString().slice(0, 10),
      magazines: out,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
