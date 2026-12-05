/**
 * Copy the Freer Gallery of Art's open-access Edo-period pictures into
 * data/freer-collection.json.
 *
 *   npx tsx scripts/import-freer-collection.ts          # fetch and write
 *   npx tsx scripts/import-freer-collection.ts --check  # fetch and report only
 *
 * Source: Smithsonian Open Access, the bulk metadata release the Smithsonian
 * publishes on AWS (s3://smithsonian-open-access, unit "nmaa" — the National
 * Museum of Asian Art, which holds the Freer). The Smithsonian is a U.S.
 * federal trust; this release is CC0, metadata and images alike, and needs no
 * API key. Nothing in the output is written by us: titles, dates, media and
 * the museum's own label texts are copied as published.
 *
 * Selection: objects from Japan with at least one CC0 image that the museum
 * tags ukiyo-e, or whose artist is one of the painters lib/collections.ts
 * writes about. Each object is filed into one of those groups by its artist.
 * Images are not copied — pages load them from ids.si.edu at the size needed.
 */

import fs from 'fs';
import path from 'path';
import { COLLECTION_GROUPS, groupForArtist } from '@/lib/collection-groups';

const OUT = path.join(process.cwd(), 'data', 'freer-collection.json');
const CHECK = process.argv.includes('--check');
const BUCKET = 'https://smithsonian-open-access.s3-us-west-2.amazonaws.com/metadata/edan/nmaa';

type Field = { label: string; content: string };

interface EdanRecord {
  content: {
    freetext?: Record<string, Field[]>;
    indexedStructured?: { topic?: string[] };
    descriptiveNonRepeating: {
      record_ID: string;
      record_link?: string;
      title?: { content: string };
      online_media?: {
        media?: {
          type: string;
          idsId?: string;
          width?: number;
          height?: number;
          usage?: { access?: string };
          altTextAccessibility?: string;
        }[];
      };
    };
  };
}

export interface FreerObject {
  id: string;
  accession: string;
  title: string;
  artist: string | null;
  /** The artist name as the museum prints it, kanji included. */
  artistFull: string | null;
  date: string | null;
  period: string | null;
  medium: string | null;
  type: string | null;
  dimensions: string | null;
  /** The museum's own wall label, when it has published one. */
  label: string | null;
  image: string;
  imageWidth: number | null;
  imageHeight: number | null;
  alt: string | null;
  link: string;
  credit: string | null;
  group: string;
}

/** The museum italicises work titles with <em>; a title here is plain text. */
const plain = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();

const first = (ft: Record<string, Field[]>, key: string, label?: string) =>
  (ft[key] ?? []).find((f) => !label || f.label === label)?.content?.trim() || null;

function toObject(r: EdanRecord): FreerObject | null {
  const d = r.content.descriptiveNonRepeating;
  const ft = r.content.freetext ?? {};
  if (!(ft.place ?? []).some((p) => /Japan/.test(p.content))) return null;
  const image = (d.online_media?.media ?? []).find((m) => m.type === 'Images' && m.usage?.access === 'CC0' && m.idsId);
  if (!image) return null;

  const artistFull = first(ft, 'name');
  // "Katsushika Hokusai 葛飾北斎 (1760-1849)" → "Katsushika Hokusai"
  const artist = artistFull
    ? artistFull.replace(/\s*\(.*$/, '').replace(/[　-鿿豈-﫿].*$/, '').trim() || null
    : null;
  const ukiyoe = (r.content.indexedStructured?.topic ?? []).some((t) => /ukiyo/i.test(t));
  const group = groupForArtist(artist, ukiyoe);
  if (!group) return null;

  const accession = first(ft, 'identifier', 'Accession Number') ?? d.record_ID.replace(/^fsg_/, '');
  return {
    id: d.record_ID,
    accession,
    title: plain(d.title?.content ?? accession),
    artist,
    artistFull,
    date: first(ft, 'date', 'Date'),
    period: first(ft, 'date', 'Period'),
    medium: first(ft, 'physicalDescription', 'Medium'),
    type: first(ft, 'objectType'),
    dimensions: first(ft, 'physicalDescription', 'Dimensions'),
    label: first(ft, 'notes', 'Label'),
    image: image.idsId!,
    imageWidth: image.width ?? null,
    imageHeight: image.height ?? null,
    alt: image.altTextAccessibility ?? null,
    link: d.record_link ?? `https://asia.si.edu/object/${accession}/`,
    credit: first(ft, 'creditLine'),
    group,
  };
}

async function fetchShard(hex: string): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(`${BUCKET}/${hex}.txt`);
    if (res.ok) return res.text();
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
  throw new Error(`Smithsonian bucket failed for shard ${hex}`);
}

async function main() {
  const shards = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
  const objects: FreerObject[] = [];
  for (let i = 0; i < shards.length; i += 16) {
    const texts = await Promise.all(shards.slice(i, i + 16).map(fetchShard));
    for (const text of texts) {
      for (const line of text.split('\n')) {
        if (!line.trim()) continue;
        const obj = toObject(JSON.parse(line) as EdanRecord);
        if (obj) objects.push(obj);
      }
    }
  }

  // Stable order: by group as lib/collections lists them, then accession.
  const order = new Map(COLLECTION_GROUPS.map((g, i) => [g.slug, i]));
  objects.sort((a, b) => order.get(a.group)! - order.get(b.group)! || a.accession.localeCompare(b.accession, 'en', { numeric: true }));

  for (const g of COLLECTION_GROUPS) {
    const n = objects.filter((o) => o.group === g.slug).length;
    console.log(`${g.slug.padEnd(22)} ${n}`);
  }
  console.log(`${objects.length} objects, ${objects.filter((o) => o.label).length} with a museum label.`);

  if (!CHECK) {
    const payload = {
      source: 'Smithsonian Open Access — National Museum of Asian Art (Freer Gallery of Art)',
      licence: 'CC0',
      retrieved: new Date().toISOString().slice(0, 10),
      objects,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
