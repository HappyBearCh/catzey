/**
 * Match series in data/works.json to their Library of Congress work records
 * (name-title authorities, "Miura, Kentarō. Beruseruku") and write them to
 * data/loc-works.json.
 *
 *   npx tsx scripts/import-loc-works.ts          # fetch and write
 *   npx tsx scripts/import-loc-works.ts --check  # fetch and report only
 *
 * Source: id.loc.gov, public and keyless. Run scripts/import-loc-authorities.ts
 * first: a work record is accepted only when
 *   1. its name part is, character for character, the authorized heading this
 *      site already matched for one of the series' creators; and
 *   2. its title, or one of the titles LoC records as a variant, equals one of
 *      the series' own titles (English, romanized or Japanese script).
 * Exact equality, not containment, so spin-offs, fan books and art books —
 * "Kimetsu no yaiba gaiden" — are left out. LoC usually keeps a second record
 * for the English edition (heading + ". English"); it is kept alongside.
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'loc-works.json');
const CHECK = process.argv.includes('--check');

interface WorkRow {
  slug: string;
  title: string;
  altTitles: string[];
  creatorSlugs: string[];
}
interface Authority {
  slug: string;
  heading: string;
}
interface Hit {
  aLabel: string;
  uri: string;
  token: string;
  more?: { variantLabels?: string[]; rdftypes?: string[] };
}

export interface LocWorkRecord {
  lccn: string;
  uri: string;
  label: string;
  /** The title as LoC files it, without the creator's heading. */
  title: string;
  variants: string[];
}

export interface LocWork {
  slug: string;
  creator: string;
  work: LocWorkRecord | null;
  english: LocWorkRecord | null;
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9぀-ヿ㐀-鿿]/g, '')
    .replace(/o[hu](?![aeiou])/g, 'o')
    .replace(/uu/g, 'u');

/** "Oda, Eiichirō, 1975- One piece. English" minus the heading → "One piece. English". */
function titlePart(label: string, heading: string): string | null {
  if (!label.startsWith(heading)) return null;
  return label.slice(heading.length).replace(/^[.,\s]+/, '').trim() || null;
}

async function suggest(q: string): Promise<Hit[]> {
  const url = `https://id.loc.gov/authorities/names/suggest2?q=${encodeURIComponent(q)}&searchtype=keyword&rdftype=NameTitle&count=20`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url);
    if (res.ok) return ((await res.json()) as { hits?: Hit[] }).hits ?? [];
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
  throw new Error(`id.loc.gov failed for ${q}`);
}

/**
 * LoC adds the language of a translation after the title, sometimes followed
 * by a translator or edition: "Mezon ikkoku. English (Treyvaud)",
 * "Botchi za rokku! English", "Kozure ōkami. English. (Lewis)".
 */
const ENGLISH = /(?:[.!?]\s*|\s+)English\b.*$/;
const ENGLISH_PUBLISHER =
  /^(.*?)\s*\((?:VIZ Media|Viz Media|VIZ|Tokyopop|TOKYOPOP|Dark Horse(?: Comics)?|Kodansha (?:USA|Comics)|Yen Press|Seven Seas(?: Entertainment)?|Vertical(?:, Inc\.)?|Del Rey)\)$/;
const stripEnglish = (s: string) => s.replace(ENGLISH, (m) => (m.startsWith('!') || m.startsWith('?') ? m[0] : '')).trim();

function record(hit: Hit, heading: string, title: string): LocWorkRecord {
  const variants = (hit.more?.variantLabels ?? [])
    .map((v) => titlePart(v, heading))
    .filter((v): v is string => !!v)
    .map(stripEnglish);
  return {
    lccn: hit.token,
    uri: hit.uri.replace(/^http:/, 'https:'),
    label: hit.aLabel,
    title,
    variants: [...new Set(variants)].filter((v) => v !== title).slice(0, 8),
  };
}

async function main() {
  const works = JSON.parse(fs.readFileSync(path.join(DATA, 'works.json'), 'utf8')) as WorkRow[];
  const authorities = new Map(
    (JSON.parse(fs.readFileSync(path.join(DATA, 'loc-authorities.json'), 'utf8')).authorities as Authority[]).map(
      (a) => [a.slug, a],
    ),
  );

  const found: LocWork[] = [];
  const missed: string[] = [];

  for (const w of works) {
    const ours = new Set([w.title, ...w.altTitles].map(fold).filter((t) => t.length >= 2));
    let result: LocWork | null = null;

    for (const cs of w.creatorSlugs) {
      const a = authorities.get(cs);
      if (!a) continue;
      const name = a.heading.replace(/,\s*[\d?-]+.*$/, '').replace(/\s*\([^)]*\)/g, '');
      const romanized = [w.title, ...w.altTitles].filter((t) => /[a-z]/i.test(t));
      const seen = new Map<string, Hit>();
      for (const t of romanized) {
        for (const h of await suggest(`${name} ${t}`)) seen.set(h.token, h);
        await new Promise((r) => setTimeout(r, 200));
      }

      // Score each record: its own title equal to ours beats a variant that is;
      // a plain translation beats one qualified by translator or edition.
      type Cand = { rec: LocWorkRecord; score: number };
      let bestWork: Cand | null = null;
      let bestEnglish: Cand | null = null;
      for (const h of seen.values()) {
        const part = titlePart(h.aLabel, a.heading);
        if (!part) continue;
        // An English edition can also be filed under its publisher's name
        // instead of ". English": "Kubo, Tite. Bleach (VIZ Media)". Only the
        // English-language manga publishers count; a Japanese publisher in
        // brackets marks a reissue series, which stays out (below).
        const byPublisher = part.match(ENGLISH_PUBLISHER);
        const isEnglish = ENGLISH.test(part) || !!byPublisher;
        const base = byPublisher ? byPublisher[1] : isEnglish ? stripEnglish(part) : part;
        // Other translations ("… French") are not the work.
        if (!isEnglish && /\.\s*(French|German|Spanish|Italian|Chinese|Korean|Portuguese|Polish|Thai|Indonesian|Vietnamese)\b/.test(part)) continue;
        // Collections ("Short stories. Selections") and publishers' reissue series
        // ("Hakaba Kitarō shirīzu (Satō Purodakushon)") list a series as a
        // variant without being it.
        if (/\b(Selections|Works|Short stories|Novels)\b/.test(base)) continue;
        if (!isEnglish && /\(/.test(base)) continue;
        const variants = (h.more?.variantLabels ?? [])
          .map((v) => titlePart(v, a.heading))
          .filter((v): v is string => !!v)
          .map(stripEnglish);
        const own = ours.has(fold(base));
        if (!own && !variants.some((t) => ours.has(fold(t)))) continue;
        const qualified = isEnglish && !/^(?:[.!?]\s*|\s+)English$/.test(part.slice(part.search(ENGLISH)));
        const score = (own ? 2 : 0) + (qualified ? 0 : 1);
        const cand = { rec: record(h, a.heading, base), score };
        if (isEnglish) {
          if (!bestEnglish || score > bestEnglish.score) bestEnglish = cand;
        } else if (!bestWork || score > bestWork.score) bestWork = cand;
      }
      const work = bestWork?.rec ?? null;
      const english = bestEnglish?.rec ?? null;
      if (work || english) {
        result = { slug: w.slug, creator: cs, work, english };
        break;
      }
    }

    if (result) {
      found.push(result);
      console.log(
        `${result.work ? '✓' : ' '}${result.english ? 'E' : ' '} ${w.slug.padEnd(32)} ${result.work?.label ?? result.english?.label}`,
      );
    } else {
      missed.push(w.slug);
    }
  }

  console.log(`\nMatched ${found.length} of ${works.length} series (${found.filter((f) => f.work).length} with an original-language record, ${found.filter((f) => f.english).length} with an English-edition record).`);
  console.log(`No record found (${missed.length}): ${missed.join(', ')}`);

  if (!CHECK) {
    found.sort((a, b) => a.slug.localeCompare(b.slug));
    const payload = {
      source: 'Library of Congress Name Authority File, name-title records (id.loc.gov)',
      retrieved: new Date().toISOString().slice(0, 10),
      works: found,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
