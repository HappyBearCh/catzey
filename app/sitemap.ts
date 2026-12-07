import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
import { ARCHIVE_CATEGORIES } from '@/lib/types';
import { GROUP_NUMBERS } from '@/lib/number-groups';
import { getAllNumberedSets } from '@/lib/numbered-sets';
import { COLLECTION_GROUPS } from '@/lib/collection-groups';
import { groupPageCount, groupPageHref } from '@/lib/collections';
import { getAllGuides } from '@/lib/guides';
import { getAllStandaloneGuides } from '@/lib/standalone-guides';
import { getAllGenres } from '@/lib/genre-info';
import { getAllAuthors } from '@/lib/authors';
import { tagSlug } from '@/lib/tags';
import { canonicalEntity, canonicalEntityCounts, hubName } from '@/lib/entity-canon';
import { getAllTopicInfo } from '@/lib/topic-info';
import { entityHref } from '@/lib/entity-slug';
import { duplicateTagSlugs } from '@/lib/hub-duplicates';
import { getAllLearnTopics, getAllGlossaryTerms, getAllWorks, getAllCreators } from '@/lib/education';
import { CATEGORY_PAGE_SIZE } from '@/components/CategoryArchive';
import { HUB_MIN_TEXTS } from '@/lib/seo';

// Frozen edition (see lib/db.ts) — nothing here changes until the next deploy,
// so a timer only bought re-renders and ISR writes for identical output.
export const revalidate = false;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

// Next writes the `images` values into <image:loc> verbatim — it escapes
// nothing. One scraped image URL carries utm parameters, and its raw
// ampersands made the whole document malformed XML; a sitemap that fails to
// parse takes all 2,200-odd URLs down with it, not just the offending entry.
// Escaped here rather than by dropping the query string, because some hosts
// need their parameters to serve the file at all.
function xmlSafeUrl(url: string): string {
  return url
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
const MAX_PAGINATED_PAGES = 50;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let articles: { slug: string; updatedAt: Date; tags: string[]; entities: string[]; imageUrl: string | null; generated?: boolean }[] = [];
  let entityRows: { entity: string; last: Date }[] = [];
  let categoryStats: { category: string; count: number; pagesOf: number; last: Date | null }[] = [];
  let seriesList: { id: string; slug: string; updatedAt: Date }[] = [];

  try {
    articles = await prisma.article.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true, tags: true, entities: true, imageUrl: true, generated: true },
      orderBy: { publishedAt: 'desc' },
      take: 5000,
    });

    // Only list topics that clear the same HUB_MIN_TEXTS threshold the topic page uses to
    // decide indexability. Advertising thin, self-noindexed URLs in the sitemap
    // just burns crawl budget and depresses Google's quality impression of the
    // site ("Discovered - currently not indexed").
    //
    // Aggregated in JS from the rows already fetched rather than by a second
    // raw SQL pass. Raw queries bypass the snapshot fallback in lib/db.ts, so
    // the old SELECT ... UNNEST version threw whenever Postgres was unreachable
    // and took the rest of this block down with it. Counts over the 5000 rows
    // above rather than the whole table — the same set the sitemap can list.
    //
    // Keyed by the elected spelling, not the raw string: the archive writes
    // "Weekly Shonen Jump" and "Weekly Shōnen Jump" for the same magazine, and
    // listing both asks Google to crawl two URLs that now canonicalise to one.
    const canonCounts = await canonicalEntityCounts();
    const lastByCanon = new Map<string, Date>();
    for (const a of articles) {
      for (const entity of a.entities ?? []) {
        const name = await canonicalEntity(entity);
        const prev = lastByCanon.get(name);
        if (!prev || a.updatedAt > prev) lastByCanon.set(name, a.updatedAt);
      }
    }
    entityRows = [...canonCounts.entries()]
      .filter(([, count]) => count >= HUB_MIN_TEXTS)
      .slice(0, 500)
      .map(([entity]) => ({ entity, last: lastByCanon.get(entity) ?? new Date() }));
    // Curated hubs are indexable from their first essay (see the topic route),
    // so they are listed below the threshold, but not with none.
    for (const t of getAllTopicInfo()) {
      const entity = await hubName(t.name);
      if ((canonCounts.get(entity) ?? 0) > 0 && !entityRows.some((r) => r.entity === entity)) {
        entityRows.push({ entity, last: lastByCanon.get(entity) ?? new Date() });
      }
    }

    const grouped = await prisma.article.groupBy({
      by: ['category'],
      where: { published: true, generated: { not: true } },
      _count: { _all: true },
      _max: { updatedAt: true },
    });
    // The archive pages list every published article, generated ones included,
    // so their number comes from the full count; whether a category is listed
    // at all still depends on its hand-written texts.
    const allGrouped = await prisma.article.groupBy({
      by: ['category'],
      where: { published: true },
      _count: { _all: true },
    });
    categoryStats = grouped.map((g) => ({
      category: g.category,
      count: g._count._all,
      pagesOf: allGrouped.find((a) => a.category === g.category)?._count._all ?? g._count._all,
      last: g._max.updatedAt,
    }));

    seriesList = await prisma.series.findMany({
      select: { id: true, slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    });
  } catch {
    // DB unavailable — return static pages only
  }

  const newestUpdate = articles[0]?.updatedAt;

  // The index pages change when the reference does, not when an essay does —
  // the essays stopped in July while the reference keeps growing.
  const newest = (dates: (string | Date | undefined)[]) =>
    dates.reduce<Date | undefined>((max, d) => {
      if (!d) return max;
      const t = new Date(d);
      return !max || t > max ? t : max;
    }, undefined);
  const learnUpdated = newest(getAllLearnTopics().map((t) => t.updatedAt));
  const glossaryUpdated = newest(getAllGlossaryTerms().map((t) => t.updatedAt));
  const wikiUpdated = newest([...getAllWorks(), ...getAllCreators()].map((e) => e.updatedAt));
  const referenceUpdated = newest([learnUpdated, glossaryUpdated, wikiUpdated, newestUpdate]);

  // Educational content — the reference + guides layer, read from the checked-in
  // JSON rather than the database, so this costs no query.
  const eduPages: MetadataRoute.Sitemap = [
    ...getAllLearnTopics().map((t) => ({
      url: `${BASE}/learn/${t.slug}`,
      lastModified: new Date(t.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...getAllGlossaryTerms().map((t) => ({
      url: `${BASE}/glossary/${t.slug}`,
      lastModified: new Date(t.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...getAllWorks().map((w) => ({
      url: `${BASE}/wiki/series/${w.slug}`,
      lastModified: new Date(w.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...getAllCreators().map((c) => ({
      url: `${BASE}/wiki/creator/${c.slug}`,
      lastModified: new Date(c.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: referenceUpdated, changeFrequency: 'weekly' as const, priority: 1 },
    { url: `${BASE}/learn`, lastModified: learnUpdated, changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${BASE}/glossary`, lastModified: glossaryUpdated, changeFrequency: 'weekly' as const, priority: 0.85 },
    { url: `${BASE}/wiki`, lastModified: wikiUpdated, changeFrequency: 'weekly' as const, priority: 0.85 },
    { url: `${BASE}/numbers`, lastModified: referenceUpdated, changeFrequency: 'weekly' as const, priority: 0.85 },
    { url: `${BASE}/sets`, changeFrequency: 'monthly' as const, priority: 0.85 },
    { url: `${BASE}/collections`, changeFrequency: 'monthly' as const, priority: 0.8 },
    ...COLLECTION_GROUPS.flatMap((g) =>
      Array.from({ length: groupPageCount(g.slug) }, (_, i) => ({
        url: `${BASE}${groupPageHref(g.slug, i + 1)}`,
        changeFrequency: 'monthly' as const,
        priority: i === 0 ? 0.7 : 0.4,
      })),
    ),
    { url: `${BASE}/collections/books`, changeFrequency: 'monthly' as const, priority: 0.6 },
    { url: `${BASE}/open-data`, changeFrequency: 'monthly' as const, priority: 0.4 },
    { url: `${BASE}/guides`, changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${BASE}/numerology`, changeFrequency: 'monthly' as const, priority: 0.6 },
    { url: `${BASE}/series`, changeFrequency: 'weekly' as const, priority: 0.7 },
    { url: `${BASE}/about`, changeFrequency: 'yearly' as const, priority: 0.4 },
    { url: `${BASE}/editorial-policy`, changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${BASE}/contact`, changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${BASE}/privacy`, changeFrequency: 'yearly' as const, priority: 0.2 },
  ];

  // The twelve shelves are how the reference is arranged, so they rank with the
  // category pages rather than below them.
  const shelfPages: MetadataRoute.Sitemap = GROUP_NUMBERS.map((n) => ({
    url: `${BASE}/number/${n}`,
    lastModified: referenceUpdated,
    changeFrequency: 'weekly' as const,
    priority: 0.75,
  }));

  const setPages: MetadataRoute.Sitemap = getAllNumberedSets().map((set) => ({
    url: `${BASE}/sets/${set.slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const categoryPages: MetadataRoute.Sitemap = [];
  for (const { slug } of ARCHIVE_CATEGORIES) {
    const stats = categoryStats.find((s) => s.category === slug);
    // A category that has never carried an article renders an empty archive and
    // noindexes itself. Listing it here would only ask Google to crawl a URL we
    // have already told it not to keep.
    if (!stats?.count) continue;
    categoryPages.push({
      url: `${BASE}/${slug}`,
      lastModified: stats?.last ?? undefined,
      changeFrequency: 'hourly' as const,
      priority: 0.8,
    });
    const totalPages = Math.min(
      Math.ceil((stats?.pagesOf ?? 0) / CATEGORY_PAGE_SIZE),
      MAX_PAGINATED_PAGES,
    );
    for (let p = 2; p <= totalPages; p++) {
      categoryPages.push({
        url: `${BASE}/${slug}/page/${p}`,
        lastModified: stats?.last ?? undefined,
        changeFrequency: 'daily' as const,
        priority: 0.4,
      });
    }
  }

  const guidePages: MetadataRoute.Sitemap = [
    ...getAllGuides().map((g) => ({
      url: `${BASE}/${g.slug}/guide`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...getAllStandaloneGuides().map((g) => ({
      url: `${BASE}/guides/${g.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.65,
    })),
  ];

  // Keyed by slug, not by raw label: the label is a display string and several
  // spellings ("sci-fi" / "sci fi") share one archive. Grouping here also stops
  // the sitemap advertising the same page under two URLs.
  const tagStats = new Map<string, { last: Date; count: number }>();
  for (const a of articles) {
    // Counted on hand-written texts only, the same rule the tag page uses.
    if (a.generated) continue;
    for (const tag of a.tags) {
      const slug = tagSlug(tag);
      if (!slug) continue;
      const cur = tagStats.get(slug);
      if (!cur) {
        tagStats.set(slug, { last: a.updatedAt, count: 1 });
      } else {
        cur.count++;
        if (a.updatedAt > cur.last) cur.last = a.updatedAt;
      }
    }
  }
  // Skip thin tags: their pages self-noindex, so keep them out of the
  // sitemap to concentrate crawl budget on indexable URLs. Skip the ones that
  // canonicalise onto a same-named topic hub too — asking Google to crawl a URL
  // we have already pointed somewhere else just spends budget twice.
  const deferredToTopic = await duplicateTagSlugs();
  const tagPages: MetadataRoute.Sitemap = Array.from(tagStats.entries())
    .filter(([slug, s]) => s.count >= HUB_MIN_TEXTS && !deferredToTopic.has(slug))
    .map(([slug, s]) => ({
      url: `${BASE}/tag/${encodeURIComponent(slug)}`,
      lastModified: s.last,
      changeFrequency: 'daily' as const,
      priority: 0.5,
    }));

  const topicPages: MetadataRoute.Sitemap = entityRows
    .filter((r) => r.entity)
    .map((r) => ({
      url: `${BASE}${entityHref(r.entity)}`,
      lastModified: r.last,
      changeFrequency: 'daily' as const,
      priority: 0.55,
    }));

  // Declaring the lead image makes the article eligible for Google Images,
  // which is a meaningful discovery surface for manga/anime coverage. Only
  // absolute URLs are valid in a sitemap, so relative uploads get prefixed.
  // Generated texts noindex themselves (see Article.generated), so listing them
  // would only spend crawl budget on URLs we have asked Google not to keep.
  const articlePages: MetadataRoute.Sitemap = articles.filter((a) => !a.generated).map((a) => ({
    url: `${BASE}/article/${a.slug}`,
    lastModified: a.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
    ...(a.imageUrl && {
      images: [xmlSafeUrl(a.imageUrl.startsWith('http') ? a.imageUrl : `${BASE}${a.imageUrl}`)],
    }),
  }));

  // Same rule as the series page's robots tag: a series with no hand-written
  // part noindexes itself.
  const handWrittenSeries = new Set(
    (await prisma.article.findMany({ where: { published: true, generated: { not: true } }, select: { seriesId: true } }))
      .map((a) => a.seriesId)
      .filter(Boolean),
  );
  const seriesPages: MetadataRoute.Sitemap = seriesList.filter((s) => handWrittenSeries.has(s.id)).map((s) => ({
    url: `${BASE}/series/${s.slug}`,
    lastModified: s.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.75,
  }));

  const genrePages: MetadataRoute.Sitemap = getAllGenres().map((g) => ({
    url: `${BASE}/genre/${g.slug}`,
    lastModified: newestUpdate,
    changeFrequency: 'daily' as const,
    priority: 0.6,
  }));

  const authorPages: MetadataRoute.Sitemap = getAllAuthors().map((a) => ({
    url: `${BASE}/author/${a.slug}`,
    lastModified: newestUpdate,
    changeFrequency: 'daily' as const,
    priority: 0.5,
  }));

  return [...staticPages, ...eduPages, ...shelfPages, ...setPages, ...categoryPages, ...genrePages, ...guidePages, ...seriesPages, ...authorPages, ...tagPages, ...topicPages, ...articlePages];
}
