/**
 * Count how often each series' books were borrowed from the Seattle Public
 * Library, year by year, and write the counts to data/seattle-checkouts.json.
 *
 *   npx tsx scripts/import-seattle-checkouts.ts          # fetch and write
 *   npx tsx scripts/import-seattle-checkouts.ts --check  # fetch and report only
 *
 * Source: "Checkouts by Title", City of Seattle open data (data.seattle.gov,
 * dataset tmmm-ytt6, Socrata API, keyless; public domain). One row per title,
 * format and month since April 2005: physical items from the library's own
 * catalogue, and e-books and audiobooks from its digital vendors.
 *
 * Matching. A checkout counts for a series only when
 *   1. its title contains one of the series' titles (English or romanized), and
 *   2. its creator field names one of the series' creators — in the Library
 *      of Congress heading the catalogue uses ("Arakawa, Hiromu, 1973-"),
 *      taken from data/loc-authorities.json, or as "Hiromu Arakawa", the form
 *      the e-book vendors use; and
 *   3. it is a book or e-book (materialtype BOOK or EBOOK), not a disc or
 *      an audiobook.
 * The creator test is what keeps Urasawa's Monster apart from every other
 * book called Monster. Series with fewer than MIN checkouts in all are left
 * out: a handful usually means one stray edition, not a run.
 */

import fs from "fs";
import path from "path";

const DATA = path.join(process.cwd(), "data");
const OUT = path.join(DATA, "seattle-checkouts.json");
const CHECK = process.argv.includes("--check");
const API = "https://data.seattle.gov/resource/tmmm-ytt6.json";
const MIN = 50;

interface WorkRow {
  slug: string;
  title: string;
  altTitles: string[];
  creatorSlugs: string[];
}
interface CreatorRow {
  slug: string;
  name: string;
}

export interface SeattleCheckouts {
  total: number;
  /** Checkouts per calendar year; the last year may be partial. */
  years: Record<string, number>;
  /** Books and e-books separately. */
  books: number;
  ebooks: number;
}

const soql = (s: string) => s.replace(/'/g, "''").toUpperCase();
const plain = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "");

/** The forms a creator's name takes in the catalogue. */
function creatorForms(c: CreatorRow, heading: string | undefined): string[] {
  const forms = new Set<string>();
  const parts = c.name.trim().split(/\s+/);
  if (heading)
    forms.add(heading.replace(/,\s*(?:\d{4}|active|b\.|d\.).*$/, "").trim());
  if (parts.length >= 2) {
    forms.add(`${parts[parts.length - 1]}, ${parts.slice(0, -1).join(" ")}`);
    forms.add(c.name.trim());
  } else forms.add(c.name.trim());
  // With and without macrons: the vendors drop them.
  return [...new Set([...forms].flatMap((f) => [f, plain(f)]))];
}

async function query(
  where: string,
): Promise<{ checkoutyear: string; materialtype: string; n: string }[]> {
  const url = `${API}?$select=checkoutyear,materialtype,sum(checkouts)%20as%20n&$where=${encodeURIComponent(where)}&$group=checkoutyear,materialtype&$limit=500`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "catzye-data-import/1.0" },
      });
      if (res.ok) return res.json();
    } catch {
      // A dropped connection is retried like a refused one.
    }
    await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
  }
  throw new Error(`Seattle open data failed for ${where}`);
}

async function main() {
  const works: WorkRow[] = JSON.parse(
    fs.readFileSync(path.join(DATA, "works.json"), "utf8"),
  );
  const creators: CreatorRow[] = JSON.parse(
    fs.readFileSync(path.join(DATA, "creators.json"), "utf8"),
  );
  const headings = new Map<string, string>(
    (
      JSON.parse(
        fs.readFileSync(path.join(DATA, "loc-authorities.json"), "utf8"),
      ).authorities as { slug: string; heading: string }[]
    ).map((a) => [a.slug, a.heading]),
  );
  const bySlug = new Map(creators.map((c) => [c.slug, c]));

  const out: Record<string, SeattleCheckouts> = {};
  // SEATTLE_CACHE=<file> keeps each series' result as it arrives, so a run
  // cut short (the full list takes a while) resumes where it stopped.
  const cachePath = process.env.SEATTLE_CACHE;
  const cache: Record<string, SeattleCheckouts | null> =
    cachePath && fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, "utf8")) : {};
  const queue = [...works];
  const worker = async () => {
    while (queue.length) {
      const w = queue.shift()!;
      if (w.slug in cache) {
        const c = cache[w.slug];
        if (c) out[w.slug] = c;
        continue;
      }
      // Each title, and its part before a colon ("Frieren: Beyond Journey's End" → "Frieren").
      const titles = [
        ...new Set(
          [w.title, ...(w.altTitles ?? [])]
            .map((t) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'))
            // The catalogue writes "Hunter x hunter" and "Nausicaa" as well as "×" and "ä".
            .flatMap((t) => [t, t.split(":")[0].trim()])
            .flatMap((t) => [t, plain(t).replace(/×/g, "x")])
            .filter((t) => /^[\x20-\x7eōūāīēŌŪĀĪĒ]+$/.test(t) && t.length >= 4),
        ),
      ];
      const forms = w.creatorSlugs.flatMap((s) =>
        bySlug.get(s) ? creatorForms(bySlug.get(s)!, headings.get(s)) : [],
      );
      if (!titles.length || !forms.length) {
        console.log(
          `${w.slug.padEnd(40)}       — (no usable title or creator)`,
        );
        continue;
      }
      const where = [
        `(${titles.map((t) => `upper(title) like '%${soql(t)}%'`).join(" OR ")})`,
        `(${forms.map((f) => `upper(creator) like '${f.includes(",") ? "" : "%"}${soql(f)}%'`).join(" OR ")})`,
        `materialtype in ('BOOK','EBOOK')`,
      ].join(" AND ");
      const rows = await query(where);
      const years: Record<string, number> = {};
      let books = 0;
      let ebooks = 0;
      for (const r of rows) {
        const n = Number(r.n);
        years[r.checkoutyear] = (years[r.checkoutyear] ?? 0) + n;
        if (r.materialtype === "BOOK") books += n;
        else ebooks += n;
      }
      const total = books + ebooks;
      if (total >= MIN) {
        out[w.slug] = {
          total,
          years: Object.fromEntries(
            Object.entries(years).sort(([a], [b]) => a.localeCompare(b)),
          ),
          books,
          ebooks,
        };
      }
      if (cachePath) {
        cache[w.slug] = out[w.slug] ?? null;
        fs.writeFileSync(cachePath, JSON.stringify(cache));
      }
      console.log(`${w.slug.padEnd(40)} ${String(total).padStart(7)}`);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);

  const n = Object.keys(out).length;
  console.log(`\n${n} of ${works.length} series with ${MIN}+ checkouts`);
  if (CHECK) return;
  const doc = {
    source:
      'City of Seattle open data, Seattle Public Library "Checkouts by Title" (tmmm-ytt6)',
    retrieved: new Date().toISOString().slice(0, 10),
    series: Object.fromEntries(
      Object.entries(out).sort(([a], [b]) => a.localeCompare(b)),
    ),
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + "\n");
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
