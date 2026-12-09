/**
 * Record the awards Wikidata says each series won, and write them to
 * data/wikidata-awards.json.
 *
 *   npx tsx scripts/import-wikidata-awards.ts          # fetch and write
 *   npx tsx scripts/import-wikidata-awards.ts --check  # fetch and report only
 *
 * Source: the Wikidata Query Service, public and keyless; Wikidata is CC0.
 * Its "award received" property (P166), on manga items, with the year from
 * the statement's "point in time" qualifier (P585) where one is given.
 *
 *   - A Wikidata manga item is matched to a series here by the same rule as
 *     scripts/import-wikidata-characters.ts: one of its titles equals one of
 *     the series' titles AND one of its authors shares a name with one of the
 *     series' creators.
 *   - Wikidata's coverage is partial — a few dozen Kodansha Manga Award
 *     winners, fewer of the others — so this is what Wikidata records, not a
 *     list of everything a series won. The pages say so.
 *   - Only statements that cite a reference are kept. Unreferenced ones
 *     include at least one nomination entered as a win.
 *   - Creators are matched too: a Wikidata person whose occupation is manga
 *     artist (P106 = Q191633) and whose English or Japanese label equals a
 *     creator's name or native name here.
 *   - An award with a glossary entry here is linked to it (AWARD_ENTRIES).
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'wikidata-awards.json');
const CHECK = process.argv.includes('--check');
const ENDPOINT = 'https://query.wikidata.org/sparql';

/** Wikidata award item → the glossary entry for it. */
const AWARD_ENTRIES: Record<string, string> = {
  Q39174: 'kodansha-manga-award',
  Q836736: 'shogakukan-manga-award',
  Q2071714: 'manga-taisho',
  Q1336528: 'tezuka-osamu-cultural-prize',
  Q11266651: 'kono-manga-ga-sugoi',
  // Publishers' prizes for new artists: Shueisha's Tezuka and Akatsuka
  // awards, Kodansha's Nakayoshi newcomer award.
  Q2621589: 'manga-newcomer-award',
  Q254870: 'manga-newcomer-award',
  Q11274130: 'manga-newcomer-award',
};

const QUERY = `SELECT ?w ?wLabel ?ja ?authLabel ?a ?aLabel ?year ?ref WHERE {
  ?w wdt:P31/wdt:P279* wd:Q21198342 ; p:P166 ?st .
  ?st ps:P166 ?a .
  OPTIONAL { ?st pq:P585 ?t . BIND(YEAR(?t) AS ?year) }
  OPTIONAL { ?st prov:wasDerivedFrom ?ref }
  OPTIONAL { ?w wdt:P1476 ?ja }
  OPTIONAL { ?w wdt:P50 ?auth }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

const PEOPLE_QUERY = `SELECT ?p ?pLabel ?ja ?a ?aLabel ?year ?ref WHERE {
  ?p wdt:P106 wd:Q191633 ; p:P166 ?st .
  ?st ps:P166 ?a .
  OPTIONAL { ?st pq:P585 ?t . BIND(YEAR(?t) AS ?year) }
  OPTIONAL { ?st prov:wasDerivedFrom ?ref }
  OPTIONAL { ?p rdfs:label ?ja . FILTER(LANG(?ja) = "ja") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

async function sparql(query: string): Promise<Binding[]> {
  const res = await fetch(`${ENDPOINT}?query=${encodeURIComponent(query)}`, {
    headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'catzye-data-import/1.0' },
  });
  if (!res.ok) throw new Error(`Wikidata answered ${res.status}`);
  return (await res.json()).results.bindings;
}

/** Dated statements make an undated one for the same award redundant; sort by year. */
function tidyAwards(pool: Iterable<WikidataAward>): WikidataAward[] {
  const all = [...pool];
  return all
    .filter((a) => a.year !== null || !all.some((b) => b.qid === a.qid && b.year !== null))
    .sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.label.localeCompare(b.label));
}

interface WorkRow {
  slug: string;
  title: string;
  altTitles: string[];
  creatorSlugs: string[];
}
interface CreatorRow {
  slug: string;
  name: string;
  nativeName?: string | null;
}
interface Binding {
  [k: string]: { value: string } | undefined;
}

export interface WikidataAward {
  /** The award's Wikidata item. */
  qid: string;
  label: string;
  year: number | null;
  /** The glossary entry for the award, when there is one. */
  entry: string | null;
}
export interface WikidataSeriesAwards {
  /** The Wikidata item for the manga. */
  qid: string;
  awards: WikidataAward[];
}

const fold = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9぀-ヿ㐀-鿿]/g, '');
const words = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9぀-ヿ㐀-鿿]+/)
    .filter((w) => w.length > 1);
const qid = (uri: string) => uri.split('/').pop()!;

async function main() {
  const works: WorkRow[] = JSON.parse(fs.readFileSync(path.join(DATA, 'works.json'), 'utf8'));
  const creators: CreatorRow[] = JSON.parse(fs.readFileSync(path.join(DATA, 'creators.json'), 'utf8'));
  const glossary = new Set((JSON.parse(fs.readFileSync(path.join(DATA, 'glossary.json'), 'utf8')) as { slug: string }[]).map((g) => g.slug));
  for (const slug of Object.values(AWARD_ENTRIES)) if (!glossary.has(slug)) throw new Error(`No glossary entry ${slug}`);
  const creatorBySlug = new Map(creators.map((c) => [c.slug, c]));

  const rows = await sparql(QUERY);

  const items = new Map<string, { titles: Set<string>; authors: Set<string>; awards: Map<string, WikidataAward> }>();
  for (const r of rows) {
    const w = qid(r.w!.value);
    if (!items.has(w)) items.set(w, { titles: new Set(), authors: new Set(), awards: new Map() });
    const it = items.get(w)!;
    it.titles.add(fold(r.wLabel!.value));
    if (r.ja) it.titles.add(fold(r.ja.value));
    if (r.authLabel) {
      for (const x of words(r.authLabel.value)) it.authors.add(x);
      it.authors.add(fold(r.authLabel.value));
    }
    const a = qid(r.a!.value);
    const label = r.aLabel!.value;
    if (label === a) continue; // no English label
    const year = r.year ? Number(r.year.value) : null;
    const key = `${a}-${year ?? ''}`;
    // Only statements that cite a source: unreferenced ones include a
    // nomination entered as a win (Attack on Titan, Manga Taishō 2011).
    if (!r.ref) continue;
    if (!it.awards.has(key)) it.awards.set(key, { qid: a, label, year, entry: AWARD_ENTRIES[a] ?? null });
  }

  const out: Record<string, WikidataSeriesAwards> = {};
  const report: string[] = [];
  for (const work of works) {
    const titles = [work.title, ...(work.altTitles ?? [])].map(fold).filter(Boolean);
    const names = work.creatorSlugs.map((s) => creatorBySlug.get(s)).filter((c): c is CreatorRow => !!c);
    const nameWords = new Set(names.flatMap((c) => words(c.name)));
    const nativeFolded = names.map((c) => (c.nativeName ? fold(c.nativeName) : '')).filter(Boolean);
    const matches = [...items.entries()].filter(([, it]) => {
      if (!titles.some((t) => it.titles.has(t))) return false;
      return [...it.authors].some((a) => nameWords.has(a) || nativeFolded.includes(a));
    });
    if (matches.length === 0) continue;
    const pool = new Map<string, WikidataAward>();
    for (const [, it] of matches) for (const [k, v] of it.awards) pool.set(k, v);
    const awards = tidyAwards(pool.values());
    if (awards.length === 0) continue;
    const main = matches.sort((a, b) => b[1].awards.size - a[1].awards.size)[0][0];
    out[work.slug] = { qid: main, awards };
    report.push(`${work.slug} (${main}): ${awards.map((a) => `${a.label}${a.year ? ` ${a.year}` : ''}`).join('; ')}`);
  }

  // Creators.
  const byName = new Map<string, string>();
  for (const c of creators) {
    byName.set(fold(c.name), c.slug);
    if (c.nativeName) byName.set(fold(c.nativeName), c.slug);
  }
  const people = new Map<string, { qid: string; awards: Map<string, WikidataAward> }>();
  for (const r of await sparql(PEOPLE_QUERY)) {
    const slug = byName.get(fold(r.pLabel!.value)) ?? (r.ja ? byName.get(fold(r.ja.value)) : undefined);
    if (!slug || !r.ref) continue;
    const a = qid(r.a!.value);
    const label = r.aLabel!.value;
    if (label === a) continue;
    const p = qid(r.p!.value);
    if (!people.has(slug)) people.set(slug, { qid: p, awards: new Map() });
    const entry = people.get(slug)!;
    if (entry.qid !== p) throw new Error(`${slug} matches both ${entry.qid} and ${p}`);
    const year = r.year ? Number(r.year.value) : null;
    const key = `${a}-${year ?? ''}`;
    if (!entry.awards.has(key)) entry.awards.set(key, { qid: a, label, year, entry: AWARD_ENTRIES[a] ?? null });
  }
  const creatorsOut: Record<string, WikidataSeriesAwards> = {};
  for (const [slug, v] of [...people.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    creatorsOut[slug] = { qid: v.qid, awards: tidyAwards(v.awards.values()) };
    report.push(`creator ${slug} (${v.qid}): ${creatorsOut[slug].awards.map((a) => `${a.label}${a.year ? ` ${a.year}` : ''}`).join('; ')}`);
  }

  console.log(report.join('\n'));
  console.log(`\n${Object.keys(out).length} of ${works.length} series; ${Object.keys(creatorsOut).length} creators`);
  if (CHECK) return;
  const doc = {
    source: 'Wikidata, award received (P166) of manga items and manga artists; CC0',
    retrieved: new Date().toISOString().slice(0, 10),
    series: Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b))),
    creators: creatorsOut,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
