import collectionData from '@/data/smithsonian-collection.json';
import locData from '@/data/loc-authorities.json';
import locTermsData from '@/data/loc-terms.json';
import locWorksData from '@/data/loc-works.json';
import { COLLECTION_GROUPS, type CollectionGroup } from '@/lib/collection-groups';
import { reduce } from '@/lib/numerology';
import { titleValue, titleNumbers } from '@/lib/number-groups';

// U.S. public datasets the reference draws on. All are committed snapshots,
// refreshed by a script and read synchronously like every other data file, so
// the pages stay static and work offline:
//
//   data/smithsonian-collection.json
//                                Smithsonian Open Access (CC0) — Edo-period
//                                paintings in the Freer Gallery of Art and
//                                woodblock prints at Cooper Hewitt.
//                                scripts/import-smithsonian-collection.ts
//   data/loc-authorities.json   Library of Congress Name Authority File —
//                                the national library's record of each creator.
//                                scripts/import-loc-authorities.ts
//   data/loc-terms.json         Library of Congress Genre/Form Terms and
//                                Subject Headings, paired by hand to glossary
//                                entries. scripts/import-loc-terms.ts
//   data/loc-works.json         Library of Congress name-title records — the
//                                title each series is catalogued under.
//                                scripts/import-loc-works.ts

export { COLLECTION_GROUPS, type CollectionGroup };

export interface CollectionObject {
  id: string;
  accession: string;
  title: string;
  artist: string | null;
  artistFull: string | null;
  date: string | null;
  period: string | null;
  medium: string | null;
  type: string | null;
  dimensions: string | null;
  label: string | null;
  image: string;
  imageWidth: number | null;
  imageHeight: number | null;
  alt: string | null;
  link: string;
  credit: string | null;
  group: string;
  museum: MuseumSlug;
}

export type MuseumSlug = 'freer' | 'cooper-hewitt';

/** The two Smithsonian museums the pictures come from. */
export const MUSEUMS: Record<MuseumSlug, { name: string; short: string; holds: string }> = {
  freer: { name: 'Freer Gallery of Art', short: 'Freer', holds: 'paintings' },
  'cooper-hewitt': { name: 'Cooper Hewitt, Smithsonian Design Museum', short: 'Cooper Hewitt', holds: 'woodblock prints' },
};

export interface LocAuthority {
  slug: string;
  lccn: string;
  uri: string;
  heading: string;
  nativeLabels: string[];
  birthDate: string | null;
  deathDate: string | null;
  birthPlace: string | null;
  occupations: string[];
  fields: string[];
  matchedBy: 'native-script' | 'romanized+year' | 'romanized+work' | 'reviewed';
  /** For a reviewed match: the citation in LoC's own record that settles it. */
  evidence?: string;
}

const OBJECTS = collectionData.objects as CollectionObject[];
export const COLLECTION_RETRIEVED: string = collectionData.retrieved;

const AUTHORITIES = new Map((locData.authorities as LocAuthority[]).map((a) => [a.slug, a]));
export const LOC_RETRIEVED: string = locData.retrieved;

// ── Smithsonian pictures ─────────────────────────────────────────────────────

/** A Smithsonian image at a bounded size; ids.si.edu scales on request. */
export function imageUrl(obj: Pick<CollectionObject, 'image'>, max = 480): string {
  return `https://ids.si.edu/ids/deliveryService?id=${encodeURIComponent(obj.image)}&max=${max}`;
}

export function getAllObjects(): CollectionObject[] {
  return OBJECTS;
}

export function getCollectionGroup(slug: string): CollectionGroup | undefined {
  return COLLECTION_GROUPS.find((g) => g.slug === slug);
}

export function getObjectsInGroup(slug: string): CollectionObject[] {
  // Objects with the museum's own label first: they have the most to say.
  return OBJECTS.filter((o) => o.group === slug).sort((a, b) => Number(!!b.label) - Number(!!a.label));
}

/**
 * The year a picture was made, when the museum records exactly one ("1839").
 * "ca. 1814-1815", ranges and centuries give none: a figure has to be the
 * work's own, not an estimate of it.
 */
export function datedYear(obj: Pick<CollectionObject, 'date'>): number | null {
  const m = obj.date?.match(/^(\d{4})$/);
  return m ? Number(m[1]) : null;
}

/**
 * Where a picture is shelved. The site's rule is that a figure the work
 * carries in its own right outranks its title's letters, and the one figure
 * every dated painting carries is its year. Undated pictures fall back to the
 * title, like every other text here.
 */
export function objectShelf(obj: CollectionObject): { value: number; by: 'year' | 'title'; raw: number } {
  const year = datedYear(obj);
  if (year) {
    const raw = String(year)
      .split('')
      .reduce((s, d) => s + Number(d), 0);
    return { value: reduce(raw), by: 'year', raw: year };
  }
  return { value: titleValue(obj.title), by: 'title', raw: titleNumbers(obj.title).raw };
}

export function getObjectsOnShelf(n: number): CollectionObject[] {
  return OBJECTS.filter((o) => objectShelf(o).value === n);
}

/** The groups that write about a given learn guide, glossary term or creator. */
export function groupsRelatedTo(kind: keyof CollectionGroup['related'], slug: string): CollectionGroup[] {
  return COLLECTION_GROUPS.filter((g) => g.related[kind].includes(slug));
}

/** A few pictures to show for a group: labelled ones first, then the rest. */
export function sampleObjects(slug: string, n = 4): CollectionObject[] {
  return getObjectsInGroup(slug).slice(0, n);
}

// ── Library of Congress ──────────────────────────────────────────────────────

export function getLocAuthority(creatorSlug: string): LocAuthority | undefined {
  return AUTHORITIES.get(creatorSlug);
}

export function getAllLocAuthorities(): LocAuthority[] {
  return [...AUTHORITIES.values()];
}

function formatOne(raw: string): string | null {
  const m = raw.trim().match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?\??$/);
  if (!m) return null;
  if (!m[2]) return m[1];
  const month = new Date(Date.UTC(2000, Number(m[2]) - 1, 1)).toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' });
  return m[3] ? `${Number(m[3])} ${month} ${m[1]}` : `${month} ${m[1]}`;
}

/**
 * "1955-04-05" → "5 April 1955"; "1955" → "1955"; LoC's "19uu-08-21" → null.
 * Where the record holds two conflicting dates ("[1922-03-08,1924]") both are
 * shown, joined by "or" — the Library is recording a disagreement, not a date.
 */
export function formatLocDate(raw: string | null): string | null {
  if (!raw) return null;
  const parts = raw.replace(/^\[|\]$/g, '').split(',').map(formatOne);
  if (parts.some((p) => p === null)) return null;
  return parts.join(' or ');
}

/** The year, only when the record gives exactly one date. */
export function locYear(raw: string | null): number | null {
  const m = raw?.match(/^(\d{4})(?!.*,)/);
  return m ? Number(m[1]) : null;
}

// ── Library of Congress vocabularies ─────────────────────────────────────────

export interface LocTerm {
  id: string;
  scheme: 'genreForms' | 'subjects';
  uri: string;
  label: string;
  relation: 'same' | 'nearest';
  note: string | null;
  established: string | null;
  altLabels: string[];
  broader: { id: string; label: string }[];
  narrower: { id: string; label: string }[];
}

const TERMS = locTermsData.terms as Record<string, LocTerm[]>;
export const LOC_TERMS_RETRIEVED: string = locTermsData.retrieved;

export function getLocTerms(glossarySlug: string): LocTerm[] {
  return TERMS[glossarySlug] ?? [];
}

export function glossarySlugsWithLocTerms(): string[] {
  return Object.keys(TERMS);
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "November 2022" → 202211, for sorting. */
function monthKey(established: string): number {
  const [month, year] = established.split(' ');
  return Number(year) * 100 + MONTHS.indexOf(month) + 1;
}

/**
 * When the Library of Congress gave manga's genres a name of their own: every
 * genre/form term on the site that records its establishment date, oldest
 * first, with the glossary entries it is paired with.
 */
export function locGenreTimeline(): { term: LocTerm; glossary: string[] }[] {
  const byId = new Map<string, { term: LocTerm; glossary: string[] }>();
  for (const [slug, terms] of Object.entries(TERMS)) {
    for (const t of terms) {
      if (t.scheme !== 'genreForms' || !t.established) continue;
      const row = byId.get(t.id) ?? { term: t, glossary: [] };
      row.glossary.push(slug);
      byId.set(t.id, row);
    }
  }
  return [...byId.values()].sort((a, b) => monthKey(a.term.established!) - monthKey(b.term.established!));
}

// ── Library of Congress work records ─────────────────────────────────────────

export interface LocWorkRecord {
  lccn: string;
  uri: string;
  label: string;
  /** The title as the Library files it, without the creator's heading. */
  title: string;
  variants: string[];
}

export interface LocWork {
  slug: string;
  creator: string;
  /** The record for the Japanese original ("Miura, Kentarō. Beruseruku"). */
  work: LocWorkRecord | null;
  /** The record for the English translation ("… Beruseruku. English"). */
  english: LocWorkRecord | null;
}

const WORKS = new Map((locWorksData.works as LocWork[]).map((w) => [w.slug, w]));
export const LOC_WORKS_RETRIEVED: string = locWorksData.retrieved;

export function getLocWork(seriesSlug: string): LocWork | undefined {
  return WORKS.get(seriesSlug);
}

export function getAllLocWorks(): LocWork[] {
  return [...WORKS.values()];
}

/** The title a series is catalogued under: the original's record, else the translation's. */
export function locUniformTitle(w: LocWork): string {
  return (w.work ?? w.english)!.title;
}
