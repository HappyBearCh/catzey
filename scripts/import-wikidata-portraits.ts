/**
 * Record a freely licensed portrait for each creator, where Wikidata names one,
 * and write it to data/wikidata-portraits.json.
 *
 *   npx tsx scripts/import-wikidata-portraits.ts          # fetch and write
 *   npx tsx scripts/import-wikidata-portraits.ts --check  # fetch and report only
 *
 * Sources: the Wikidata Query Service (CC0) for each person's "image" (P18),
 * and the Wikimedia Commons API for that file's licence and author.
 *
 *   - A creator is matched by the rule scripts/import-wikidata-awards.ts uses:
 *     a Wikidata person whose occupation is manga artist (P106 = Q191633) and
 *     whose English or Japanese label equals the creator's name or native name
 *     here. A name that matches two people is skipped, not guessed.
 *   - Only files under a free licence Commons states (CC0, public domain, CC BY,
 *     CC BY-SA) are kept, with the author and licence the page must print.
 *   - The image itself is not copied: pages load Commons' own thumbnail.
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'wikidata-portraits.json');
const CHECK = process.argv.includes('--check');
const UA = 'catzye-data-import/1.0';
const WIDTH = 480;

const QUERY = `SELECT ?p ?pLabel ?ja ?img WHERE {
  ?p wdt:P106 wd:Q191633 ; wdt:P18 ?img .
  OPTIONAL { ?p rdfs:label ?ja . FILTER(LANG(?ja) = "ja") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

interface Binding { [k: string]: { value: string } | undefined }

interface Portrait {
  qid: string;
  file: string;
  thumb: string;
  width: number;
  height: number;
  page: string;
  artist: string;
  license: string;
  licenseUrl: string | null;
}

const fold = (s: string) =>
  s.normalize('NFKC').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[\s・·.]+/g, '');

const FREE = /^(cc0|public domain|pd\b|pd-|cc by(-sa)? \d)/i;

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
}

async function sparql(query: string): Promise<Binding[]> {
  const res = await fetch(`https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}`, {
    headers: { Accept: 'application/sparql-results+json', 'User-Agent': UA },
  });
  if (!res.ok) throw new Error(`Wikidata answered ${res.status}`);
  return (await res.json()).results.bindings;
}

async function commonsInfo(files: string[]) {
  const out = new Map<string, Omit<Portrait, 'qid' | 'file'>>();
  for (let i = 0; i < files.length; i += 40) {
    const titles = files.slice(i, i + 40).map((f) => `File:${f}`).join('|');
    const url =
      'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo' +
      `&iiprop=url|size|extmetadata&iiurlwidth=${WIDTH}&titles=${encodeURIComponent(titles)}`;
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error(`Commons answered ${res.status}`);
    const json = await res.json();
    const norm = new Map<string, string>(
      (json.query?.normalized ?? []).map((n: { from: string; to: string }) => [n.to, n.from]),
    );
    for (const page of Object.values(json.query?.pages ?? {}) as Array<Record<string, any>>) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const meta = info.extmetadata ?? {};
      const license: string = meta.LicenseShortName?.value ?? '';
      if (!FREE.test(license)) continue;
      // Commons sometimes repeats the author's name back to back ("Unknown authorUnknown author").
      const artist = stripHtml(meta.Artist?.value ?? '').replace(/^(.+?)\1$/, '$1');
      if (!artist && !/^(cc0|public domain|pd)/i.test(license)) continue;
      const title: string = norm.get(page.title) ?? page.title;
      out.set(title.replace(/^File:/, ''), {
        thumb: info.thumburl,
        width: info.thumbwidth,
        height: info.thumbheight,
        page: info.descriptionurl,
        artist: artist || 'Unknown author',
        license,
        licenseUrl: meta.LicenseUrl?.value?.replace(/^http:\/\//, 'https://') ?? null,
      });
    }
  }
  return out;
}

async function main() {
  const creators: Array<{ slug: string; name: string; nativeName: string | null }> = JSON.parse(
    fs.readFileSync(path.join(DATA, 'creators.json'), 'utf8'),
  );
  const byName = new Map<string, string>();
  for (const c of creators) {
    byName.set(fold(c.name), c.slug);
    if (c.nativeName) byName.set(fold(c.nativeName), c.slug);
  }

  const matches = new Map<string, Set<string>>();
  const fileOf = new Map<string, string>();
  for (const r of await sparql(QUERY)) {
    const slug = byName.get(fold(r.pLabel!.value)) ?? (r.ja ? byName.get(fold(r.ja.value)) : undefined);
    if (!slug) continue;
    const qid = r.p!.value.split('/').pop()!;
    (matches.get(slug) ?? matches.set(slug, new Set()).get(slug)!).add(qid);
    // Special:FilePath URL → the file's name on Commons.
    const file = decodeURIComponent(r.img!.value.split('/').pop()!).replace(/_/g, ' ');
    if (!fileOf.has(qid)) fileOf.set(qid, file);
  }

  const chosen = new Map<string, { qid: string; file: string }>();
  for (const [slug, qids] of matches) {
    if (qids.size !== 1) {
      console.log(`skip ${slug}: matches ${[...qids].join(', ')}`);
      continue;
    }
    const qid = [...qids][0];
    chosen.set(slug, { qid, file: fileOf.get(qid)! });
  }

  const info = await commonsInfo([...new Set([...chosen.values()].map((c) => c.file))]);
  const out: Record<string, Portrait> = {};
  for (const [slug, { qid, file }] of [...chosen].sort((a, b) => a[0].localeCompare(b[0]))) {
    const i = info.get(file);
    if (!i) {
      console.log(`skip ${slug}: ${file} has no free licence on record`);
      continue;
    }
    out[slug] = { qid, file, ...i };
  }

  console.log(`${Object.keys(out).length} portraits of ${creators.length} creators`);
  for (const [slug, p] of Object.entries(out)) console.log(`  ${slug}: ${p.license} — ${p.artist}`);
  if (CHECK) return;
  fs.writeFileSync(
    OUT,
    JSON.stringify(
      {
        source: 'Wikidata (CC0) image statements; files and licences from Wikimedia Commons',
        retrieved: new Date().toISOString().slice(0, 10),
        creators: out,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
