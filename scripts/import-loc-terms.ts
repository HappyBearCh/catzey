/**
 * Join glossary terms to the Library of Congress's own vocabularies — Genre/Form
 * Terms (LCGFT) and Subject Headings (LCSH) — and write what LoC records about
 * each to data/loc-terms.json.
 *
 *   npx tsx scripts/import-loc-terms.ts          # fetch and write
 *   npx tsx scripts/import-loc-terms.ts --check  # fetch and report only
 *
 * Source: id.loc.gov, public and keyless. The pairing below is ours and was made
 * by hand, because a keyword search pairs "gutter" with roof gutters. Each pair
 * says whether LoC's term is the same concept ("same") or only the nearest one
 * the vocabulary has ("nearest" — Horror comics for horror manga). Everything
 * else in the output — labels, the scope note, the date established, broader
 * and narrower terms — is LoC's, copied as published.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'loc-terms.json');
const CHECK = process.argv.includes('--check');

type Relation = 'same' | 'nearest';

/** glossary slug → [LoC id, relation][]; genre/form terms first where both exist. */
const PAIRS: Record<string, [string, Relation][]> = {
  manga: [['gf2022026036', 'same'], ['sh2022006465', 'same']],
  shonen: [['gf2023026061', 'same'], ['sh2023001594', 'same']],
  shojo: [['gf2023026060', 'same'], ['sh2023001595', 'same']],
  seinen: [['gf2024026089', 'same']],
  yuri: [['gf2023026059', 'same'], ['sh2023001593', 'same']],
  'boys-love': [['gf2023026096', 'same'], ['sh2021008221', 'same']],
  yaoi: [['gf2023026096', 'nearest']],
  'shonen-ai': [['gf2023026096', 'nearest']],
  isekai: [['gf2023026122', 'same']],
  manhwa: [['gf2024026083', 'same']],
  'slice-of-life': [['gf2022026062', 'same']],
  'light-novel': [['gf2018026099', 'same'], ['sh2018001967', 'same']],
  webtoon: [['gf2022026011', 'nearest']],
  'web-manga': [['gf2022026011', 'nearest']],
  'body-horror': [['gf2023026073', 'same']],
  'horror-manga': [['gf2014026372', 'nearest']],
  'sf-manga': [['gf2014026530', 'nearest']],
  'romance-manga': [['gf2014026515', 'nearest']],
  'sports-manga': [['gf2014026553', 'nearest']],
  'historical-manga': [['gf2014026368', 'nearest']],
  'educational-manga': [['gf2014026305', 'nearest']],
  'gag-manga': [['gf2014026376', 'nearest']],
  'zombie-manga': [['gf2018026037', 'nearest']],
  'mystery-manga': [['gf2014026279', 'nearest']],
  'war-manga': [['gf2014026589', 'nearest']],
  'post-apocalyptic': [['gf2014026224', 'nearest']],
  chanbara: [['gf2015026024', 'nearest']],
  vampire: [['gf2018026021', 'nearest'], ['sh85141948', 'nearest']],
  'anime-adaptation': [['gf2023026047', 'nearest']],
  yokai: [['sh2008000111', 'same']],
  kamishibai: [['sh85071414', 'same'], ['gf2016026022', 'nearest']],
  cosplay: [['sh2015001998', 'same']],
  yakuza: [['sh86000518', 'same']],
  onomatopoeia: [['sh85094814', 'same']],
  grimoire: [['sh2018001537', 'same']],
  reincarnation: [['sh85112429', 'same']],
  'time-slip': [['sh88005014', 'nearest']],
  cyborg: [['sh95004713', 'same']],
  robot: [['sh85114637', 'same']],
  dragon: [['sh85039287', 'same']],
  parody: [['sh85098254', 'same']],
  'pen-name': [['sh85005416', 'nearest']],
  kitsune: [['sh87000124', 'nearest']],
  yurei: [['sh2009125922', 'nearest']],
  exorcist: [['sh85046394', 'nearest']],
  mangaka: [['sh85020532', 'nearest']],
  kaidan: [['sh85054818', 'same'], ['gf2018026038', 'nearest']],
  honorifics: [['sh2008122235', 'same']],
  'psychological-manga': [['gf2019026048', 'nearest']],
  'martial-arts-manga': [['gf2024026004', 'nearest']],
  'animal-manga': [['gf2022026076', 'nearest']],
  'essay-manga': [['gf2014026229', 'nearest']],
  seishun: [['gf2017026107', 'nearest']],
  kaiju: [['gf2019026104', 'nearest']],
  'dark-fantasy': [['gf2014026331', 'nearest']],
  mecha: [['sh2010006115', 'nearest']],
  doujinshi: [['sh85047176', 'nearest'], ['gf2014026330', 'nearest']],
  scanlation: [['sh2016000757', 'nearest']],
  'delinquent-manga': [['sh85071174', 'nearest']],
  // LoC records "Love triangles" as a variant of this heading.
  'love-triangle': [['sh96008285', 'same']],
  otaku: [['sh99003632', 'nearest']],
  comiket: [['sh2014000695', 'nearest']],
  serialization: [['gf2014026537', 'nearest'], ['sh85120229', 'nearest']],
  rabukome: [['gf2014026515', 'nearest']],
  gakuen: [['gf2019026088', 'same']],
  'occult-manga': [['gf2014026468', 'nearest']],
  kami: [['sh85055641', 'same']],
  demon: [['sh85036663', 'nearest']],
  'alien-invasion': [['sh2007000255', 'nearest']],
  'phantom-thief': [['sh85134855', 'nearest']],
  esper: [['sh85046587', 'nearest']],
  maid: [['sh85038950', 'nearest']],
  'parenting-manga': [['sh85098009', 'nearest']],
  spokon: [['gf2014026553', 'nearest']],
  editor: [['sh85040976', 'nearest']],
  inaka: [['sh85033462', 'nearest']],
  shinigami: [['sh2005008604', 'nearest']],
  koshien: [['sh85012026', 'nearest']],
  'cooking-manga': [['sh85050279', 'nearest']],
  licensing: [['sh85032501', 'nearest']],
  'otome-game': [['sh2023000244', 'nearest']],
  oshi: [['sh85047108', 'nearest']],
  fujoshi: [['sh99003632', 'nearest']],
};

export interface LocTerm {
  id: string;
  scheme: 'genreForms' | 'subjects';
  uri: string;
  label: string;
  relation: Relation;
  note: string | null;
  established: string | null;
  altLabels: string[];
  broader: { id: string; label: string }[];
  narrower: { id: string; label: string }[];
}

type Node = Record<string, unknown> & { '@id': string };
const MADS = 'http://www.loc.gov/mads/rdf/v1#';
const SKOS = 'http://www.w3.org/2004/02/skos/core#';

const values = (n: Node | undefined, key: string): string[] =>
  ((n?.[key] as { '@value'?: string }[] | undefined) ?? []).map((v) => v['@value']).filter((v): v is string => !!v);
const ids = (n: Node | undefined, key: string): string[] =>
  ((n?.[key] as { '@id'?: string }[] | undefined) ?? []).map((v) => v['@id']).filter((v): v is string => !!v);

const schemeOf = (id: string): LocTerm['scheme'] => (id.startsWith('gf') ? 'genreForms' : 'subjects');
const idOf = (uri: string) => uri.split('/').pop()!;

async function graph(id: string): Promise<Node[]> {
  const url = `https://id.loc.gov/authorities/${schemeOf(id)}/${id}.json`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url);
    if (res.ok) return (await res.json()) as Node[];
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw new Error(`id.loc.gov failed for ${id}`);
}

const labelCache = new Map<string, string>();
async function labelFor(uri: string, nodes: Node[]): Promise<string> {
  const local = values(nodes.find((n) => n['@id'] === uri), `${MADS}authoritativeLabel`)[0];
  if (local) return local;
  if (!labelCache.has(uri)) {
    const g = await graph(idOf(uri));
    labelCache.set(uri, values(g.find((n) => n['@id'] === uri), `${MADS}authoritativeLabel`)[0] ?? idOf(uri));
  }
  return labelCache.get(uri)!;
}

async function term(id: string, relation: Relation): Promise<LocTerm> {
  const nodes = await graph(id);
  const uri = `http://id.loc.gov/authorities/${schemeOf(id)}/${id}`;
  const me = nodes.find((n) => n['@id'] === uri);
  const label = values(me, `${MADS}authoritativeLabel`)[0];
  if (!me || !label) throw new Error(`${id} has no authoritative label — check the pairing`);
  const established = values(me, `${MADS}historyNote`)
    .map((h) => h.match(/Established ([A-Z][a-z]+ \d{4})/)?.[1])
    .find(Boolean);
  const related = async (key: string) =>
    Promise.all(ids(me, key).slice(0, 12).map(async (u) => ({ id: idOf(u), label: await labelFor(u, nodes) })));
  return {
    id,
    scheme: schemeOf(id),
    uri: uri.replace(/^http:/, 'https:'),
    label,
    relation,
    note: values(me, `${MADS}note`)[0] ?? values(me, `${SKOS}note`)[0] ?? null,
    established: established ?? null,
    altLabels: [...new Set(values(me, `${SKOS}altLabel`))].slice(0, 12),
    broader: await related(`${MADS}hasBroaderAuthority`),
    narrower: await related(`${MADS}hasNarrowerAuthority`),
  };
}

async function main() {
  const glossary = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'glossary.json'), 'utf8')) as {
    slug: string;
  }[];
  const known = new Set(glossary.map((g) => g.slug));
  const missing = Object.keys(PAIRS).filter((s) => !known.has(s));
  if (missing.length > 0) throw new Error(`No glossary entry for: ${missing.join(', ')}`);

  const terms: Record<string, LocTerm[]> = {};
  for (const [slug, pairs] of Object.entries(PAIRS)) {
    terms[slug] = [];
    for (const [id, relation] of pairs) {
      const t = await term(id, relation);
      terms[slug].push(t);
      console.log(`${slug.padEnd(20)} ${relation.padEnd(8)} ${t.id}  ${t.label}${t.note ? '' : '  (no scope note)'}`);
    }
  }

  if (!CHECK) {
    const payload = {
      source: 'Library of Congress Genre/Form Terms and Subject Headings (id.loc.gov)',
      retrieved: new Date().toISOString().slice(0, 10),
      terms,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)} (${Object.keys(terms).length} glossary entries)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
