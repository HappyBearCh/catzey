import collectionData from '@/data/smithsonian-collection.json';
import locData from '@/data/loc-authorities.json';
import locTermsData from '@/data/loc-terms.json';
import locWorksData from '@/data/loc-works.json';
import locDatesData from '@/data/loc-dates.json';
import libraryData from '@/data/smithsonian-library.json';
import locCharactersData from '@/data/loc-characters.json';
import wikidataCharactersData from '@/data/wikidata-characters.json';
import wikidataAwardsData from '@/data/wikidata-awards.json';
import imlsData from '@/data/imls-grants.json';
import federalData from '@/data/federal-awards.json';
import nasaMangaData from '@/data/nasa-manga.json';
import uraaData from '@/data/uraa-notices.json';
import copyrightData from '@/data/copyright-records.json';
import smithsonianObjectsData from '@/data/smithsonian-objects.json';
import congressionalRecordData from '@/data/congressional-record.json';
import seattleData from '@/data/seattle-checkouts.json';
import restoredData from '@/data/restored-copyrights.json';
import cpscData from '@/data/cpsc-recalls.json';
import royaltyData from '@/data/royalty-proceedings.json';
import exhibitionData from '@/data/exhibition-notices.json';
import courtData from '@/data/court-records.json';
import ericData from '@/data/eric-studies.json';
import pubmedData from '@/data/pubmed-studies.json';
import nehData from '@/data/neh-grants.json';
import locClassesData from '@/data/loc-classes.json';
import locMagazinesData from '@/data/loc-magazines.json';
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
//   data/loc-dates.json         When each of those records was first made, and
//                                by which library. scripts/import-loc-dates.ts
//   data/smithsonian-library.json  Smithsonian Libraries catalogue records for
//                                books titled or about manga.
//                                scripts/import-smithsonian-library.ts
//   data/loc-characters.json    Library of Congress headings for series'
//                                characters. scripts/import-loc-characters.ts
//   data/neh-grants.json        National Endowment for the Humanities grants
//                                bearing on our pages. scripts/import-neh-grants.ts
//   data/loc-classes.json       Library of Congress Classification numbers that
//                                shelve manga. scripts/import-loc-classes.ts
//   data/loc-magazines.json     Library of Congress records for manga magazines
//                                and their paperback lines. scripts/import-loc-magazines.ts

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
 * Pictures per group page. 175 Hokusai cards on one page made a 800 KB
 * document with some 4,000 elements; sixty keeps each page light.
 */
export const COLLECTION_PAGE_SIZE = 60;

export function groupPageCount(slug: string): number {
  return Math.max(1, Math.ceil(getObjectsInGroup(slug).length / COLLECTION_PAGE_SIZE));
}

export function groupPageHref(slug: string, page: number): string {
  return page <= 1 ? `/collections/${slug}` : `/collections/${slug}/page/${page}`;
}

/** The page of its group a picture appears on, with its card's anchor. */
export function objectHref(o: CollectionObject): string {
  const i = getObjectsInGroup(o.group).findIndex((x) => x.id === o.id);
  return `${groupPageHref(o.group, Math.floor(Math.max(0, i) / COLLECTION_PAGE_SIZE) + 1)}#${o.accession}`;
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

// ── When the records were made ───────────────────────────────────────────────

const DATES = locDatesData.dates as Record<string, { created: string; by: string | null }>;
const ORGS = locDatesData.organizations as Record<string, string | null>;
export const LOC_DATES_RETRIEVED: string = locDatesData.retrieved;

/**
 * Records first made for someone else. The Library later attached the manga
 * creator to an existing record for a namesake, so the record's creation date
 * belongs to the namesake. Checked by hand against the record's own citations.
 */
export const BORROWED_RECORDS: Record<string, string> = {
  n88135196:
    'The record was made in 1988 for the author of Yuketsu kensa no jitsugi, a 1983 handbook on blood-transfusion testing, and still cites that book; the creator of Sailor Moon was born in 1967 and was later added to it.',
};

export interface LocRecordDate {
  created: string;
  /** The library that made the record, as the Library's vocabulary names it; null when unnamed. */
  library: string | null;
  isLoc: boolean;
}

export function locRecordDate(lccn: string): LocRecordDate | null {
  if (BORROWED_RECORDS[lccn]) return null;
  const d = DATES[lccn];
  if (!d) return null;
  return { created: d.created, library: d.by ? (ORGS[d.by] ?? null) : null, isLoc: !!d.by?.startsWith('dlc') };
}

/** "United States, Library of Congress, Regional …" → "the Library of Congress"; others as named. */
export function libraryName(d: LocRecordDate): string {
  if (d.isLoc) return 'the Library of Congress';
  return d.library ?? 'a contributing library';
}

export interface CatalogueYear {
  year: number;
  loc: number;
  other: number;
  /** Creator slugs first catalogued that year. */
  creators: string[];
}

/**
 * Creators by the year the Library's file first got a record for them, split
 * by who made it. Borrowed records are left out: their year is a namesake's.
 */
export function creatorCatalogueYears(): CatalogueYear[] {
  const years = new Map<number, CatalogueYear>();
  for (const a of AUTHORITIES.values()) {
    const d = locRecordDate(a.lccn);
    if (!d) continue;
    const y = Number(d.created.slice(0, 4));
    const row = years.get(y) ?? { year: y, loc: 0, other: 0, creators: [] };
    if (d.isLoc) row.loc++;
    else row.other++;
    row.creators.push(a.slug);
    years.set(y, row);
  }
  const all = [...years.values()].sort((a, b) => a.year - b.year);
  if (all.length === 0) return [];
  // Fill the gaps so the axis is continuous.
  const out: CatalogueYear[] = [];
  for (let y = all[0].year; y <= all[all.length - 1].year; y++) out.push(years.get(y) ?? { year: y, loc: 0, other: 0, creators: [] });
  return out;
}

/** Who made the English-edition series records, by library, most first. */
export function englishRecordMakers(): { library: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const w of WORKS.values()) {
    if (!w.english) continue;
    const d = locRecordDate(w.english.lccn);
    if (!d) continue;
    const name = d.isLoc ? 'Library of Congress' : (d.library ?? 'Unnamed library');
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].map(([library, count]) => ({ library, count })).sort((a, b) => b.count - a.count);
}

// ── Books in the Smithsonian Libraries ───────────────────────────────────────

export interface LibraryBook {
  id: string;
  kind: 'printed' | 'study';
  title: string;
  by: string | null;
  /** A year, or the Libraries' own estimate written out; null when undated. */
  date: string | null;
  /** The catalogue record's title as the Libraries print it. */
  catalogueTitle: string;
  link: string;
  /** This site's creators the record names, as author or as subject. */
  creators: string[];
  /** This site's series the record's own title names. */
  series: string[];
  /** This site's glossary terms the title names as a word. */
  glossary: string[];
}

const BOOKS = libraryData.books as LibraryBook[];
export const LIBRARY_RETRIEVED: string = libraryData.retrieved;

/** The hand-picked shelf, in the order the import lists it. */
export function getLibraryBooks(kind?: LibraryBook['kind']): LibraryBook[] {
  return kind ? BOOKS.filter((b) => b.kind === kind) : BOOKS;
}

/** Books whose catalogue record names this creator, author or subject. */
export function getLibraryBooksForCreator(slug: string): LibraryBook[] {
  return BOOKS.filter((b) => b.creators.includes(slug));
}

/** Books whose title names this glossary term. */
export function getLibraryBooksForTerm(slug: string): LibraryBook[] {
  return BOOKS.filter((b) => b.glossary.includes(slug));
}

/** Books whose catalogue title names this series. */
export function getLibraryBooksForSeries(slug: string): LibraryBook[] {
  return BOOKS.filter((b) => b.series.includes(slug));
}

// ── Characters with their own heading ────────────────────────────────────────

export interface LocCharacter {
  lccn: string;
  uri: string;
  /** The heading without its "(Fictitious character)" qualifier. */
  heading: string;
  variants: string[];
}

const CHARACTERS = locCharactersData.characters as Record<string, LocCharacter[]>;
export const LOC_CHARACTERS_RETRIEVED: string = locCharactersData.retrieved;

export function getLocCharacters(seriesSlug: string): LocCharacter[] {
  return CHARACTERS[seriesSlug] ?? [];
}

export function getAllLocCharacters(): { slug: string; characters: LocCharacter[] }[] {
  return Object.entries(CHARACTERS).map(([slug, characters]) => ({ slug, characters }));
}

// ── Characters, from Wikidata ────────────────────────────────────────────────

export interface WikidataCharacter {
  qid: string;
  name: string;
}

const WD_CHARACTERS = wikidataCharactersData.series as Record<string, { qid: string; characters: WikidataCharacter[] }>;
export const WIKIDATA_CHARACTERS_RETRIEVED: string = wikidataCharactersData.retrieved;

/**
 * The best-documented characters of a series, as Wikidata names them, most
 * widely covered first (see scripts/import-wikidata-characters.ts).
 */
export function getWikidataCharacters(seriesSlug: string): WikidataCharacter[] {
  return WD_CHARACTERS[seriesSlug]?.characters ?? [];
}

export function wikidataUrl(qid: string): string {
  return `https://www.wikidata.org/wiki/${qid}`;
}

// ── Awards, from Wikidata ────────────────────────────────────────────────────

export interface WikidataAward {
  qid: string;
  label: string;
  year: number | null;
  /** The glossary entry for the award, when there is one. */
  entry: string | null;
}

const WD_AWARDS = wikidataAwardsData.series as Record<string, { qid: string; awards: WikidataAward[] }>;
const WD_CREATOR_AWARDS = wikidataAwardsData.creators as Record<string, { qid: string; awards: WikidataAward[] }>;

/** The Wikidata item and referenced awards of a creator. */
export function getWikidataCreatorAwards(creatorSlug: string): { qid: string; awards: WikidataAward[] } | null {
  return WD_CREATOR_AWARDS[creatorSlug] ?? null;
}

/** Creators here that Wikidata records as receiving the award with this glossary entry. */
export function getAwardCreatorWinners(entry: string): { slug: string; year: number | null }[] {
  return Object.entries(WD_CREATOR_AWARDS)
    .flatMap(([slug, v]) => v.awards.filter((a) => a.entry === entry).map((a) => ({ slug, year: a.year })))
    .sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.slug.localeCompare(b.slug));
}

export function getAllWikidataCreatorAwards(): { slug: string; qid: string; awards: WikidataAward[] }[] {
  return Object.entries(WD_CREATOR_AWARDS).map(([slug, v]) => ({ slug, ...v }));
}
export const WIKIDATA_AWARDS_RETRIEVED: string = wikidataAwardsData.retrieved;

/** The Wikidata item and referenced awards of a series (see scripts/import-wikidata-awards.ts). */
export function getWikidataAwards(seriesSlug: string): { qid: string; awards: WikidataAward[] } | null {
  return WD_AWARDS[seriesSlug] ?? null;
}

/** Series here that Wikidata records as winning the award with this glossary entry. */
export function getAwardWinners(entry: string): { slug: string; year: number | null }[] {
  return Object.entries(WD_AWARDS)
    .flatMap(([slug, v]) => v.awards.filter((a) => a.entry === entry).map((a) => ({ slug, year: a.year })))
    .sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.slug.localeCompare(b.slug));
}

export function getAllWikidataAwards(): { slug: string; qid: string; awards: WikidataAward[] }[] {
  return Object.entries(WD_AWARDS).map(([slug, v]) => ({ slug, ...v }));
}

// ── National Endowment for the Humanities grants ─────────────────────────────

export interface NehGrant {
  number: string;
  year: number;
  title: string;
  institution: string;
  place: string;
  program: string;
  /** Outright plus matching funds awarded, in dollars. */
  amount: number;
  director: string | null;
  /** The Endowment's own project description, when it published one. */
  description: string | null;
  links: { kind: 'creator' | 'glossary' | 'collection' | 'learn'; slug: string }[];
}

const GRANTS = nehData.grants as NehGrant[];
export const NEH_RETRIEVED: string = nehData.retrieved;
/** The decade files are listed on data.gov one dataset each; this search lists them all. */
export const NEH_DATASET_URL = 'https://catalog.data.gov/dataset/?q=NEH+grant+data';

export function getAllNehGrants(): NehGrant[] {
  return GRANTS;
}

export function getNehGrantsFor(kind: NehGrant['links'][number]['kind'], slug: string): NehGrant[] {
  return GRANTS.filter((g) => g.links.some((l) => l.kind === kind && l.slug === slug));
}

// ── Institute of Museum and Library Services awards ─────────────────────────

export interface ImlsGrant {
  logNumber: string;
  program: string;
  fiscalYear: number;
  amount: number;
  institution: string;
  city: string;
  state: string;
  description: string;
  url: string;
  links: { kind: 'learn' | 'glossary'; slug: string }[];
}

const IMLS_GRANTS = imlsData.grants as ImlsGrant[];
export const IMLS_RETRIEVED: string = imlsData.retrieved;
/** IMLS's award search, as data.gov lists it. */
export const IMLS_DATASET_URL = 'https://catalog.data.gov/dataset/search-awarded-grants';

export function getAllImlsGrants(): ImlsGrant[] {
  return IMLS_GRANTS;
}

export function getImlsGrantsFor(kind: ImlsGrant['links'][number]['kind'], slug: string): ImlsGrant[] {
  return IMLS_GRANTS.filter((g) => g.links.some((l) => l.kind === kind && l.slug === slug));
}

// ── Federal awards that name manga, from USAspending ─────────────────────────

export interface FederalAward {
  id: string;
  piid: string;
  kind: 'grant' | 'contract';
  agency: string;
  office: string | null;
  recipient: string;
  recordedRecipient: string;
  place: string;
  amount: number;
  date: string;
  summary: string;
  description: string;
  url: string;
  links: { kind: 'glossary' | 'learn'; slug: string }[];
  shownElsewhere?: 'neh' | 'imls';
  /** Where the record is read from: USAspending unless marked. */
  source?: 'nsf';
}

const FEDERAL_AWARDS = federalData.awards as FederalAward[];
export const FEDERAL_RETRIEVED: string = federalData.retrieved;
export const USASPENDING_URL = 'https://www.usaspending.gov/search';

export function getAllFederalAwards(): FederalAward[] {
  return FEDERAL_AWARDS;
}

export function getFederalAwardsFor(kind: FederalAward['links'][number]['kind'], slug: string): FederalAward[] {
  return FEDERAL_AWARDS.filter((a) => a.links.some((l) => l.kind === kind && l.slug === slug));
}

// ── NASA's own manga ─────────────────────────────────────────────────────────

export interface NasaManga {
  title: string;
  published: string;
  mission: string;
  partner: string;
  writers: string[];
  artist: string;
  characters: { name: string; designer: string; note: string }[];
  why: string;
  url: string;
  links: { kind: 'glossary' | 'learn'; slug: string }[];
}

const NASA_MANGA = nasaMangaData.manga as NasaManga[];
export const NASA_MANGA_PAGES = nasaMangaData.pages;
export const NASA_MANGA_RETRIEVED: string = nasaMangaData.retrieved;

export function getNasaMangaFor(kind: NasaManga['links'][number]['kind'], slug: string): NasaManga[] {
  return NASA_MANGA.filter((m) => m.links.some((l) => l.kind === kind && l.slug === slug));
}

// ── Restored U.S. copyrights (URAA notices) ──────────────────────────────────

export interface UraaNotice {
  doc: string;
  date: string;
  citation: string;
  url: string;
  owner: string;
  titles: string[];
  links: { kind: 'series' | 'creator'; slug: string }[];
}

const URAA_NOTICES = uraaData.notices as UraaNotice[];
export const URAA_RETRIEVED: string = uraaData.retrieved;

export function getAllUraaNotices(): UraaNotice[] {
  return URAA_NOTICES;
}

export function getUraaNoticesFor(kind: UraaNotice['links'][number]['kind'], slug: string): UraaNotice[] {
  return URAA_NOTICES.filter((n) => n.links.some((l) => l.kind === kind && l.slug === slug));
}

// ── Education research (ERIC) ────────────────────────────────────────────────

export interface EricStudy {
  id: string;
  title: string;
  authors: string[];
  year: number;
  source: string;
  peerReviewed: boolean;
  summary: string;
  url: string;
  links: { kind: 'learn' | 'glossary' | 'series' | 'collection' | 'creator'; slug: string }[];
}

const ERIC_STUDIES = ericData.studies as EricStudy[];
export const ERIC_RETRIEVED: string = ericData.retrieved;

export function getAllEricStudies(): EricStudy[] {
  return ERIC_STUDIES;
}

export function getEricStudiesFor(kind: EricStudy['links'][number]['kind'], slug: string): EricStudy[] {
  return ERIC_STUDIES.filter((s) => s.links.some((l) => l.kind === kind && l.slug === slug));
}

// ── Medical and scientific research (PubMed) ────────────────────────────────

export interface PubmedStudy {
  id: string;
  title: string;
  authors: string[];
  year: number;
  source: string;
  summary: string;
  url: string;
  links: { kind: 'learn' | 'glossary' | 'series' | 'collection' | 'creator'; slug: string }[];
}

const PUBMED_STUDIES = pubmedData.studies as PubmedStudy[];
export const PUBMED_RETRIEVED: string = pubmedData.retrieved;

export function getAllPubmedStudies(): PubmedStudy[] {
  return PUBMED_STUDIES;
}

export function getPubmedStudiesFor(kind: PubmedStudy['links'][number]['kind'], slug: string): PubmedStudy[] {
  return PUBMED_STUDIES.filter((s) => s.links.some((l) => l.kind === kind && l.slug === slug));
}

// ── U.S. Copyright Office records ───────────────────────────────────────────

export interface CopyrightRecord {
  slug: string;
  number: string;
  date: string;
  years: number[] | null;
  kind: string;
  title: string;
  claimants: string | null;
  sameDay: number | null;
  url: string;
}

const COPYRIGHT_RECORDS = copyrightData.records as CopyrightRecord[];
export const COPYRIGHT_RETRIEVED: string = copyrightData.retrieved;

export function getAllCopyrightRecords(): CopyrightRecord[] {
  return COPYRIGHT_RECORDS;
}

export function getCopyrightRecordsFor(slug: string): CopyrightRecord[] {
  return COPYRIGHT_RECORDS.filter((r) => r.slug === slug).sort((a, b) => a.date.localeCompare(b.date));
}

// ── Objects in the National Museum of American History ─────────────────────

export interface SmithsonianObject {
  id: string;
  slug: string;
  title: string;
  date: string | null;
  maker: string | null;
  place: string | null;
  objectType: string | null;
  set: string | null;
  catalogNumber: string | null;
  onView: boolean;
  url: string;
}

const SMITHSONIAN_OBJECTS = smithsonianObjectsData.objects as SmithsonianObject[];
export const SMITHSONIAN_OBJECTS_RETRIEVED: string = smithsonianObjectsData.retrieved;

export function getAllSmithsonianObjects(): SmithsonianObject[] {
  return SMITHSONIAN_OBJECTS;
}

export function getSmithsonianObjectsFor(slug: string): SmithsonianObject[] {
  return SMITHSONIAN_OBJECTS.filter((o) => o.slug === slug);
}

// ── Seattle Public Library checkouts (City of Seattle open data) ────────────

export interface SeattleCheckouts {
  total: number;
  years: Record<string, number>;
  books: number;
  ebooks: number;
}

const SEATTLE = seattleData.series as Record<string, SeattleCheckouts>;
export const SEATTLE_RETRIEVED: string = seattleData.retrieved;

export function getSeattleCheckouts(slug: string): SeattleCheckouts | null {
  return SEATTLE[slug] ?? null;
}

export function getAllSeattleCheckouts(): { slug: string; data: SeattleCheckouts }[] {
  return Object.entries(SEATTLE).map(([slug, data]) => ({ slug, data }));
}

// ── Consumer Product Safety Commission recalls ──────────────────────────────

export interface CpscRecall {
  recall: string;
  slugs: string[];
  date: string;
  title: string;
  quote: string;
  summary: string;
  units: string;
  url: string;
}

const CPSC = cpscData.recalls as CpscRecall[];
export const CPSC_RETRIEVED: string = cpscData.retrieved;

export function getCpscRecallsFor(slug: string): CpscRecall[] {
  return CPSC.filter((r) => r.slugs.includes(slug));
}

// ── Exhibitions lent from abroad (State Department notices) ─────────────────

export interface ExhibitionNotice {
  doc: string;
  group: string;
  date: string;
  exhibition: string;
  venue: string;
  dates: string | null;
  citation: string;
  url: string;
}

const EXHIBITIONS = exhibitionData.notices as ExhibitionNotice[];
export const EXHIBITIONS_RETRIEVED: string = exhibitionData.retrieved;

export function getExhibitionNoticesFor(group: string): ExhibitionNotice[] {
  return EXHIBITIONS.filter((e) => e.group === group);
}

// ── Cable-royalty distribution orders (Federal Register, GovInfo) ──────────

export interface RoyaltyProceeding {
  doc: string;
  slugs: string[];
  date: string;
  title: string;
  docket: string;
  citation: string;
  quote: string;
  summary: string;
  url: string;
}

const ROYALTY = royaltyData.orders as RoyaltyProceeding[];
export const ROYALTY_RETRIEVED: string = royaltyData.retrieved;

export function getRoyaltyProceedingsFor(slug: string): RoyaltyProceeding[] {
  return ROYALTY.filter((r) => r.slugs.includes(slug)).sort((a, b) => a.date.localeCompare(b.date));
}

// ── Restored copyrights (Federal Register, GovInfo) ─────────────────────────

export interface RestoredCopyrightNotice {
  slug: string;
  filer: string;
  entries: string[];
  count: number;
  summary: string;
  list: string;
  date: string;
  citation: string;
  url: string;
}

const RESTORED = restoredData.notices as RestoredCopyrightNotice[];
export const RESTORED_RETRIEVED: string = restoredData.retrieved;

export function getRestoredCopyrightsFor(slug: string): RestoredCopyrightNotice[] {
  return RESTORED.filter((n) => n.slug === slug);
}

export function getAllRestoredCopyrights(): RestoredCopyrightNotice[] {
  return RESTORED;
}

// ── The Congressional Record (GovInfo) ──────────────────────────────────────

export interface CongressionalRecordPassage {
  granule: string;
  slug: string;
  date: string;
  title: string;
  citation: string;
  summary: string;
  quotes: string[];
  url: string;
}

const CREC = congressionalRecordData.passages as CongressionalRecordPassage[];
export const CREC_RETRIEVED: string = congressionalRecordData.retrieved;

export function getCongressionalRecordFor(slug: string): CongressionalRecordPassage[] {
  return CREC.filter((p) => p.slug === slug);
}

// ── Federal court records (GovInfo) ─────────────────────────────────────────

export interface CourtRecord {
  id: string;
  title: string;
  date: string;
  court: string;
  caseNumber: string;
  docket: string;
  gloss: string;
  url: string;
  links: { kind: 'learn' | 'glossary'; slug: string }[];
}

const COURT_RECORDS = courtData.records as CourtRecord[];
export const COURT_RETRIEVED: string = courtData.retrieved;

export function getAllCourtRecords(): CourtRecord[] {
  return COURT_RECORDS;
}

export function getCourtRecordsFor(kind: CourtRecord['links'][number]['kind'], slug: string): CourtRecord[] {
  return COURT_RECORDS.filter((r) => r.links.some((l) => l.kind === kind && l.slug === slug));
}

// ── Where the Library shelves manga ──────────────────────────────────────────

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

const CLASSES = locClassesData.classes as LocClass[];
export const LOC_CLASSES_RETRIEVED: string = locClassesData.retrieved;

export function getLocClasses(): LocClass[] {
  return CLASSES;
}

export function getLocClassesForGlossary(slug: string): LocClass[] {
  return CLASSES.filter((c) => c.glossary.includes(slug));
}

/** "2024-01-17" → "January 2024", the form the genre timeline uses. */
export function classMonth(created: string): string {
  const [y, m] = created.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/**
 * Sort key shared by genre terms ("January 2024", a month) and class numbers
 * ("2024-01-17", a day). A month sorts before the days inside it.
 */
export function timelineKey(date: string): number {
  return /^\d{4}-\d{2}-\d{2}/.test(date)
    ? Number(date.slice(0, 4)) * 10000 + Number(date.slice(5, 7)) * 100 + Number(date.slice(8, 10))
    : monthKey(date) * 100;
}

// ── How the Library files the magazines ──────────────────────────────────────

export interface LocMagazineRecord {
  lccn: string;
  uri: string;
  role: 'magazine' | 'department' | 'line' | 'organization';
  heading: string;
  native: string | null;
  created: string | null;
  madeBy: string | null;
  isLoc: boolean;
  /** The first source the cataloguer cited: usually the book in hand. */
  citedFrom: string | null;
  /** That book, when it is one of this site's series. */
  citedSeries: string | null;
}

const MAGAZINES = locMagazinesData.magazines as Record<string, LocMagazineRecord[]>;
export const LOC_MAGAZINES_RETRIEVED: string = locMagazinesData.retrieved;

export function getLocMagazineRecords(glossarySlug: string): LocMagazineRecord[] {
  return MAGAZINES[glossarySlug] ?? [];
}

/** The magazines only: entries whose records are not organizations. */
export function getAllLocMagazineRecords(): { slug: string; records: LocMagazineRecord[] }[] {
  return Object.entries(MAGAZINES)
    .filter(([, records]) => records.every((r) => r.role !== 'organization'))
    .map(([slug, records]) => ({ slug, records }));
}
