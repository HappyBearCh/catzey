/**
 * Record when each Library of Congress record on the site was first made, and
 * by which library, in data/loc-dates.json.
 *
 *   npx tsx scripts/import-loc-dates.ts          # fetch and write
 *   npx tsx scripts/import-loc-dates.ts --check  # fetch and report only
 *
 * Source: id.loc.gov, public and keyless. Every authority record carries an
 * administrative history; its entry with status "new" is the day a cataloguer
 * created it, and its content source is the library that did — the Library of
 * Congress itself ("dlc") or one of the libraries that contribute to the shared
 * file. Read across the site's creators and series, those dates say when manga
 * reached American library catalogues.
 *
 * Run after scripts/import-loc-authorities.ts and scripts/import-loc-works.ts:
 * this reads the LCCNs they wrote and adds nothing to them.
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'loc-dates.json');
const CHECK = process.argv.includes('--check');
const RI = 'http://id.loc.gov/ontologies/RecordInfo#';

type Node = Record<string, unknown> & { '@id': string; '@type'?: string[] };

export interface LocDate {
  /** "1980-03-26" — the day the record was created. */
  created: string;
  /** MARC organization code of the library that created it, e.g. "dlc". */
  by: string | null;
}

const value = (n: Node, key: string) => (n[key] as { '@value'?: string; '@id'?: string }[] | undefined)?.[0];

async function graph(lccn: string): Promise<Node[]> {
  const url = `https://id.loc.gov/authorities/names/${lccn}.json`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) return (await res.json()) as Node[];
    } catch {
      // dropped connection; retried
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw new Error(`id.loc.gov failed for ${lccn}`);
}

async function created(lccn: string): Promise<LocDate | null> {
  const nodes = await graph(lccn);
  const entries = nodes
    .filter((n) => (n['@type'] ?? []).includes(`${RI}RecordInfo`))
    .map((n) => ({
      status: value(n, `${RI}recordStatus`)?.['@value'],
      date: value(n, `${RI}recordChangeDate`)?.['@value'],
      by: value(n, `${RI}recordContentSource`)?.['@id']?.split('/').pop() ?? null,
    }))
    .filter((e): e is { status: string; date: string; by: string | null } => !!e.date && !!e.status);
  // The "new" entry is the creation; fall back to the earliest entry when a
  // record's history was not carried over.
  const first = entries.find((e) => e.status === 'new') ?? entries.sort((a, b) => a.date.localeCompare(b.date))[0];
  return first ? { created: first.date.slice(0, 10), by: first.by } : null;
}

async function orgLabel(code: string): Promise<string> {
  try {
    const res = await fetch(`https://id.loc.gov/vocabulary/organizations/${code}.json`);
    if (!res.ok) return code;
    const nodes = (await res.json()) as Node[];
    const me = nodes.find((n) => n['@id'].endsWith(`/organizations/${code}`));
    const label = (me?.['http://www.loc.gov/mads/rdf/v1#authoritativeLabel'] as { '@value': string }[] | undefined)?.[0]?.['@value'];
    return label ?? code;
  } catch {
    return code;
  }
}

async function main() {
  const authorities = JSON.parse(fs.readFileSync(path.join(DATA, 'loc-authorities.json'), 'utf8')).authorities as { lccn: string }[];
  const works = JSON.parse(fs.readFileSync(path.join(DATA, 'loc-works.json'), 'utf8')).works as {
    work: { lccn: string } | null;
    english: { lccn: string } | null;
  }[];
  const lccns = [
    ...new Set([
      ...authorities.map((a) => a.lccn),
      ...works.flatMap((w) => [w.work?.lccn, w.english?.lccn]).filter((l): l is string => !!l),
    ]),
  ];

  const dates: Record<string, LocDate> = {};
  const missing: string[] = [];
  for (let i = 0; i < lccns.length; i += 6) {
    await Promise.all(
      lccns.slice(i, i + 6).map(async (l) => {
        const d = await created(l);
        if (d) dates[l] = d;
        else missing.push(l);
      }),
    );
    await new Promise((r) => setTimeout(r, 150));
  }

  const codes = [...new Set(Object.values(dates).map((d) => d.by).filter((c): c is string => !!c))];
  // Codes the organization vocabulary does not resolve, or resolves to a body
  // that cannot have made the record. "uk" is the British Library (its records
  // carry the "nb" LCCN prefix); "dlcj" is a unit of the Library of Congress.
  // "cf" resolves to California's Department of Fish and Game, which did not
  // catalogue D.Gray-man: left unnamed rather than guessed.
  const OVERRIDES: Record<string, string | null> = {
    uk: 'British Library',
    dlcj: 'United States, Library of Congress',
    cf: null,
  };
  const organizations: Record<string, string | null> = {};
  for (const c of codes) {
    if (c in OVERRIDES) organizations[c] = OVERRIDES[c];
    else {
      const label = await orgLabel(c);
      organizations[c] = label === c ? null : label;
    }
  }

  const byOrg = new Map<string, number>();
  for (const d of Object.values(dates)) byOrg.set(d.by ?? '?', (byOrg.get(d.by ?? '?') ?? 0) + 1);
  console.log(`${Object.keys(dates).length} of ${lccns.length} records dated; no history: ${missing.join(', ') || 'none'}`);
  for (const [c, n] of [...byOrg].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`  ${String(n).padStart(4)}  ${c}  ${organizations[c] ?? ''}`);

  if (!CHECK) {
    const sorted = Object.fromEntries(Object.entries(dates).sort(([a], [b]) => a.localeCompare(b)));
    const payload = {
      source: 'Library of Congress Name Authority File, record administrative histories (id.loc.gov)',
      retrieved: new Date().toISOString().slice(0, 10),
      organizations,
      dates: sorted,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
