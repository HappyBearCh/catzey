/**
 * Objects in the Smithsonian's National Museum of American History that
 * belong to a series here, written to data/smithsonian-objects.json.
 *
 *   npx tsx scripts/import-smithsonian-objects.ts          # fetch and write
 *   npx tsx scripts/import-smithsonian-objects.ts --check  # fetch and report only
 *
 * Source: Smithsonian Open Access, the bulk metadata release on AWS
 * (s3://smithsonian-open-access, unit "nmah"). CC0, no API key.
 *
 * How the list was made. Every NMAH record was read for manga, anime,
 * Tezuka, Astro Boy, Godzilla, Pokémon, Sailor Moon, Doraemon, Ultraman,
 * Gundam, Speed Racer, Voltron, Dragon Ball, Naruto, kamishibai, Hello Kitty,
 * cosplay and a few more. Most hits are electrical "transformers"; the rest
 * are Pokémon cards and toys, a Pokémon Adventures comic, a Genocyber comic,
 * a Hello Kitty camera, a Tamagotchi — none with a page here — and three
 * Doraemon toys, which are kept. Each pick names the bulk file that holds it
 * (the release shards records by a hash of their id), so only those files
 * are fetched, and its title is checked against `expect`.
 *
 * Everything shown is the museum's own text: title, date, maker, place,
 * object type, the collection set it is filed in, and its catalog number.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'smithsonian-objects.json');
const CHECK = process.argv.includes('--check');
const BUCKET = 'https://smithsonian-open-access.s3-us-west-2.amazonaws.com/metadata/edan/nmah';

const PICKS: { id: string; file: string; slug: string; expect: string }[] = [
  { id: 'ld1-1643398912743-1643398938484-0', file: '5e', slug: 'doraemon', expect: 'Doraemon Air Cannon' },
  { id: 'ld1-1643398912743-1643398938485-0', file: '93', slug: 'doraemon', expect: 'Tell Me Doraemon & Pippo' },
  { id: 'ld1-1643398912743-1643398938486-0', file: 'd0', slug: 'doraemon', expect: 'Doraemon & Pippo Stamper' },
];

type Field = { label: string; content: string };

export interface SmithsonianObject {
  id: string;
  slug: string;
  title: string;
  date: string | null;
  maker: string | null;
  place: string | null;
  objectType: string | null;
  /** The collection set the museum files it in. */
  set: string | null;
  catalogNumber: string | null;
  onView: boolean;
  /** The record's persistent link. */
  url: string;
}

const first = (fields: Field[] | undefined, label: string) => fields?.find((f) => f.label === label)?.content ?? null;

async function main() {
  const objects: SmithsonianObject[] = [];
  for (const file of [...new Set(PICKS.map((p) => p.file))]) {
    const res = await fetch(`${BUCKET}/${file}.txt`);
    if (!res.ok) throw new Error(`${file}.txt: HTTP ${res.status}`);
    const lines = (await res.text()).split('\n');
    for (const pick of PICKS.filter((p) => p.file === file)) {
      const line = lines.find((l) => l.includes(`"${pick.id}"`));
      if (!line) throw new Error(`${pick.id} not in ${file}.txt`);
      const r = JSON.parse(line);
      const ft = r.content.freetext ?? {};
      const title: string = r.title ?? r.content.descriptiveNonRepeating?.title?.content;
      if (title !== pick.expect) throw new Error(`${pick.id}: "${title}" is not "${pick.expect}"`);
      const location = first(ft.notes, 'Location');
      objects.push({
        id: pick.id,
        slug: pick.slug,
        title,
        date: first(ft.date, 'date made'),
        maker: first(ft.name, 'maker'),
        place: first(ft.place, 'place made'),
        objectType: first(ft.objectType, 'Object Name'),
        set: first(ft.setName, 'See more items in'),
        catalogNumber: first(ft.identifier, 'catalog number'),
        onView: !!location && !/not on view/i.test(location),
        url: r.content.descriptiveNonRepeating.guid,
      });
    }
  }
  objects.sort((a, b) => (a.catalogNumber ?? '').localeCompare(b.catalogNumber ?? ''));
  for (const o of objects) console.log(`${o.catalogNumber} ${o.date} ${o.title} · ${o.maker} · ${o.place} · ${o.set}`);
  if (CHECK) return;
  const doc = {
    source: 'Smithsonian Open Access, National Museum of American History (CC0)',
    retrieved: new Date().toISOString().slice(0, 10),
    objects,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
