/**
 * Copy the Smithsonian's open-access Edo-period pictures — paintings from the
 * Freer Gallery of Art, woodblock prints from Cooper Hewitt — into
 * data/smithsonian-collection.json.
 *
 *   npx tsx scripts/import-smithsonian-collection.ts          # fetch and write
 *   npx tsx scripts/import-smithsonian-collection.ts --check  # fetch and report only
 *
 * Source: Smithsonian Open Access, the bulk metadata release the Smithsonian
 * publishes on AWS (s3://smithsonian-open-access, units "nmaa" — the National
 * Museum of Asian Art, which holds the Freer — and "chndm", Cooper Hewitt,
 * Smithsonian Design Museum). The Smithsonian is a U.S.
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

const OUT = path.join(process.cwd(), 'data', 'smithsonian-collection.json');
const CHECK = process.argv.includes('--check');
const BUCKET = 'https://smithsonian-open-access.s3-us-west-2.amazonaws.com/metadata/edan';
/** Bucket unit → the museum slug stored on each object (see MUSEUMS in lib/collections). */
const UNITS = [
  ['nmaa', 'freer'],
  ['chndm', 'cooper-hewitt'],
] as const;
type Museum = (typeof UNITS)[number][1];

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

export interface CollectionObject {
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
  museum: Museum;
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

function toObject(r: EdanRecord, museum: Museum): CollectionObject | null {
  const d = r.content.descriptiveNonRepeating;
  const ft = r.content.freetext ?? {};
  if (!(ft.place ?? []).some((p) => /Japan/.test(p.content))) return null;
  const image = (d.online_media?.media ?? []).find((m) => m.type === 'Images' && m.usage?.access === 'CC0' && m.idsId);
  if (!image) return null;

  const artistFull = first(ft, 'name');
  // "Katsushika Hokusai 葛飾北斎 (1760-1849)" → "Katsushika Hokusai";
  // Cooper Hewitt's "Utagawa Kunisada, Japanese, 1786 – 1864" → "Utagawa Kunisada"
  const artist = artistFull
    ? artistFull.replace(/,\s*(?:Japanese\b|\d{4}).*$/, '').replace(/\s*\(.*$/, '').replace(/[　-鿿豈-﫿].*$/, '').trim() || null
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
    // The Freer publishes wall labels; Cooper Hewitt a catalogue description.
    label: first(ft, 'notes', 'Label') ?? first(ft, 'notes', 'Description'),
    image: image.idsId!,
    imageWidth: image.width ?? null,
    imageHeight: image.height ?? null,
    alt: image.altTextAccessibility ?? null,
    link: d.record_link ?? `https://asia.si.edu/object/${accession}/`,
    credit: first(ft, 'creditLine'),
    group,
    museum,
  };
}

async function fetchShard(unit: string, hex: string): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${BUCKET}/${unit}/${hex}.txt`);
      if (res.ok) return await res.text();
    } catch {
      // A dropped connection mid-shard; retried below like an HTTP error.
    }
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
  throw new Error(`Smithsonian bucket failed for ${unit}/${hex}`);
}

async function main() {
  const shards = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
  const objects: CollectionObject[] = [];
  for (const [unit, museum] of UNITS) {
    for (let i = 0; i < shards.length; i += 16) {
      const texts = await Promise.all(shards.slice(i, i + 16).map((h) => fetchShard(unit, h)));
      for (const text of texts) {
        for (const line of text.split('\n')) {
          // Cheap pre-filter: most of Cooper Hewitt's shards are European design.
          if (!line.trim() || !line.includes('Japan')) continue;
          const obj = toObject(JSON.parse(line) as EdanRecord, museum);
          if (obj) objects.push(obj);
        }
      }
    }
  }

  // Stable order: by group as lib/collections lists them, then accession.
  const order = new Map(COLLECTION_GROUPS.map((g, i) => [g.slug, i]));
  const museums = new Map(UNITS.map(([, m], i) => [m as string, i]));
  objects.sort((a, b) => order.get(a.group)! - order.get(b.group)! || museums.get(a.museum)! - museums.get(b.museum)! || a.accession.localeCompare(b.accession, 'en', { numeric: true }));

  for (const g of COLLECTION_GROUPS) {
    const n = objects.filter((o) => o.group === g.slug).length;
    console.log(`${g.slug.padEnd(22)} ${n}`);
  }
  for (const [, m] of UNITS) console.log(`${m.padEnd(22)} ${objects.filter((o) => o.museum === m).length}`);
  console.log(`${objects.length} objects, ${objects.filter((o) => o.label).length} with a museum label.`);

  if (!CHECK) {
    const payload = {
      source: 'Smithsonian Open Access — Freer Gallery of Art (National Museum of Asian Art); Cooper Hewitt, Smithsonian Design Museum',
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
