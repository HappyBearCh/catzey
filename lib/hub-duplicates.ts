import { cache } from 'react';
import { prisma } from '@/lib/db';
import { tagSlug } from '@/lib/tag-slug';
import { entitySlug } from '@/lib/entity-slug';
import { HUB_MIN_TEXTS } from '@/lib/seo';
import { getAllGenres } from '@/lib/genre-info';

// Tags and entities are two hand-written lists on the same articles, and they
// overlap heavily: "Astarion" is filed as both. Now that topic URLs are slugged
// the same way tag URLs are, 241 slugs exist at /tag/<s> and /topic/<s> alike —
// and 76 of those pairs list a byte-identical set of articles. Two URLs, one
// page: exactly the duplication Google resolves by picking one itself, usually
// not the one you would have chosen.
//
// So the duplicates are declared rather than left to chance. Where the two
// archives are effectively the same set, the tag points its canonical at the
// topic — the topic hub is the richer page (curated intro, key facts, related
// topics, an aggregate rating where the archive has scored reviews), so it is
// the one worth consolidating onto.
//
// The same holds beyond topics. /tag/shonen listed exactly the essays
// /genre/shonen lists, and /tag/fandom exactly the parts of the essay series
// The Audience Draws Back. A tag that duplicates a genre page or a series page
// defers to it the same way: the genre page carries the genre's description and
// notable works, the series page the run in reading order.
//
// Only near-identical pairs are collapsed. Where a tag genuinely covers fewer
// or different articles than the same-named entity, both stay as they are: a
// cross-canonical between pages that are not duplicates is ignored at best and
// drops the smaller page from the index at worst.
const OVERLAP_THRESHOLD = 0.9;

// Process-memoised, not request-memoised, for the same reason as the entity
// canon: this walks every published article, and React's cache() would repeat
// that walk on every uncached tag and topic render.
const globalForDupes = globalThis as unknown as { hubDuplicates?: Promise<Map<string, string>> };

function buildDuplicateMap(): Promise<Map<string, string>> {
  return (globalForDupes.hubDuplicates ??= computeDuplicateMap());
}

function jaccard(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const s of a) if (b.has(s)) shared += 1;
  const union = a.size + b.size - shared;
  return union > 0 ? shared / union : 0;
}

// Maps a tag slug to the path of the hub it duplicates ("/topic/x",
// "/genre/x" or "/series/x").
async function computeDuplicateMap(): Promise<Map<string, string>> {
  const byTag = new Map<string, Set<string>>();
  const byEntity = new Map<string, Set<string>>();
  const bySeries = new Map<string, Set<string>>();
  const byGenre = new Map<string, Set<string>>();

  try {
    const rows = await prisma.article.findMany({
      where: { published: true },
      select: { slug: true, tags: true, entities: true, seriesId: true },
    });
    const seriesRows = await prisma.series.findMany({ select: { id: true, slug: true } });
    const seriesSlug = new Map(seriesRows.map((r) => [r.id, r.slug]));
    // A genre page lists every article carrying any of its related tags.
    const genreTags = getAllGenres().map((g) => ({
      slug: g.slug,
      tags: new Set(g.relatedTags.map((t) => tagSlug(t)).filter(Boolean)),
    }));
    for (const row of rows) {
      const tagSlugs = ((row.tags as string[] | null) ?? []).map((t) => tagSlug(t)).filter(Boolean);
      for (const s of tagSlugs) {
        (byTag.get(s) ?? byTag.set(s, new Set()).get(s)!).add(row.slug);
      }
      for (const entity of (row.entities as string[] | null) ?? []) {
        const s = entitySlug(entity);
        if (!s) continue;
        (byEntity.get(s) ?? byEntity.set(s, new Set()).get(s)!).add(row.slug);
      }
      const series = row.seriesId ? seriesSlug.get(row.seriesId as string) : undefined;
      if (series) (bySeries.get(series) ?? bySeries.set(series, new Set()).get(series)!).add(row.slug);
      for (const g of genreTags) {
        if (tagSlugs.some((s) => g.tags.has(s))) {
          (byGenre.get(g.slug) ?? byGenre.set(g.slug, new Set()).get(g.slug)!).add(row.slug);
        }
      }
    }
  } catch {
    return new Map();
  }

  const duplicates = new Map<string, string>();
  for (const [slug, tagged] of byTag) {
    // Both sides have to clear the same HUB_MIN_TEXTS threshold the routes use to
    // decide indexability; collapsing onto a page that noindexes itself would
    // strand the tag archive.
    if (tagged.size < HUB_MIN_TEXTS) continue;
    const candidates: [string, Set<string> | undefined][] = [
      [`/topic/${slug}`, byEntity.get(slug)],
      [`/genre/${slug}`, byGenre.get(slug)],
      ...[...bySeries].map(([s, set]): [string, Set<string>] => [`/series/${s}`, set]),
    ];
    for (const [path, set] of candidates) {
      if (!set || set.size < HUB_MIN_TEXTS) continue;
      // The same-named topic also absorbs a tag it wholly contains: /topic/osamu-tezuka
      // lists all five of /tag/osamu-tezuka's essays and one more, under the same
      // intro. Containment alone would be wrong for a series or genre, which are
      // broader subjects that happen to include a narrow tag.
      const contained = path === `/topic/${slug}` && [...tagged].every((a) => set.has(a));
      if (contained || jaccard(tagged, set) >= OVERLAP_THRESHOLD) {
        duplicates.set(slug, path);
        break;
      }
    }
  }
  return duplicates;
}

/**
 * The path of the hub (topic, genre or series) a tag archive should
 * canonicalise onto, or null when the tag is a page of its own.
 */
export const hubCanonicalForTag = cache(async (slug: string): Promise<string | null> => {
  return (await buildDuplicateMap()).get(slug) ?? null;
});

/** Every tag slug that defers to another hub — the sitemap skips these. */
export const duplicateTagSlugs = cache(async (): Promise<Set<string>> => {
  return new Set((await buildDuplicateMap()).keys());
});
