/**
 * Find the Library of Congress headings for the characters of each series —
 * "Uzumaki, Naruto (Fictitious character)" — and write them to
 * data/loc-characters.json.
 *
 *   npx tsx scripts/import-loc-characters.ts          # fetch and write
 *   npx tsx scripts/import-loc-characters.ts --check  # fetch and report only
 *
 * Source: id.loc.gov, public and keyless. The Name Authority File also
 * keeps headings for fictitious characters, each with the sources a
 * cataloguer cited when making it.
 *
 * Candidates are the capitalized names in each series' own text on this site
 * (its title included), and the character names Wikidata gives for it. A
 * heading is accepted only when
 *   1. it is a character heading itself, not a title filed under one
 *      ("Sanji (Fictitious character). Sanji no manpuku gohan");
 *   2. its name, or one of the variants the Library records, has exactly the
 *      candidate's words, in any order ("Tsukino, Usagi" = "Usagi Tsukino"); and
 *   3. the sources cited in the record name the series, by any of its titles.
 * When the candidate is the series title itself, the sources must also name
 * one of its creators: Marvel's Phoenix cites "Phoenix", but not Tezuka.
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'loc-characters.json');
const CHECK = process.argv.includes('--check');
const FICT = '(Fictitious character)';

interface WorkRow {
  slug: string;
  title: string;
  altTitles: string[];
  synopsis: string;
  body: string;
  creatorSlugs: string[];
}
interface Hit {
  aLabel: string;
  uri: string;
  token: string;
  more?: { variantLabels?: string[] };
}

export interface LocCharacter {
  lccn: string;
  uri: string;
  /** The heading without its qualifier: "Tsukino, Usagi". */
  heading: string;
  variants: string[];
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9぀-ヿ㐀-鿿]/g, '');
/** The words of a name, folded and sorted, so word order does not matter. */
const words = (s: string) =>
  s
    .replace(FICT, '')
    .split(/[\s,.-]+/)
    .map(fold)
    .filter(Boolean)
    .sort()
    .join(' ');

const STOP = new Set(
  'The A An In On Of And But Its It His Her Their This That What When Where Who Why How Weekly Monthly Shonen Shōnen Jump Magazine Sunday Shojo Seinen Josei Manga Anime Japan Japanese English Tokyo Volume Volumes Title Read Filed Nine Eight Seven Six Five Four Three Two One Viz Media Kodansha Shogakukan Shueisha Studio Edition Book Award Prize World War Comics For With From After Before Later Each Every As At By Is Was'.split(
    ' ',
  ),
);

/**
 * Headings checked by hand whose sources name the series but not its creator,
 * so rule 3's creator test cannot pass them. Evidence quoted from the record.
 */
const REVIEWED: { slug: string; name: string; lccn: string; evidence: string }[] = [
  {
    slug: 'doraemon',
    name: 'Doraemon',
    lccn: 'no2013104775',
    evidence: 'Britannica online, 2013: "robot cat that appeared in books, magazines, animated films, and television shows"',
  },
];

async function getJson<T>(url: string): Promise<T> {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return (await res.json()) as T;
    } catch {
      // dropped connection; retried
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw new Error(`id.loc.gov failed: ${url}`);
}

const suggestCache = new Map<string, Hit[]>();
async function suggest(name: string): Promise<Hit[]> {
  if (!suggestCache.has(name)) {
    const q = encodeURIComponent(`${name} Fictitious character`);
    const r = await getJson<{ hits?: Hit[] }>(
      `https://id.loc.gov/authorities/names/suggest2?q=${q}&searchtype=keyword&count=10`,
    );
    suggestCache.set(name, r.hits ?? []);
    await new Promise((r) => setTimeout(r, 120));
  }
  return suggestCache.get(name)!;
}

const citationCache = new Map<string, string>();
/** Everything cataloguers cited in the record, folded into one searchable string. */
async function citations(lccn: string): Promise<string> {
  if (!citationCache.has(lccn)) {
    const nodes = await getJson<Record<string, { '@value'?: string }[]>[]>(
      `https://id.loc.gov/authorities/names/${lccn}.json`,
    );
    const text: string[] = [];
    for (const n of nodes)
      for (const [k, v] of Object.entries(n))
        if (/citation(Source|Note)$/.test(k) && Array.isArray(v)) for (const x of v) if (x['@value']) text.push(x['@value']);
    citationCache.set(lccn, fold(text.join(' ')));
  }
  return citationCache.get(lccn)!;
}

/** Character names Wikidata gives for each series (data/wikidata-characters.json). */
const WIKIDATA_NAMES: Record<string, string[]> = Object.fromEntries(
  Object.entries(
    (JSON.parse(fs.readFileSync(path.join(DATA, 'wikidata-characters.json'), 'utf8')) as {
      series: Record<string, { characters: { name: string }[] }>;
    }).series,
  ).map(([slug, v]) => [slug, v.characters.map((c) => c.name)]),
);

function candidates(w: WorkRow, creatorNames: Set<string>): string[] {
  const text = `${w.body ?? ''} ${w.synopsis}`.replace(/<[^>]+>/g, ' ');
  // Wikidata's character names are candidates too: a name still has to pass
  // the same three tests below, the record's own citations included.
  const names = new Set<string>([w.title, ...(WIKIDATA_NAMES[w.slug] ?? [])]);
  for (const m of text.matchAll(/\b([A-Z][a-zōūāī]+(?:[ -][A-Z][a-zōūāī]+){0,2})\b/g)) {
    const parts = m[1].split(/[ -]/);
    if (parts.some((p) => STOP.has(p)) || creatorNames.has(words(m[1]))) continue;
    // Single words only when the text uses them more than once: a name, not a sentence start.
    if (parts.length === 1 && (m[1].length < 4 || text.split(m[1]).length < 3)) continue;
    names.add(m[1]);
  }
  return [...names];
}

async function main() {
  const works = JSON.parse(fs.readFileSync(path.join(DATA, 'works.json'), 'utf8')) as WorkRow[];
  const creators = JSON.parse(fs.readFileSync(path.join(DATA, 'creators.json'), 'utf8')) as { name: string }[];
  const creatorNames = new Set(creators.map((c) => words(c.name)));
  const surname = new Map(
    (creators as { slug: string; name: string }[]).map((c) => [c.slug, fold(c.name.trim().split(/\s+/).pop() ?? '')]),
  );

  const result: Record<string, LocCharacter[]> = {};
  let queries = 0;
  for (const w of works) {
    const titles = [w.title, ...w.altTitles].map(fold).filter((t) => t.length >= 4);
    const titleWords = new Set([w.title, ...w.altTitles].map(words));
    const makers = w.creatorSlugs.map((c) => surname.get(c)).filter((x): x is string => !!x && x.length >= 3);
    const found = new Map<string, LocCharacter>();
    const names = candidates(w, creatorNames);
    for (let i = 0; i < names.length; i += 4) {
      const batch = await Promise.all(names.slice(i, i + 4).map(async (n) => ({ n, hits: await suggest(n) })));
      queries += batch.length;
      for (const { n, hits } of batch) {
        for (const h of hits) {
          // 1. a character heading, not a work filed under one
          if (!h.aLabel.endsWith(FICT)) continue;
          // 2. same words as the candidate, in the heading or a variant
          const want = words(n);
          const forms = [h.aLabel, ...(h.more?.variantLabels ?? [])];
          if (!forms.some((f) => words(f) === want)) continue;
          if (found.has(h.token)) continue;
          // 3. the record's sources name the series
          const cites = await citations(h.token);
          if (!titles.some((t) => cites.includes(t))) continue;
          // A series named after its hero ("Doraemon", "Pluto", "Phoenix") shares the
          // name with characters from elsewhere: then the sources must name a creator too.
          if (titleWords.has(want) && !makers.some((m) => cites.includes(m))) continue;
          found.set(h.token, {
            lccn: h.token,
            uri: h.uri.replace(/^http:/, 'https:'),
            heading: h.aLabel.replace(FICT, '').trim(),
            variants: [
              ...new Set((h.more?.variantLabels ?? []).map((v) => v.replace(FICT, '').trim()).filter((v) => /[a-z]/i.test(v))),
            ].slice(0, 6),
          });
        }
      }
    }
    for (const r of REVIEWED.filter((r) => r.slug === w.slug && !found.has(r.lccn))) {
      const h = (await suggest(r.name)).find((x) => x.token === r.lccn);
      if (!h) throw new Error(`Reviewed heading ${r.lccn} not found`);
      found.set(h.token, {
        lccn: h.token,
        uri: h.uri.replace(/^http:/, 'https:'),
        heading: h.aLabel.replace(FICT, '').trim(),
        variants: [...new Set((h.more?.variantLabels ?? []).map((v) => v.replace(FICT, '').trim()).filter((v) => /[a-z]/i.test(v)))].slice(0, 6),
      });
    }
    if (found.size > 0) {
      result[w.slug] = [...found.values()];
      console.log(`${w.slug.padEnd(32)} ${[...found.values()].map((c) => c.heading).join(' · ')}`);
    }
  }

  const n = Object.values(result).reduce((s, l) => s + l.length, 0);
  console.log(`\n${n} character headings for ${Object.keys(result).length} of ${works.length} series (${queries} searches).`);

  if (!CHECK) {
    const sorted = Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
    const payload = {
      source: 'Library of Congress Name Authority File, fictitious-character headings (id.loc.gov)',
      retrieved: new Date().toISOString().slice(0, 10),
      characters: sorted,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
