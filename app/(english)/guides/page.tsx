import type { Metadata } from 'next';
import Link from 'next/link';
import { MangaCover } from '@/components/MangaCover';
import { titleValue } from '@/lib/number-groups';
import { getAllGuides } from '@/lib/guides';
import { getAllStandaloneGuides } from '@/lib/standalone-guides';
import { CATEGORIES } from '@/lib/types';
import { breadcrumbLd } from '@/lib/seo';
import { Breadcrumbs, crumbsFromLd } from '@/components/Breadcrumbs';

export const revalidate = false;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

export const metadata: Metadata = {
  title: 'Guides — Manga & Anime',
  description:
    'In-depth guides to manga and anime: two centuries of history, the genres and what separates them, where to start reading, and how the industry works.',
  alternates: { canonical: `${BASE}/guides` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: 'Manga & Anime Guides | Catzye',
    description: 'In-depth guides to manga and anime history, genres, and the best series to read.',
    url: `${BASE}/guides`,
    images: [{ url: `/og?title=Manga%20%26%20Anime%20Guides`, width: 1200, height: 630 }],
  },
};

export default function GuidesPage() {
  const categoryGuides = getAllGuides();
  const standaloneGuides = getAllStandaloneGuides();

  // The index was the only hub on the site emitting no structured data at all,
  // so the guides it links to had nothing tying them together as a set.
  const crumbs = breadcrumbLd([
    { name: 'Home', url: BASE },
    { name: 'Guides', url: `${BASE}/guides` },
  ]);

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Manga & Anime Guides',
    url: `${BASE}/guides`,
    numberOfItems: standaloneGuides.length + categoryGuides.length,
    itemListElement: [
      ...standaloneGuides.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${BASE}/guides/${g.slug}`,
        name: g.title,
      })),
      ...categoryGuides.map((g, i) => ({
        '@type': 'ListItem',
        position: standaloneGuides.length + i + 1,
        url: `${BASE}/${g.slug}/guide`,
        name: g.title,
      })),
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
      <Breadcrumbs items={crumbsFromLd(crumbs)} className="mb-5" />

      <h1 className="font-display text-3xl md:text-[2.6rem] font-bold tracking-tight leading-tight text-ink dark:text-parchment mb-3">
        Guides
      </h1>
      <p className="text-lg leading-relaxed text-ink-2 dark:text-parchment/80 mb-10 max-w-2xl">
        Longer introductions, for when a glossary entry is not enough. The first group is practical:
        where to begin, what to read or watch, and how to approach one very long series. The section
        guides take a subject each, such as the history of anime, the business behind it, Korean
        webtoons or the big conventions, and go through it in order.
      </p>


      {/* Standalone guides */}
      <section className="mb-12">
        <h2 className="chapter-title text-xl mb-5">
          <span>Essential Reading</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {standaloneGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group panel overflow-hidden flex flex-col"
            >
              <MangaCover number={titleValue(guide.title)} label="Guide" className="h-40" />
              <div className="p-4">
                <p className="text-2xs font-semibold uppercase tracking-widest text-primary mb-1">{guide.readingTime} min read</p>
                <h3 className="font-display font-semibold text-base leading-snug text-ink dark:text-parchment group-hover:text-gold transition-colors">{guide.title}</h3>
                <p className="text-sm text-ink-muted dark:text-parchment/65 mt-1 line-clamp-2">{guide.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Category guides */}
      <section>
        <h2 className="chapter-title text-xl mb-5">
          <span>Category Guides</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {categoryGuides.map((guide) => {
            const category = CATEGORIES.find((c) => c.slug === guide.slug);
            return (
              <Link
                key={guide.slug}
                href={`/${guide.slug}/guide`}
                className="group panel overflow-hidden flex flex-col"
              >
                <MangaCover number={titleValue(guide.title)} label={category?.label} className="h-40" />
                <div className="p-4">
                  <p className="text-2xs font-semibold uppercase tracking-widest text-primary mb-1">{category?.label}</p>
                  <h3 className="font-display font-semibold text-base leading-snug text-ink dark:text-parchment group-hover:text-gold transition-colors">{guide.title}</h3>
                  <p className="text-sm text-ink-muted dark:text-parchment/65 mt-1 line-clamp-2">{guide.subtitle}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
