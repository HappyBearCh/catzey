/**
 * Name the principal characters of each series from Wikidata, and write them
 * to data/wikidata-characters.json.
 *
 *   npx tsx scripts/import-wikidata-characters.ts          # fetch and write
 *   npx tsx scripts/import-wikidata-characters.ts --check  # fetch and report only
 *
 * Source: the Wikidata Query Service, public and keyless; Wikidata is CC0.
 * Its "characters" property (P674) lists the characters of a work, but in
 * no order and with minor ones mixed in, so:
 *
 *   - A Wikidata manga item is matched to a series here only when one of its
 *     titles equals one of the series' titles AND one of its authors (P50)
 *     shares a name with one of the series' creators. "Reborn!" alone would
 *     match an edition of Princess Knight.
 *   - Characters are ranked by how many Wikimedia sites have a page on them —
 *     a fair proxy for who a reader is looking for — and the first SIX kept.
 *   - A character must have a page on at least one Wikimedia site: without
 *     one the ranking has nothing to go on, and falls back to the alphabet.
 *   - Groups ("Gold Saints", "Specters") are dropped, as are characters with
 *     no English label; a Japanese name added in brackets to a label is cut.
 *
 * The characters' names are Wikidata's English labels, as Wikidata gives them.
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'wikidata-characters.json');
const CHECK = process.argv.includes('--check');
const ENDPOINT = 'https://query.wikidata.org/sparql';
const KEEP = 6;

/** Classes for groups of characters, not characters. */
const GROUP_TYPES = new Set([
  'Q14514600', // group of fictional characters
  'Q2088357', // musical ensemble
]);

/** Entries Wikidata lists as characters that are groups of them. */
const NOT_CHARACTERS = new Set([
  'Q217916', // Bronze Saints (Saint Seiya)
  'Q2253139', // Gold Saints
  'Q617071', // Specters
  'Q3790848', // Ataru's parents (Urusei Yatsura)
]);

/**
 * Series whose result was read and found misleading: the lead has no entry
 * of their own, so a minor figure would stand for the cast.
 */
const SKIP: Record<string, string> = {
  'captain-tsubasa': 'only Ricardo Espadas, a rival; Tsubasa Ozora has no item',
  'delicious-in-dungeon': 'only Chilchuck; Laios and Marcille have no pages',
  'cells-at-work': 'only Platelet; the two lead cells have no pages',
};

const QUERY = `SELECT ?w ?wLabel ?ja ?authLabel ?c ?cLabel ?links ?cType WHERE {
  ?w wdt:P31/wdt:P279* wd:Q21198342 ; wdt:P674 ?c .
  OPTIONAL { ?w wdt:P1476 ?ja }
  OPTIONAL { ?w wdt:P50 ?auth }
  OPTIONAL { ?c wikibase:sitelinks ?links }
  OPTIONAL { ?c wdt:P31 ?cType }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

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

export interface WikidataCharacter {
  qid: string;
  name: string;
}
export interface WikidataSeriesCharacters {
  /** The Wikidata item for the manga. */
  qid: string;
  characters: WikidataCharacter[];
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
/** '"Hikaru" (ヒカル)' → 'Hikaru'. */
const cleanName = (s: string) =>
  s
    .replace(/\s*\([^)]*[぀-ヿ㐀-鿿][^)]*\)\s*$/, '')
    .replace(/^"(.*)"$/, '$1')
    .trim();
const qid = (uri: string) => uri.split('/').pop()!;

async function main() {
  const works: WorkRow[] = JSON.parse(fs.readFileSync(path.join(DATA, 'works.json'), 'utf8'));
  const creators: CreatorRow[] = JSON.parse(fs.readFileSync(path.join(DATA, 'creators.json'), 'utf8'));
  const creatorBySlug = new Map(creators.map((c) => [c.slug, c]));

  const res = await fetch(`${ENDPOINT}?query=${encodeURIComponent(QUERY)}`, {
    headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'catzye-data-import/1.0' },
  });
  if (!res.ok) throw new Error(`Wikidata answered ${res.status}`);
  const rows: Binding[] = (await res.json()).results.bindings;

  // One entry per Wikidata manga item.
  const items = new Map<
    string,
    { titles: Set<string>; authors: Set<string>; chars: Map<string, { name: string; links: number; group: boolean }> }
  >();
  for (const r of rows) {
    const w = qid(r.w!.value);
    if (!items.has(w)) items.set(w, { titles: new Set(), authors: new Set(), chars: new Map() });
    const it = items.get(w)!;
    it.titles.add(fold(r.wLabel!.value));
    if (r.ja) it.titles.add(fold(r.ja.value));
    if (r.authLabel) for (const x of words(r.authLabel.value)) it.authors.add(x);
    if (r.authLabel) it.authors.add(fold(r.authLabel.value));
    const c = qid(r.c!.value);
    const name = r.cLabel!.value;
    const prev = it.chars.get(c) ?? { name, links: Number(r.links?.value ?? 0), group: false };
    if (r.cType && GROUP_TYPES.has(qid(r.cType.value))) prev.group = true;
    it.chars.set(c, prev);
  }

  const out: Record<string, WikidataSeriesCharacters> = {};
  const report: string[] = [];
  for (const work of works) {
    if (SKIP[work.slug]) continue;
    const titles = [work.title, ...(work.altTitles ?? [])].map(fold).filter(Boolean);
    const names = work.creatorSlugs.map((s) => creatorBySlug.get(s)).filter((c): c is CreatorRow => !!c);
    const nameWords = new Set(names.flatMap((c) => words(c.name)));
    const nativeFolded = names.map((c) => (c.nativeName ? fold(c.nativeName) : '')).filter(Boolean);

    const matches = [...items.entries()].filter(([, it]) => {
      if (!titles.some((t) => it.titles.has(t))) return false;
      return [...it.authors].some((a) => nameWords.has(a) || nativeFolded.includes(a));
    });
    if (matches.length === 0) continue;

    // Several items (a manga and its parts) pool their characters.
    const pool = new Map<string, { name: string; links: number; group: boolean }>();
    for (const [, it] of matches)
      for (const [c, v] of it.chars) if (!pool.has(c) || pool.get(c)!.links < v.links) pool.set(c, v);

    const characters = [...pool.entries()]
      .filter(([c, v]) => !v.group && v.name !== c && v.links >= 1 && !NOT_CHARACTERS.has(c))
      .sort((a, b) => b[1].links - a[1].links || a[1].name.localeCompare(b[1].name))
      .slice(0, KEEP)
      .map(([c, v]) => ({ qid: c, name: cleanName(v.name) }));
    if (characters.length === 0) continue;

    // Name the item with the most characters as the series' item.
    const main = matches.sort((a, b) => b[1].chars.size - a[1].chars.size)[0][0];
    out[work.slug] = { qid: main, characters };
    report.push(`${work.slug} (${main}): ${characters.map((c) => c.name).join(', ')}`);
  }

  console.log(report.join('\n'));
  console.log(`\n${Object.keys(out).length} of ${works.length} series`);
  if (CHECK) return;
  const doc = {
    source: 'Wikidata, characters (P674) of manga items; CC0',
    retrieved: new Date().toISOString().slice(0, 10),
    series: Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b))),
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
