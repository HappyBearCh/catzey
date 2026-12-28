import type { Metadata } from 'next';
import Link from 'next/link';
import { NumberReading } from '@/components/NumberReading';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { ArticleCard } from '@/components/ArticleCard';
import { tagSlug, tagHref, safeDecode, resolveTag, allTagSlugs, indexableTagSlugs } from '@/lib/tags';
import type { Article } from '@/lib/types';
import { hubCanonicalForTag } from '@/lib/hub-duplicates';
import { HUB_MIN_TEXTS, capitalise, metaDescription, essayLdRef } from '@/lib/seo';
import { X_HANDLE } from '@/lib/social';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { HubIntro } from '@/components/HubIntro';
import { HubSections } from '@/components/HubSections';
import { findHubReference, getHubIntro, getHubIntroText } from '@/lib/hub-intro';

// The edition behind these archives is a checked-in file (see lib/db.ts), so a
// tag page cannot change between deploys. A 24-hour revalidate re-rendered
// every crawled tag once a day, per region, and paid an ISR write each time for
// byte-identical output. `false` caches an entry until the next deploy replaces
// it, which is the only event that can actually change one.
export const revalidate = false;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

interface Props {
  params: Promise<{ tag: string }>;
}

// The tag space looked open-ended, but it is derived from a finite checked-in
// edition, so it is fully knowable here. Every archive the sitemap advertises —
// the HUB_MIN_TEXTS set, which is also the set the page lets Google index — is prerendered
// to a static file and never touches a function or the ISR cache again. The
// thin remainder is noindexed and barely crawled, so it is left to render once
// on demand and cache until the next deploy rather than lengthening every build.
export async function generateStaticParams() {
  return (await allTagSlugs(HUB_MIN_TEXTS)).map((tag) => ({ tag }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  const slug = tagSlug(safeDecode(tag));
  const resolved = await resolveTag(slug);
  // Unresolvable, or about to be redirected to the canonical slug — either way
  // the metadata is never the one that ends up in the index.
  if (!resolved || slug !== tag) return {};

  const label = resolved.label;
  // Where a topic, genre or series page carries effectively the same articles,
  // that page is canonical for the subject and this archive is a second address
  // for it. See lib/hub-duplicates.ts.
  const duplicateOf = await hubCanonicalForTag(slug);
  const canonicalUrl = duplicateOf
    ? `${BASE}${duplicateOf}`
    : `${BASE}/tag/${encodeURIComponent(slug)}`;
  const ogImage = `/og?title=${encodeURIComponent('#' + label)}`;
  // Say what is actually here: how many hand-written essays, about what.
  const essays = `${resolved.count} ${resolved.count === 1 ? 'essay' : 'essays'}`;
  // Lead with what the subject is when the hub can say so, from its own
  // framing or the reference entry it points to.
  const about = getHubIntroText('tag', slug) ?? findHubReference(label)?.summary;
  const description = about
    ? metaDescription(`${essays} on ${label}. ${about}`)
    : `${essays} on ${label} from Catzye: how manga and anime work, read closely and in series, each filed by the number its title reduces to.`;
  return {
    title: `${capitalise(label)}: Essays on Manga & Anime`,
    description,
    alternates: { canonical: canonicalUrl },
    // Thin archives (below HUB_MIN_TEXTS) are noindexed to avoid low-value/duplicate
    // pages eating crawl budget, but stay followable so link equity flows.
    ...(resolved.count < HUB_MIN_TEXTS && { robots: { index: false, follow: true } }),
    openGraph: {
      siteName: 'Catzye',
      locale: 'en_US',
      type: 'website',
      title: `#${label} | Catzye`,
      description,
      url: `${BASE}/tag/${encodeURIComponent(slug)}`,
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image', site: X_HANDLE,
      title: `#${label} | Catzye`,
      images: [ogImage],
    },
  };
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const slug = tagSlug(safeDecode(tag));
  // Non-canonical spellings ("One%20Piece", "Editor-In-Chief") are 308'd to the
  // canonical slug by the proxy, before this ever renders. Redirecting here
  // instead would not work: loading.tsx puts a Suspense boundary above this
  // page, so the 200 shell is already flushed by the time a redirect could be
  // thrown and Next degrades it to a <meta http-equiv="refresh"> — a soft
  // redirect that leaves the duplicate URL answering 200.
  const resolved = await resolveTag(slug);
  // Without this, any string a crawler invents mints a cached 200 "no articles"
  // page — a soft 404 that also lets the ISR key space grow without bound.
  if (!resolved) notFound();
  const label = resolved.label;

  const articles = await prisma.article.findMany({
    where: {
      published: true,
      // Matches every stored spelling that shares this slug, so the merged
      // archive shows all of them.
      tags: { hasSome: resolved.labels },
    },
    orderBy: { publishedAt: 'desc' },
    take: 24,
  }) as Article[];

  if (articles.length === 0) notFound();

  // Related tags: most common co-occurring tags across the result set, deduped
  // by slug so variant spellings do not show up twice.
  const tagCounts = new Map<string, { label: string; count: number }>();
  for (const a of articles) {
    for (const t of a.tags) {
      const s = tagSlug(t);
      if (!s || s === slug) continue;
      const cur = tagCounts.get(s);
      if (cur) cur.count++;
      else tagCounts.set(s, { label: t, count: 1 });
    }
  }
  const linkable = await indexableTagSlugs();
  const relatedTags = [...tagCounts.values()]
    .filter((t) => linkable.has(tagSlug(t.label)))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)
    .map((t) => t.label);

  const collectionLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `#${label}`,
    description: `Manga and anime articles tagged "${label}"`,
    url: `${BASE}/tag/${encodeURIComponent(slug)}`,
    numberOfItems: articles.length,
    ...(articles.length > 0 && {
      hasPart: articles.slice(0, 10).map(essayLdRef),
    }),
  };

  return (
    <div className="max-w-8xl mx-auto px-4 py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }} />
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: `#${label}`, href: tagHref(label) }]} />
      <h1 className="font-display text-3xl md:text-[2.6rem] font-bold tracking-tight leading-tight text-ink dark:text-parchment mb-2">#{label}</h1>
      <p className="text-site-gray text-sm mb-8">
        {articles.length} article{articles.length !== 1 ? 's' : ''} tagged with &quot;{label}&quot;
      </p>

      <HubIntro intro={getHubIntro('tag', slug)} reference={findHubReference(label)} className="mb-8" />

      <HubSections kind="tag" slug={slug} className="mb-10" />

      <NumberReading title={label} label="tag" className="mb-8 max-w-3xl" />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} size="medium" />
        ))}
      </div>

      {relatedTags.length > 0 && (
        <div className="mt-12 pt-6 border-t border-site-border">
          <h2 className="chapter-title text-lg mb-4"><span>Related Tags</span></h2>
          <div className="flex flex-wrap gap-2">
            {relatedTags.map((t) => (
              <Link
                key={t}
                href={tagHref(t)}
                className="text-xs px-2.5 py-1 bg-site-light dark:bg-ground-2 text-primary-dark dark:text-gold border border-primary/30 hover:bg-primary hover:text-white transition-colors rounded-sm"
              >
                #{t}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
