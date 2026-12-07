/**
 * Record the Library of Congress Classification numbers that shelve manga,
 * with the day each was created, in data/loc-classes.json.
 *
 *   npx tsx scripts/import-loc-classes.ts          # fetch and write
 *   npx tsx scripts/import-loc-classes.ts --check  # fetch and report only
 *
 * Source: id.loc.gov, public and keyless. The Classification is the scheme
 * that decides where a book stands in an American research library; each
 * number's record carries its place in the schedule and an administrative
 * history whose "new" entry is the day it was made.
 *
 * The numbers are listed by hand, below: a keyword search for "manga" in the
 * Classification also finds the Manga region of Chad and Niger.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'loc-classes.json');
const CHECK = process.argv.includes('--check');
const MADS = 'http://www.loc.gov/mads/rdf/v1#';
const RI = 'http://id.loc.gov/ontologies/RecordInfo#';

/** Class number → the glossary entries it bears on, and why it is listed. */
const CLASSES: { code: string; glossary: string[]; role: string }[] = [
  { code: 'PN8291-PN8294', glossary: ['manga'], role: 'Where collections of Japanese comics stand' },
  { code: 'PN6800-PN9682', glossary: [], role: 'The range that gave each country’s comics numbers of its own' },
  { code: 'Z692.G7', glossary: ['manga'], role: 'Where books on running a library’s manga collection stand' },
];

type Node = Record<string, { '@value'?: string; '@id'?: string }[]> & { '@id': string };

export interface LocClass {
  code: string;
  uri: string;
  label: string;
  /** The number's place in the schedule, broadest first. */
  hierarchy: string[];
  /** "2024-01-17": the day the number was created. */
  created: string | null;
  glossary: string[];
  role: string;
}

async function fetchClass(code: string): Promise<LocClass> {
  const uri = `https://id.loc.gov/authorities/classification/${code}`;
  let nodes: Node[] | null = null;
  for (let attempt = 0; attempt < 4 && !nodes; attempt++) {
    try {
      const res = await fetch(`${uri}.json`);
      if (res.ok) nodes = (await res.json()) as Node[];
    } catch {
      // dropped connection; retried
    }
    if (!nodes) await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  if (!nodes) throw new Error(`id.loc.gov failed for ${code}`);
  const me = nodes.find((n) => n['@id'].endsWith(`/classification/${code}`));
  if (!me) throw new Error(`No record node for ${code}`);
  const label = me[`${MADS}authoritativeLabel`]?.[0]?.['@value'] ?? code;
  // The full caption chain is kept as a variant: "Language And Literature--…--Japan".
  const chain = nodes
    .flatMap((n) => [...(n[`${MADS}variantLabel`] ?? []), ...(n[`${MADS}literalForm`] ?? [])])
    .map((v) => v['@value'] ?? '')
    .sort((a, b) => b.length - a.length)[0];
  const history = nodes
    .map((n) => ({ status: n[`${RI}recordStatus`]?.[0]?.['@value'], date: n[`${RI}recordChangeDate`]?.[0]?.['@value'] }))
    .filter((e) => e.status && e.date);
  const made = history.find((e) => e.status === 'new') ?? history.sort((a, b) => a.date!.localeCompare(b.date!))[0];
  return {
    code,
    uri,
    label,
    hierarchy: chain ? chain.split('--') : [label],
    created: made?.date?.slice(0, 10) ?? null,
    glossary: [],
    role: '',
  };
}

async function main() {
  const classes: LocClass[] = [];
  for (const c of CLASSES) {
    const rec = await fetchClass(c.code);
    classes.push({ ...rec, glossary: c.glossary, role: c.role });
    console.log(`${c.code.padEnd(16)} ${rec.created ?? '—'}  ${rec.hierarchy.join(' > ')}`);
  }
  if (!CHECK) {
    const payload = {
      source: 'Library of Congress Classification (id.loc.gov)',
      retrieved: new Date().toISOString().slice(0, 10),
      classes,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
